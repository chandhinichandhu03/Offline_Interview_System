import { useState, useRef, useCallback, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import api from '../services/api';

const LANGUAGES = [
  { id: 'python',     label: 'Python',     icon: '🐍', monacoLang: 'python',     ext: 'py',  defaultCode: '# Python Solution - Two Sum\ndef twoSum(nums, target):\n    # Write your code here\n    return []' },
  { id: 'javascript', label: 'JavaScript', icon: '🟨', monacoLang: 'javascript', ext: 'js',  defaultCode: '// JavaScript Solution - Two Sum\nfunction twoSum(nums, target) {\n    // Write your code here\n    return [];\n}' },
  { id: 'java',       label: 'Java',       icon: '☕', monacoLang: 'java',       ext: 'java',defaultCode: 'import java.util.*;\n\npublic class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your code here\n        return new int[]{};\n    }\n}' },
  { id: 'cpp',        label: 'C++',        icon: '⚡', monacoLang: 'cpp',        ext: 'cpp', defaultCode: '#include <vector>\nusing namespace std;\n\nvector<int> twoSum(vector<int>& nums, int target) {\n    // Write your code here\n    return {};\n}' },
  { id: 'c',          label: 'C',          icon: '🔵', monacoLang: 'c',          ext: 'c',   defaultCode: '#include <stdio.h>\n#include <stdlib.h>\n\nint* twoSum(int* nums, int numsSize, int target, int* returnSize) {\n    *returnSize = 2;\n    int* result = (int*)malloc(2 * sizeof(int));\n    // Write your code here\n    return result;\n}' },
  { id: 'go',         label: 'Go',         icon: '🐹', monacoLang: 'go',         ext: 'go',  defaultCode: 'package main\n\nfunc twoSum(nums []int, target int) []int {\n    // Write your code here\n    return nil\n}' },
  { id: 'ruby',       label: 'Ruby',       icon: '💎', monacoLang: 'ruby',       ext: 'rb',  defaultCode: '# Ruby Solution - Two Sum\ndef two_sum(nums, target)\n  # Write your code here\nend' },
  { id: 'typescript', label: 'TypeScript', icon: '💙', monacoLang: 'typescript', ext: 'ts',  defaultCode: '// TypeScript Solution - Two Sum\nfunction twoSum(nums: number[], target: number): number[] {\n    // Write your code here\n    return [];\n}' },
  { id: 'rust',       label: 'Rust',       icon: '🦀', monacoLang: 'rust',       ext: 'rs',  defaultCode: 'use std::collections::HashMap;\n\nfn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n    // Write your code here\n    vec![]\n}' },
  { id: 'kotlin',     label: 'Kotlin',     icon: '🟣', monacoLang: 'kotlin',     ext: 'kt',  defaultCode: 'fun twoSum(nums: IntArray, target: Int): IntArray {\n    // Write your code here\n    return intArrayOf()\n}' },
  { id: 'swift',      label: 'Swift',      icon: '🍎', monacoLang: 'swift',      ext: 'swift',defaultCode: 'func twoSum(_ nums: [Int], _ target: [Int]) -> [Int] {\n    // Write your code here\n    return []\n}' },
  { id: 'bash',       label: 'Bash',       icon: '🖥️', monacoLang: 'shell',      ext: 'sh',  defaultCode: '#!/bin/bash\n# Bash Solution\necho "Hello from Bash!"\n' },
];

const THEMES = [
  { id: 'vs-dark', label: '🌙 Dark' },
  { id: 'vs', label: '☀️ Light' },
  { id: 'hc-black', label: '⚡ High Contrast' },
];

const TEST_CASES = [
  { id: 1, label: 'Fuzz Suite (1000 Cases)', input: '[2,7,11,15]\n9', expected: 'All 1000 test cases passed!' },
];

const TWO_SUM_DRIVERS = {
  python: `
# Driver Code
import random
import sys
try:
    for _ in range(1000):
        size = random.randint(2, 30)
        nums = list(range(1, size + 1))
        random.shuffle(nums)
        i1 = random.randint(0, size - 1)
        i2 = random.randint(0, size - 1)
        while i1 == i2:
            i2 = random.randint(0, size - 1)
        target = nums[i1] + nums[i2]
        ans = twoSum(nums, target)
        if not isinstance(ans, (list, tuple)) or len(ans) != 2:
            print(f"Failed: output must be a list/tuple of 2 indices. Got: {ans}")
            sys.exit(1)
        if ans[0] == ans[1] or ans[0] < 0 or ans[0] >= size or ans[1] < 0 or ans[1] >= size:
            print(f"Failed indices range or duplicates: indices={ans}")
            sys.exit(1)
        if nums[ans[0]] + nums[ans[1]] != target:
            print(f"Failed for input: target={target}. Got indices={ans}")
            sys.exit(1)
    print("All 1000 test cases passed!")
except Exception as e:
    print(f"Runtime Error: {e}")
    sys.exit(1)
`,
  javascript: `
// Driver Code
try {
    for (let i = 0; i < 1000; i++) {
        const size = Math.floor(Math.random() * 28) + 2;
        const nums = Array.from({length: size}, (_, idx) => idx + 1);
        nums.sort(() => Math.random() - 0.5);
        const i1 = Math.floor(Math.random() * size);
        let i2 = Math.floor(Math.random() * size);
        while (i1 === i2) i2 = Math.floor(Math.random() * size);
        const target = nums[i1] + nums[i2];
        const ans = twoSum(nums, target);
        if (!Array.isArray(ans) || ans.length !== 2) {
            console.log("Failed: output must be an array of 2 indices. Got: " + JSON.stringify(ans));
            process.exit(1);
        }
        if (ans[0] === ans[1] || ans[0] < 0 || ans[0] >= size || ans[1] < 0 || ans[1] >= size) {
            console.log("Failed indices range: " + JSON.stringify(ans));
            process.exit(1);
        }
        if (nums[ans[0]] + nums[ans[1]] !== target) {
            console.log("Failed for input: target=" + target + ". Got indices=" + JSON.stringify(ans));
            process.exit(1);
        }
    }
    console.log("All 1000 test cases passed!");
} catch (e) {
    console.log("Runtime Error: " + e.message);
    process.exit(1);
}
`,
  java: `
class Runner {
    public static void main(String[] args) {
        try {
            Solution sol = new Solution();
            java.util.Random rand = new java.util.Random();
            for (int i = 0; i < 1000; i++) {
                int size = rand.nextInt(28) + 2;
                int[] nums = new int[size];
                java.util.List<Integer> list = new java.util.ArrayList<>();
                for (int j = 1; j <= size; j++) list.add(j);
                java.util.Collections.shuffle(list);
                for (int j = 0; j < size; j++) nums[j] = list.get(j);
                int i1 = rand.nextInt(size);
                int i2 = rand.nextInt(size);
                while (i1 == i2) i2 = rand.nextInt(size);
                int target = nums[i1] + nums[i2];
                int[] ans = sol.twoSum(nums, target);
                if (ans == null || ans.length != 2) {
                    System.out.println("Failed: output must be an array of length 2.");
                    System.exit(1);
                }
                if (ans[0] == ans[1] || ans[0] < 0 || ans[0] >= size || ans[1] < 0 || ans[1] >= size) {
                    System.out.println("Failed indices range.");
                    System.exit(1);
                }
                if (nums[ans[0]] + nums[ans[1]] != target) {
                    System.out.println("Failed for target: " + target);
                    System.exit(1);
                }
            }
            System.out.println("All 1000 test cases passed!");
        } catch (Exception e) {
            System.out.println("Runtime Error: " + e.getMessage());
            System.exit(1);
        }
    }
}
`,
  cpp: `
#include <vector>
#include <numeric>
#include <algorithm>
#include <cstdlib>
int main() {
    try {
        for (int i = 0; i < 1000; i++) {
            int size = rand() % 28 + 2;
            vector<int> nums(size);
            iota(nums.begin(), nums.end(), 1);
            random_shuffle(nums.begin(), nums.end());
            int i1 = rand() % size;
            int i2 = rand() % size;
            while (i1 == i2) i2 = rand() % size;
            int target = nums[i1] + nums[i2];
            vector<int> ans = twoSum(nums, target);
            if (ans.size() != 2) {
                cout << "Failed: output size must be 2." << endl;
                return 1;
            }
            if (ans[0] == ans[1] || ans[0] < 0 || ans[0] >= size || ans[1] < 0 || ans[1] >= size) {
                cout << "Failed: indices out of range." << endl;
                return 1;
            }
            if (nums[ans[0]] + nums[ans[1]] != target) {
                cout << "Failed: got sum " << (nums[ans[0]] + nums[ans[1]]) << " instead of " << target << endl;
                return 1;
            }
        }
        cout << "All 1000 test cases passed!" << endl;
        return 0;
    } catch (exception& e) {
        cout << "Runtime Error: " << e.what() << endl;
        return 1;
    }
}
`
};

function getComplexityClass(complexity) {
  if (!complexity) return 'complexity-good';
  const c = complexity.toLowerCase();
  if (c.includes('o(1)') || c.includes('o(log')) return 'complexity-excellent';
  if (c.includes('o(n)') || c.includes('o(n log')) return 'complexity-good';
  if (c.includes('o(n^2)') || c.includes('o(n²)')) return 'complexity-ok';
  return 'complexity-bad';
}

function getComplexityEmoji(complexity) {
  if (!complexity) return '📊';
  const c = complexity.toLowerCase();
  if (c.includes('o(1)') || c.includes('o(log')) return '🚀';
  if (c.includes('o(n)') || c.includes('o(n log')) return '✅';
  if (c.includes('o(n^2)') || c.includes('o(n²)')) return '⚠️';
  return '🔴';
}

const CodeEditorPage = () => {
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(LANGUAGES[0].defaultCode);
  const [activeTestCase, setActiveTestCase] = useState(0);
  const [customInput, setCustomInput] = useState('');
  const [useCustomInput, setUseCustomInput] = useState(false);
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [complexity, setComplexity] = useState(null);
  const [theme, setTheme] = useState('vs-dark');
  const [fontSize, setFontSize] = useState(14);
  const [rightWidth, setRightWidth] = useState(380);
  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);
  const dragStartX = useRef(0);
  const dragStartWidth = useRef(0);

  const handleLangChange = (lang) => {
    setSelectedLang(lang);
    setCode(lang.defaultCode);
    setOutput(null);
    setComplexity(null);
  };

  const runCode = async () => {
    setIsRunning(true);
    setOutput(null);
    
    // Append Two Sum testing driver if running default test cases (no custom input)
    const driver = (!useCustomInput && TWO_SUM_DRIVERS[selectedLang.id]) ? TWO_SUM_DRIVERS[selectedLang.id] : '';
    const finalCode = `${code}\n${driver}`;

    const stdin = useCustomInput
      ? customInput
      : TEST_CASES[activeTestCase]?.input || '';

    try {
      const res = await api.post('/code/run', {
        language: selectedLang.id,
        code: finalCode,
        stdin,
        timeout: 15
      });
      setOutput(res.data);
    } catch (err) {
      setOutput({ success: false, stderr: err.response?.data?.detail || 'Failed to run code. Make sure the backend is running.', stdout: '', execution_time_ms: 0 });
    } finally {
      setIsRunning(false);
    }
  };

  const analyzeComplexity = async () => {
    setIsAnalyzing(true);
    setComplexity(null);
    try {
      const res = await api.post('/code/analyze', { code, language: selectedLang.id });
      setComplexity(res.data);
    } catch (err) {
      setComplexity({ error: 'Analysis failed. Make sure Ollama is running.' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solution.${selectedLang.ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Resizable panel drag
  const onMouseDown = useCallback((e) => {
    setIsDragging(true);
    dragStartX.current = e.clientX;
    dragStartWidth.current = rightWidth;
    e.preventDefault();
  }, [rightWidth]);

  useEffect(() => {
    if (!isDragging) return;
    const onMouseMove = (e) => {
      const delta = dragStartX.current - e.clientX;
      const newWidth = Math.max(280, Math.min(600, dragStartWidth.current + delta));
      setRightWidth(newWidth);
    };
    const onMouseUp = () => setIsDragging(false);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => { window.removeEventListener('mousemove', onMouseMove); window.removeEventListener('mouseup', onMouseUp); };
  }, [isDragging]);

  const timeClass  = getComplexityClass(complexity?.time_complexity);
  const spaceClass = getComplexityClass(complexity?.space_complexity);

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#0d1117', userSelect: isDragging ? 'none' : 'auto' }}>
      {/* ── Top Toolbar ── */}
      <div className="ide-toolbar">
        {/* Logo + Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 8 }}>
          <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>💻</div>
          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e6edf3' }}>Code IDE</span>
        </div>

        {/* Language buttons */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', flex: 1 }}>
          {LANGUAGES.map(lang => (
            <button key={lang.id} onClick={() => handleLangChange(lang)} className="ide-lang-btn"
              style={{
                background: selectedLang.id === lang.id ? 'rgba(99,102,241,0.25)' : 'rgba(33,38,45,0.8)',
                borderColor: selectedLang.id === lang.id ? 'rgba(99,102,241,0.6)' : '#30363d',
                color: selectedLang.id === lang.id ? '#a5b4fc' : '#8b949e',
              }}>
              {lang.icon} {lang.label}
            </button>
          ))}
        </div>

        {/* Right controls */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginLeft: 8 }}>
          <select value={theme} onChange={e => setTheme(e.target.value)} className="ide-action-btn" style={{ padding: '4px 8px' }}>
            {THEMES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button className="ide-action-btn" onClick={() => setFontSize(f => Math.max(10, f - 1))} title="Decrease font">A-</button>
            <span style={{ fontSize: '0.75rem', color: '#8b949e', minWidth: 24, textAlign: 'center' }}>{fontSize}</span>
            <button className="ide-action-btn" onClick={() => setFontSize(f => Math.min(22, f + 1))} title="Increase font">A+</button>
          </div>

          <button className="ide-action-btn" onClick={copyCode} title="Copy code">
            {copied ? '✅ Copied' : '📋 Copy'}
          </button>

          <button className="ide-action-btn" onClick={downloadCode} title="Download file">
            💾 Save
          </button>

          <button className="ide-action-btn" onClick={analyzeComplexity} disabled={isAnalyzing}
            style={{ color: '#e3b341', borderColor: 'rgba(227,179,65,0.3)' }}>
            {isAnalyzing ? '⟳ Analyzing…' : '⚡ Complexity'}
          </button>

          <button className="ide-run-btn" onClick={runCode} disabled={isRunning}>
            {isRunning ? <><span className="spinner">⟳</span> Running…</> : <>▶ Run Code</>}
          </button>
        </div>
      </div>

      {/* ── Main Split Area ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Editor */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Editor
            height="100%"
            language={selectedLang.monacoLang}
            value={code}
            onChange={val => setCode(val || '')}
            theme={theme}
            options={{
              fontSize,
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: selectedLang.id === 'python' ? 4 : 2,
              wordWrap: 'off',
              formatOnPaste: true,
              suggestOnTriggerCharacters: true,
              lineNumbers: 'on',
              folding: true,
              renderLineHighlight: 'all',
              cursorBlinking: 'expand',
              bracketPairColorization: { enabled: true },
              smoothScrolling: true,
              padding: { top: 12, bottom: 12 },
            }}
          />
        </div>

        {/* Drag Divider */}
        <div className="ide-panel-divider" onMouseDown={onMouseDown} />

        {/* Right Panel */}
        <div style={{ width: rightWidth, background: '#0d1117', borderLeft: '1px solid #30363d', display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}>

          {/* Test Case Tabs */}
          <div style={{ background: '#161b22', borderBottom: '1px solid #30363d', padding: '0.5rem 0.75rem 0' }}>
            <div style={{ fontSize: '0.7rem', color: '#8b949e', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>📋 VERIFICATION TESTS</span>
              <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontWeight: 500, marginLeft: 'auto' }}>
                <input type="checkbox" checked={useCustomInput} onChange={e => setUseCustomInput(e.target.checked)}
                  style={{ accentColor: '#6366f1' }} />
                Custom Input
              </label>
            </div>
            {!useCustomInput && (
              <div style={{ display: 'flex', gap: 4 }}>
                {TEST_CASES.map((tc, i) => (
                  <button key={tc.id} onClick={() => setActiveTestCase(i)}
                    className={`test-case-tab ${activeTestCase === i ? 'active' : ''}`}>
                    {tc.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Test Case / Custom Input */}
          <div style={{ padding: '0.75rem', borderBottom: '1px solid #30363d', background: '#0d1117' }}>
            {useCustomInput ? (
              <>
                <div style={{ fontSize: '0.7rem', color: '#8b949e', marginBottom: '0.4rem' }}>STDIN (Custom)</div>
                <textarea value={customInput} onChange={e => setCustomInput(e.target.value)}
                  placeholder="Enter your custom input here..."
                  rows={4} style={{ width: '100%', background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3', fontSize: '0.82rem', padding: '0.5rem', fontFamily: "'JetBrains Mono', monospace", resize: 'none', outline: 'none', boxSizing: 'border-box' }} />
              </>
            ) : (
              <>
                <div style={{ fontSize: '0.7rem', color: '#8b949e', marginBottom: '0.4rem' }}>DESCRIPTION</div>
                <div style={{ padding: '0.5rem', background: '#161b22', borderRadius: 8, border: '1px solid #21262d', color: '#c9d1d9', fontSize: '0.8rem', lineHeight: 1.5 }}>
                  Implement <code style={{ color: '#818cf8', fontFamily: 'monospace' }}>twoSum(nums, target)</code> that returns indices of the two numbers such that they add up to target. Checked against 1000 random hidden inputs.
                </div>
                <div style={{ fontSize: '0.7rem', color: '#8b949e', margin: '0.5rem 0 0.3rem' }}>EXPECTED VERIFICATION</div>
                <pre style={{ background: '#0d1117', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8, padding: '0.5rem', color: '#34d399', fontSize: '0.8rem', fontFamily: "'JetBrains Mono', monospace", margin: 0 }}>
                  {TEST_CASES[activeTestCase]?.expected}
                </pre>
              </>
            )}
          </div>

          {/* Output */}
          <div style={{ flex: 1, padding: '0.75rem', overflow: 'auto' }}>
            <div style={{ fontSize: '0.7rem', color: '#8b949e', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>OUTPUT</span>
              {output && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{
                    padding: '2px 8px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
                    background: output.success ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                    color: output.success ? '#34d399' : '#f87171',
                    border: `1px solid ${output.success ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                  }}>{output.success ? '✓ Accepted' : '✕ Error'}</span>
                  <span style={{ color: '#484f58', fontSize: '0.7rem' }}>{output.execution_time_ms}ms</span>
                </span>
              )}
            </div>

            {!output && !isRunning && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80px', color: '#30363d' }}>
                <div style={{ fontSize: '1.5rem' }}>▶</div>
                <div style={{ fontSize: '0.78rem', marginTop: 6 }}>Click Run Code to execute</div>
              </div>
            )}

            {isRunning && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80px', color: '#8b949e' }}>
                <div style={{ fontSize: '1.5rem', animation: 'spin 1s linear infinite' }}>⟳</div>
                <div style={{ fontSize: '0.78rem', marginTop: 6 }}>Fuzzing 1000 test cases…</div>
              </div>
            )}

            {output && (
              <div className="anim-fade-in">
                {output.error && (
                  <div style={{ background: '#1c1010', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '0.75rem', marginBottom: '0.75rem', color: '#f85149', fontSize: '0.82rem' }}>
                    ✕ {output.error}
                  </div>
                )}
                {output.stdout && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.68rem', color: '#3fb950', fontWeight: 700, marginBottom: '0.3rem', letterSpacing: '0.06em' }}>STDOUT</div>
                    <pre style={{ background: '#0a1628', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10, padding: '0.75rem', color: '#e6edf3', fontSize: '0.82rem', whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontFamily: "'JetBrains Mono', monospace", maxHeight: 200, overflowY: 'auto' }}>
                      {output.stdout}
                    </pre>
                  </div>
                )}
                {output.stderr && (
                  <div>
                    <div style={{ fontSize: '0.68rem', color: '#f85149', fontWeight: 700, marginBottom: '0.3rem', letterSpacing: '0.06em' }}>STDERR</div>
                    <pre style={{ background: '#1a0d0d', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10, padding: '0.75rem', color: '#ffa198', fontSize: '0.82rem', whiteSpace: 'pre-wrap', fontFamily: "'JetBrains Mono', monospace", maxHeight: 150, overflowY: 'auto' }}>
                      {output.stderr}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Complexity Panel */}
          <div className="complexity-panel">
            <div style={{ fontSize: '0.68rem', color: '#8b949e', fontWeight: 700, marginBottom: '0.6rem', letterSpacing: '0.08em' }}>⚡ COMPLEXITY ANALYSIS</div>

            {isAnalyzing && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#8b949e', fontSize: '0.82rem' }}>
                <span className="spinner" style={{ fontSize: '1rem' }}>⟳</span> Analyzing with AI…
              </div>
            )}

            {complexity?.error && (
              <div style={{ color: '#f85149', fontSize: '0.82rem' }}>{complexity.error}</div>
            )}

            {complexity && !complexity.error && (
              <div className="anim-fade-in">
                <div className="complexity-row">
                  <div className="complexity-box complexity-box-time">
                    <div className="complexity-box-label complexity-time-label">Time</div>
                    <div className={`complexity-badge ${timeClass}`} style={{ display: 'inline-flex', margin: '4px 0' }}>
                      {getComplexityEmoji(complexity.time_complexity)} {complexity.time_complexity}
                    </div>
                  </div>
                  <div className="complexity-box complexity-box-space">
                    <div className="complexity-box-label complexity-space-label">Space</div>
                    <div className={`complexity-badge ${spaceClass}`} style={{ display: 'inline-flex', margin: '4px 0' }}>
                      {getComplexityEmoji(complexity.space_complexity)} {complexity.space_complexity}
                    </div>
                  </div>
                </div>
                {complexity.time_reasoning && (
                  <div style={{ fontSize: '0.78rem', color: '#8b949e', lineHeight: 1.5, marginBottom: '0.5rem' }}>
                    {complexity.time_reasoning}
                  </div>
                )}
                {complexity.optimizations && (
                  <div style={{ padding: '0.4rem 0.75rem', background: 'rgba(227,179,65,0.08)', border: '1px solid rgba(227,179,65,0.2)', borderRadius: 8, fontSize: '0.78rem', color: '#e3b341' }}>
                    💡 {complexity.optimizations}
                  </div>
                )}
              </div>
            )}

            {!complexity && !isAnalyzing && (
              <div style={{ color: '#484f58', fontSize: '0.78rem' }}>Click "⚡ Complexity" to analyze with AI</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeEditorPage;
