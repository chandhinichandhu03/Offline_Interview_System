import json
import asyncio
from fastapi import APIRouter, Depends, HTTPException
from app.auth.middleware import get_current_user
from app.models.user import User
from app.rag.llm import ollama_client
from pydantic import BaseModel
from typing import Optional, List
from app.services.cache import get_cached_quiz, add_to_cache

router = APIRouter()

class QuizGenerateRequest(BaseModel):
    mode: str          # "mcq", "coding", "math", "physics"
    topic: str
    subtopic: Optional[str] = ""
    difficulty: str = "medium"
    num_questions: int = 5

class SubmitAnswerRequest(BaseModel):
    quiz_id: str
    answers: List[dict]
    questions: List[dict]

def populate_starter_codes(questions):
    defaults = {
        "python": "def solution():\n    pass",
        "javascript": "function solution() {\n    \n}",
        "java": "public class Solution {\n    public static void main(String[] args) {\n        \n    }\n}",
        "cpp": "#include <iostream>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}",
        "c": "#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}"
    }
    for q in questions:
        if "starter_code" not in q or not isinstance(q["starter_code"], dict):
            q["starter_code"] = {}
        for lang, default_code in defaults.items():
            if lang not in q["starter_code"]:
                q["starter_code"][lang] = default_code

@router.post("/generate-quiz")
async def generate_quiz(req: QuizGenerateRequest, current_user: User = Depends(get_current_user)):
    # 1. Try local cache first (instant 0ms execution)
    cached = get_cached_quiz(req.mode, req.topic, req.difficulty, req.num_questions)
    if cached:
        return {"questions": cached, "mode": req.mode, "topic": req.topic, "cached": True}

    # 2. Build highly optimized, concise prompts to minimize generated tokens and speed up generation
    if req.mode == "mcq":
        prompt = f"""Generate {req.num_questions} multiple choice questions about {req.topic} ({req.subtopic}).
Difficulty: {req.difficulty}

Respond ONLY with a valid JSON array:
[
  {{
    "id": 1,
    "question": "Concise question text?",
    "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
    "correct_answer": "A",
    "explanation": "Short 1-sentence explanation"
  }}
]"""
    elif req.mode == "coding":
        prompt = f"""Generate {req.num_questions} coding problems about {req.topic}.
Difficulty: {req.difficulty}
Keep the description and constraints very short (1-2 sentences). Do NOT generate starter code in java or javascript.

Respond ONLY with a valid JSON array:
[
  {{
    "id": 1,
    "title": "Short title",
    "description": "Brief description...",
    "examples": [{{"input": "...", "output": "..."}}],
    "constraints": "Brief constraints",
    "starter_code": {{"python": "def solution():\\n    pass"}},
    "solution": {{"python": "# solution code"}},
    "time_complexity": "O(...)",
    "space_complexity": "O(...)"
  }}
]"""
    elif req.mode in ("math", "physics", "chemistry", "biology"):
        prompt = f"""Generate {req.num_questions} {req.mode} problems about {req.topic} ({req.subtopic}).
Difficulty: {req.difficulty}
Keep solutions extremely short (max 1 sentence or mathematical steps).

Respond ONLY with a valid JSON array:
[
  {{
    "id": 1,
    "type": "problem",
    "question": "Brief question...",
    "hint": "Short hint",
    "solution": "Concise solution steps...",
    "answer": "Final answer"
  }}
]"""
    else:
        raise HTTPException(status_code=400, detail="Invalid quiz mode")

    response = await ollama_client.generate(prompt)
    
    try:
        if "```json" in response:
            response = response.split("```json")[1].split("```")[0]
        elif "```" in response:
            response = response.split("```")[1].split("```")[0]
        
        questions = json.loads(response.strip())
        
        # 3. Post-process coding starter codes programmatically to save token generation time
        if req.mode == "coding":
            populate_starter_codes(questions)
            
        # 4. Save to local cache for future instant access
        add_to_cache(req.mode, req.topic, req.difficulty, questions)
        
        return {"questions": questions, "mode": req.mode, "topic": req.topic}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse questions: {str(e)}")


@router.post("/evaluate-quiz")
async def evaluate_quiz(req: SubmitAnswerRequest, current_user: User = Depends(get_current_user)):
    results = []
    score = 0
    
    # 5. Evaluate answers in parallel using asyncio.gather for massive speedup
    async def evaluate_single(qa):
        q_id = qa.get("id")
        user_answer = qa.get("answer", "").strip()
        
        question = next((q for q in req.questions if str(q.get("id")) == str(q_id)), None)
        if not question:
            return None

        is_correct = False
        explanation = ""
        
        if question.get("correct_answer"):  # MCQ
            is_correct = user_answer.upper().startswith(question["correct_answer"].upper())
            explanation = question.get("explanation", "")
            return {
                "id": q_id,
                "question": question.get("question", ""),
                "user_answer": user_answer,
                "correct_answer": question.get("correct_answer"),
                "is_correct": is_correct,
                "explanation": explanation
            }
        else:
            # For open-ended, evaluate via LLM
            eval_prompt = f"""Question: {question.get('question', '')}
Correct solution: {question.get('solution', question.get('answer', ''))}
Student's answer: {user_answer}

Is the student's answer correct or substantially correct? 
Reply with ONLY: {{"correct": true/false, "feedback": "brief feedback", "score": 0-10}}"""
            
            try:
                eval_response = await ollama_client.generate(eval_prompt)
                if "```json" in eval_response:
                    eval_response = eval_response.split("```json")[1].split("```")[0]
                eval_data = json.loads(eval_response.strip())
                is_correct = eval_data.get("correct", False)
                explanation = eval_data.get("feedback", "")
            except:
                is_correct = False
                explanation = "Could not evaluate automatically."
                
            return {
                "id": q_id,
                "question": question.get("question", ""),
                "user_answer": user_answer,
                "correct_answer": question.get("solution") or question.get("answer", ""),
                "is_correct": is_correct,
                "explanation": explanation
            }

    tasks = [evaluate_single(qa) for qa in req.answers]
    eval_results = await asyncio.gather(*tasks)
    
    for r in eval_results:
        if r:
            results.append(r)
            if r["is_correct"]:
                score += 1

    total = len(req.questions)
    percentage = round((score / total * 100) if total > 0 else 0, 1)
    grade = "A+" if percentage >= 90 else "A" if percentage >= 80 else "B" if percentage >= 70 else "C" if percentage >= 60 else "D" if percentage >= 50 else "F"

    return {
        "score": score,
        "total": total,
        "percentage": percentage,
        "grade": grade,
        "results": results,
    }
