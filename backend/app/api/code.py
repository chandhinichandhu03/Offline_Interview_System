import subprocess
import tempfile
import os
import re
import time
from fastapi import APIRouter, Depends
from app.auth.middleware import get_current_user
from app.rag.llm import ollama_client
from pydantic import BaseModel

router = APIRouter()

class CodeRunRequest(BaseModel):
    language: str
    code: str
    stdin: str = ""
    timeout: int = 10

class ComplexityRequest(BaseModel):
    code: str
    language: str = "python"

LANGUAGE_CONFIG = {
    "python":     {"ext": ".py",   "kind": "interpret", "cmd": ["python3"]},
    "javascript": {"ext": ".js",   "kind": "interpret", "cmd": ["node"]},
    "ruby":       {"ext": ".rb",   "kind": "interpret", "cmd": ["ruby"]},
    "bash":       {"ext": ".sh",   "kind": "interpret", "cmd": ["bash"]},
    "go":         {"ext": ".go",   "kind": "interpret", "cmd": ["go", "run"]},
    "php":        {"ext": ".php",  "kind": "interpret", "cmd": ["php"]},
    "cpp":        {"ext": ".cpp",  "kind": "compile",   "compile": ["g++", "-o", "{out}", "{src}"], "run": ["{out}"]},
    "c":          {"ext": ".c",    "kind": "compile",   "compile": ["gcc", "-o", "{out}", "{src}"], "run": ["{out}"]},
    "java":       {"ext": ".java", "kind": "java"},
    "typescript": {"ext": ".ts",   "kind": "typescript"},
    "rust":       {"ext": ".rs",   "kind": "compile",   "compile": ["rustc", "-o", "{out}", "{src}"], "run": ["{out}"]},
    "swift":      {"ext": ".swift", "kind": "compile",  "compile": ["swiftc", "-o", "{out}", "{src}"], "run": ["{out}"]},
    "kotlin":     {"ext": ".kt",   "kind": "compile",   "compile": ["kotlinc", "{src}", "-include-runtime", "-d", "{out}.jar"], "run": ["java", "-jar", "{out}.jar"]},
}

def substitute(template_list, src, out):
    return [s.replace("{src}", src).replace("{out}", out) for s in template_list]

def extract_java_class(code: str) -> str:
    """Extract public class name, or first class name from Java code, fallback to Solution."""
    match = re.search(r'public\s+class\s+(\w+)', code)
    if match:
        return match.group(1)
    match = re.search(r'class\s+(\w+)', code)
    if match:
        return match.group(1)
    return "Solution"

@router.post("/run")
async def run_code(req: CodeRunRequest, current_user=Depends(get_current_user)):
    lang = req.language.lower()
    if lang not in LANGUAGE_CONFIG:
        return {"success": False, "stdout": "", "stderr": "", "execution_time_ms": 0,
                "error": f"Unsupported language: {lang}. Supported: {', '.join(LANGUAGE_CONFIG.keys())}"}

    cfg = LANGUAGE_CONFIG[lang]

    with tempfile.TemporaryDirectory() as tmpdir:
        start_time = time.time()

        try:
            if cfg["kind"] == "interpret":
                src_file = os.path.join(tmpdir, f"solution{cfg['ext']}")
                with open(src_file, "w") as f:
                    f.write(req.code)
                run_cmd = cfg["cmd"] + [src_file]

            elif cfg["kind"] == "compile":
                src_file = os.path.join(tmpdir, f"solution{cfg['ext']}")
                out_file = os.path.join(tmpdir, "solution_out")
                
                code_to_write = req.code
                if lang == "cpp":
                    code_to_write = (
                        "#include <iostream>\n"
                        "#include <exception>\n"
                        "#include <string>\n"
                        "#include <vector>\n"
                        "#include <algorithm>\n"
                        "#include <cmath>\n"
                        "#include <map>\n"
                        "#include <set>\n"
                        "#include <unordered_set>\n"
                        "#include <cstdlib>\n"
                        "using namespace std;\n"
                        + req.code
                    )

                with open(src_file, "w") as f:
                    f.write(code_to_write)
                # Compile
                compile_cmd = substitute(cfg["compile"], src_file, out_file)
                c_result = subprocess.run(compile_cmd, capture_output=True, text=True, timeout=30)
                if c_result.returncode != 0:
                    return {"success": False, "stdout": "", "stderr": c_result.stderr,
                            "execution_time_ms": 0, "error": "Compilation failed"}
                run_cmd = substitute(cfg["run"], src_file, out_file)

            elif cfg["kind"] == "java":
                # Java: file must be named after public class
                class_name = extract_java_class(req.code)
                src_file = os.path.join(tmpdir, f"{class_name}.java")
                with open(src_file, "w") as f:
                    f.write(req.code)
                # Compile
                c_result = subprocess.run(["javac", src_file], capture_output=True, text=True, timeout=30)
                if c_result.returncode != 0:
                    return {"success": False, "stdout": "", "stderr": c_result.stderr,
                            "execution_time_ms": 0, "error": "Java compilation failed"}
                run_class = "Runner" if "class Runner" in req.code else class_name
                run_cmd = ["java", "-cp", tmpdir, run_class]

            elif cfg["kind"] == "typescript":
                src_file = os.path.join(tmpdir, "solution.ts")
                with open(src_file, "w") as f:
                    f.write(req.code)
                # First try executing directly with ts-node if installed
                try:
                    exec_result = subprocess.run(
                        ["ts-node", src_file],
                        input=req.stdin,
                        capture_output=True,
                        text=True,
                        timeout=req.timeout,
                        cwd=tmpdir,
                    )
                    elapsed = int((time.time() - start_time) * 1000)
                    return {
                        "success": exec_result.returncode == 0,
                        "stdout": exec_result.stdout,
                        "stderr": exec_result.stderr,
                        "execution_time_ms": elapsed,
                        "return_code": exec_result.returncode,
                        "error": None
                    }
                except FileNotFoundError:
                    # Fallback to compiling with tsc, then executing with node
                    c_result = subprocess.run(["tsc", src_file, "--target", "es2020", "--module", "commonjs"], capture_output=True, text=True, timeout=30)
                    if c_result.returncode != 0:
                        return {"success": False, "stdout": "", "stderr": c_result.stderr,
                                "execution_time_ms": 0, "error": "TypeScript compilation failed (tsc)"}
                    js_file = os.path.join(tmpdir, "solution.js")
                    run_cmd = ["node", js_file]

            # Execute
            exec_result = subprocess.run(
                run_cmd,
                input=req.stdin,
                capture_output=True,
                text=True,
                timeout=req.timeout,
                cwd=tmpdir,
            )
            elapsed = int((time.time() - start_time) * 1000)

            return {
                "success": exec_result.returncode == 0,
                "stdout": exec_result.stdout,
                "stderr": exec_result.stderr,
                "execution_time_ms": elapsed,
                "return_code": exec_result.returncode,
                "error": None
            }

        except subprocess.TimeoutExpired:
            return {"success": False, "stdout": "", "stderr": "",
                    "execution_time_ms": req.timeout * 1000,
                    "error": f"⏱ Time Limit Exceeded ({req.timeout}s)"}
        except FileNotFoundError as e:
            binary = str(e).split("'")[1] if "'" in str(e) else lang
            return {"success": False, "stdout": "", "stderr": str(e),
                    "execution_time_ms": 0,
                    "error": f"'{binary}' runtime not found. Install it first (e.g. brew install {binary})"}
        except Exception as e:
            return {"success": False, "stdout": "", "stderr": str(e),
                    "execution_time_ms": 0, "error": str(e)}


@router.post("/analyze")
async def analyze_complexity(req: ComplexityRequest, current_user=Depends(get_current_user)):
    prompt = f"""Analyze this {req.language} code for time and space complexity.

```{req.language}
{req.code}
```

Reply ONLY with this exact JSON (no markdown):
{{"time_complexity":"O(...)","space_complexity":"O(...)","time_reasoning":"...","space_reasoning":"...","optimizations":"..."}}"""

    response = await ollama_client.generate(prompt)
    import json
    # Strip any markdown fences
    response = re.sub(r'```[a-z]*', '', response).strip().strip('`').strip()
    try:
        # Find JSON object in response
        match = re.search(r'\{.*\}', response, re.DOTALL)
        if match:
            return json.loads(match.group())
    except:
        pass
    return {
        "time_complexity": "N/A",
        "space_complexity": "N/A",
        "time_reasoning": response[:200],
        "space_reasoning": "",
        "optimizations": "Could not parse AI response."
    }
