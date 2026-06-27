import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import api from '../services/api';

const LETTERS = ['A', 'B', 'C', 'D'];

const formatTime = (sec) => {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

// ── Score Ring SVG ─────────────────────────────────────────────────
const ScoreRing = ({ pct, color, children }) => {
  const r = 70;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div style={{ position: 'relative', width: 170, height: 170 }}>
      <svg width="170" height="170" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="85" cy="85" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
        <circle cx="85" cy="85" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </div>
    </div>
  );
};

// ── Confetti ───────────────────────────────────────────────────────
const Confetti = () => {
  const colors = ['#6366f1','#10b981','#f59e0b','#ef4444','#a855f7','#06b6d4'];
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9999, overflow: 'hidden' }}>
      {Array.from({ length: 40 }).map((_, i) => {
        const left = `${Math.random() * 100}%`;
        const color = colors[i % colors.length];
        const delay = `${Math.random() * 1.5}s`;
        const size = `${6 + Math.random() * 8}px`;
        const duration = `${1.5 + Math.random() * 1.5}s`;
        return (
          <div key={i} style={{
            position: 'absolute', top: '-20px', left,
            width: size, height: size,
            background: color, borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            animation: `confettiFall ${duration} ${delay} ease-in forwards`,
          }} />
        );
      })}
      <style>{`
        @keyframes confettiFall {
          0%   { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

// ── LeetCode-style Test Case Panel ────────────────────────────────
const TestCasePanel = ({ testCases, caseResults }) => {
  const [activeCase, setActiveCase] = useState(0);
  const tc = testCases[activeCase];
  const result = caseResults ? caseResults[activeCase] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Case Tabs */}
      <div style={{ display: 'flex', gap: 6, padding: '8px 12px', background: '#161b22', borderBottom: '1px solid #30363d', flexWrap: 'wrap' }}>
        {testCases.map((_, idx) => {
          const res = caseResults ? caseResults[idx] : null;
          const dotColor = res == null ? '#484f58' : res.passed ? '#3fb950' : '#f85149';
          return (
            <button key={idx} onClick={() => setActiveCase(idx)}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '4px 12px', borderRadius: 6, border: '1px solid',
                fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                background: activeCase === idx ? '#21262d' : 'transparent',
                borderColor: activeCase === idx ? (res == null ? '#388bfd' : res.passed ? '#3fb950' : '#f85149') : '#30363d',
                color: activeCase === idx ? '#e6edf3' : '#8b949e',
              }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: dotColor, flexShrink: 0 }} />
              Case {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Case Content */}
      <div style={{ padding: '12px 16px', fontSize: '0.82rem', fontFamily: "'JetBrains Mono', monospace", display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Input</div>
          <pre style={{ margin: 0, background: '#0d1117', padding: '8px 12px', borderRadius: 8, color: '#e6edf3', border: '1px solid #30363d', whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>{tc?.input}</pre>
        </div>
        <div>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Expected Output</div>
          <pre style={{ margin: 0, background: '#0d1117', padding: '8px 12px', borderRadius: 8, color: '#3fb950', border: '1px solid #30363d', whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>{tc?.expected}</pre>
        </div>
        {result && (
          <div>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: result.passed ? '#3fb950' : '#f85149', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
              {result.passed ? '✓ Output (Matched)' : '✕ Output (Mismatch)'}
            </div>
            <pre style={{ margin: 0, background: '#0d1117', padding: '8px 12px', borderRadius: 8, color: result.passed ? '#3fb950' : '#f85149', border: `1px solid ${result.passed ? 'rgba(63,185,80,0.3)' : 'rgba(248,81,73,0.3)'}`, whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>{result.output || '(no output)'}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

// ── LeetCode-style Test Case Review Panel ─────────────────────────
const TestCaseReviewPanel = ({ testCases, caseResults }) => {
  const [activeCase, setActiveCase] = useState(0);
  const tc = testCases[activeCase];
  const result = caseResults ? caseResults[activeCase] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid #30363d', borderRadius: 12, overflow: 'hidden', background: '#0d1117', marginTop: '0.5rem' }}>
      {/* Case Tabs */}
      <div style={{ display: 'flex', gap: 6, padding: '8px 12px', background: '#161b22', borderBottom: '1px solid #30363d', flexWrap: 'wrap' }}>
        {testCases.map((_, idx) => {
          const res = caseResults ? caseResults[idx] : null;
          const dotColor = res == null ? '#484f58' : res.passed ? '#3fb950' : '#f85149';
          return (
            <button key={idx} onClick={() => setActiveCase(idx)}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '4px 12px', borderRadius: 6, border: '1px solid',
                fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                background: activeCase === idx ? '#21262d' : 'transparent',
                borderColor: activeCase === idx ? (res == null ? '#388bfd' : res.passed ? '#3fb950' : '#f85149') : '#30363d',
                color: activeCase === idx ? '#e6edf3' : '#8b949e',
              }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: dotColor, flexShrink: 0 }} />
              Case {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Case Content */}
      <div style={{ padding: '12px 16px', fontSize: '0.82rem', fontFamily: "'JetBrains Mono', monospace", display: 'flex', flexDirection: 'column', gap: 12 }}>
        {tc ? (
          <>
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Input</div>
              <pre style={{ margin: 0, background: '#0d1117', padding: '8px 12px', borderRadius: 8, color: '#e6edf3', border: '1px solid #30363d', whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>{tc.input}</pre>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Expected Output</div>
              <pre style={{ margin: 0, background: '#0d1117', padding: '8px 12px', borderRadius: 8, color: '#3fb950', border: '1px solid #30363d', whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>{tc.expected}</pre>
            </div>
            {result && (
              <div>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: result.passed ? '#3fb950' : '#f85149', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                  {result.passed ? '✓ Output (Matched)' : '✕ Output (Mismatch)'}
                </div>
                <pre style={{ margin: 0, background: '#0d1117', padding: '8px 12px', borderRadius: 8, color: result.passed ? '#3fb950' : '#f85149', border: `1px solid ${result.passed ? 'rgba(63,185,80,0.3)' : 'rgba(248,81,73,0.3)'}`, whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>{result.output || '(no output)'}</pre>
              </div>
            )}
          </>
        ) : (
          <div style={{ color: '#8b949e', fontStyle: 'italic' }}>No test case inputs specified.</div>
        )}
      </div>
    </div>
  );
};

// ── Coding Exam Editor (Split Layout) ────────────────────────────
const CodingExamEditor = ({ question, onComplete, streamColor }) => {
  const [selectedLang, setSelectedLang] = useState('python');
  const [code, setCode] = useState(() => question.starterCodes[selectedLang] || '');
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [overallSuccess, setOverallSuccess] = useState(false);
  const [caseResults, setCaseResults] = useState(null);
  const [activeTab, setActiveTab] = useState('testcase'); // 'testcase' | 'result'

  const handleLangChange = (lang) => {
    setSelectedLang(lang);
    setCode(question.starterCodes[lang] || '');
    setResults(null);
    setOverallSuccess(false);
    setCaseResults(null);
  };

  const runCode = async () => {
    setIsRunning(true);
    setResults(null);
    setOverallSuccess(false);
    setCaseResults(null);

    const driver = question.drivers?.[selectedLang] || '';
    const finalCode = `${code}\n${driver}`;

    try {
      const res = await api.post('/code/run', {
        language: selectedLang,
        code: finalCode,
        stdin: '',
        timeout: 12
      });
      
      const output = res.data;
      const isSuccess = output.success && (output.stdout || '').includes('All 1000 test cases passed!');
      
      setOverallSuccess(isSuccess);
      
      // Parse actual outputs for visible test cases from stdout
      const stdoutLines = (output.stdout || '').split('\n');
      const visibleCases = (question.testCases || []).map((tc, idx) => {
        // Try to extract actual output for this test case from the driver output
        let actualOutput = '';
        if (isSuccess) {
          actualOutput = tc.expected; // all passed, so output matches expected
        } else {
          // Look for "Failed test case" line in stdout/stderr
          const failLine = stdoutLines.find(l => l.toLowerCase().includes('failed'));
          actualOutput = failLine ? failLine.replace(/^failed.*got:\s*/i, '').trim() || '(check result tab)' : '(check result tab)';
        }
        return { passed: isSuccess, output: actualOutput };
      });
      setCaseResults(visibleCases);

      setResults({
        success: isSuccess,
        stdout: output.stdout,
        stderr: output.stderr,
        error: output.error || (!isSuccess ? 'Some test cases failed' : null),
        executionTime: output.execution_time_ms
      });

      setActiveTab('result');
    } catch (err) {
      setOverallSuccess(false);
      setResults({
        success: false,
        stdout: '',
        stderr: err.response?.data?.detail || 'Failed to connect to backend runner',
        error: 'Execution Error'
      });
      setActiveTab('result');
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = () => {
    if (!results) {
      // Show warning — user must run code first
      if (!window.confirm('You haven\'t run your code yet! Click OK to submit as Wrong Answer, or Cancel to go back and run it first.')) return;
      onComplete(false, { code, caseResults: null, testCases: question.testCases });
      return;
    }
    onComplete(overallSuccess, { code, caseResults, testCases: question.testCases });
  };

  const langLabels = { python: '🐍 Python', javascript: '🟨 JS', java: '☕ Java', cpp: '⚡ C++' };

  return (
    <div style={{ display: 'flex', flex: 1, height: 'calc(100vh - 60px)', overflow: 'hidden', background: '#0d1117' }}>
      {/* ── Left Pane ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: '1px solid #30363d', overflow: 'hidden' }}>
        {/* Problem description scrollable area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#e6edf3', marginBottom: '0.5rem' }}>{question.title}</h2>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700, background: 'rgba(99,102,241,0.12)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)' }}>
                {question.difficulty?.toUpperCase()}
              </span>
              <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 600, background: 'rgba(255,255,255,0.05)', color: '#8b949e', border: '1px solid #30363d' }}>
                {question.topic}
              </span>
            </div>
          </div>

          <div style={{ color: '#c9d1d9', fontSize: '0.9rem', lineHeight: 1.75, background: '#161b22', padding: '1rem', borderRadius: 12, border: '1px solid #21262d', marginBottom: '1.25rem', whiteSpace: 'pre-wrap' }}>
            {question.q}
          </div>

          {/* LeetCode-style Examples */}
          {(question.testCases || []).map((tc, idx) => (
            <div key={idx} style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#e6edf3', marginBottom: '0.5rem' }}>Example {idx + 1}:</div>
              <div style={{ background: '#161b22', border: '1px solid #21262d', borderRadius: 10, padding: '0.75rem 1rem', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem' }}>
                <div style={{ marginBottom: 4 }}><span style={{ color: '#8b949e' }}>Input: </span><span style={{ color: '#e6edf3' }}>{tc.input}</span></div>
                <div><span style={{ color: '#8b949e' }}>Output: </span><span style={{ color: '#3fb950' }}>{tc.expected}</span></div>
              </div>
            </div>
          ))}

          <div style={{ padding: '0.85rem 1rem', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.14)', borderRadius: 10 }}>
            <div style={{ fontSize: '0.7rem', color: '#818cf8', fontWeight: 700, marginBottom: '0.25rem' }}>⚙️ CONSTRAINTS</div>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#8b949e', lineHeight: 1.6 }}>
              Your solution is validated against <strong style={{ color: '#e6edf3' }}>1000 randomized test cases</strong>. The question is accepted only when all 1000 pass.
            </p>
          </div>

          {/* HOW TO WRITE SOLUTION — critical instruction */}
          <div style={{ marginTop: '0.75rem', padding: '0.85rem 1rem', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 10 }}>
            <div style={{ fontSize: '0.7rem', color: '#f59e0b', fontWeight: 700, marginBottom: '0.4rem' }}>⚠️ HOW TO WRITE YOUR SOLUTION</div>
            <div style={{ fontSize: '0.78rem', color: '#8b949e', lineHeight: 1.7 }}>
              <div>✅ <strong style={{ color: '#e6edf3' }}>DO:</strong> Write your logic inside the <code style={{ background: '#0d1117', padding: '1px 5px', borderRadius: 4 }}>solution()</code> function and <strong style={{ color: '#f59e0b' }}>RETURN</strong> the answer</div>
              <div>❌ <strong style={{ color: '#e6edf3' }}>DON'T:</strong> Use <code style={{ background: '#0d1117', padding: '1px 5px', borderRadius: 4 }}>input()</code>, <code style={{ background: '#0d1117', padding: '1px 5px', borderRadius: 4 }}>print()</code> or <code style={{ background: '#0d1117', padding: '1px 5px', borderRadius: 4 }}>sys.stdin</code> — the driver passes values directly</div>
              <div>💡 The driver auto-appends and calls <code style={{ background: '#0d1117', padding: '1px 5px', borderRadius: 4 }}>solution(your_args)</code> and checks the <strong style={{ color: '#f59e0b' }}>return value</strong></div>
            </div>
          </div>

        </div>

        {/* ── Test Case / Result Tabs (LeetCode style) ── */}
        <div style={{ borderTop: '1px solid #30363d', background: '#0d1117', height: '38%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Tab bar */}
          <div style={{ display: 'flex', alignItems: 'center', padding: '0 12px', background: '#161b22', borderBottom: '1px solid #30363d', gap: 0 }}>
            {[
              { id: 'testcase', label: 'Test Cases' },
              { id: 'result',   label: results ? (results.success ? '✓ Accepted' : '✕ Wrong Answer') : 'Result' },
            ].map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                style={{
                  padding: '8px 16px', background: 'none', border: 'none', borderBottom: `2px solid ${activeTab === t.id ? (t.id === 'result' && results ? (results.success ? '#3fb950' : '#f85149') : '#388bfd') : 'transparent'}`,
                  color: activeTab === t.id ? (t.id === 'result' && results ? (results.success ? '#3fb950' : '#f85149') : '#e6edf3') : '#8b949e',
                  fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', marginRight: 4, transition: 'color 0.15s',
                }}>
                {t.label}
              </button>
            ))}
            {isRunning && <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: '#8b949e', display: 'flex', alignItems: 'center', gap: 4 }}><span className="spinner" style={{ display: 'inline-block' }}>⟳</span> Running 1000 cases...</span>}
            {results && !isRunning && (
              <span style={{ marginLeft: 'auto', fontSize: '0.72rem', fontWeight: 700, color: results.success ? '#3fb950' : '#f85149' }}>
                {results.success ? '1000/1000 passed' : 'Failed — check result'}
                {results.executionTime && <span style={{ color: '#8b949e', fontWeight: 400, marginLeft: 8 }}>{results.executionTime}ms</span>}
              </span>
            )}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {activeTab === 'testcase' && (
              <TestCasePanel testCases={question.testCases || []} caseResults={caseResults} />
            )}
            {activeTab === 'result' && (
              <div style={{ padding: '1rem' }}>
                {!results && !isRunning && (
                  <div style={{ color: '#484f58', fontSize: '0.78rem', textAlign: 'center', paddingTop: '1.5rem' }}>
                    Run your code to see the verdict
                  </div>
                )}
                {isRunning && (
                  <div style={{ color: '#8b949e', fontSize: '0.75rem', textAlign: 'center', paddingTop: '1.5rem' }}>
                    Running 1000 automated test cases...
                  </div>
                )}
                {results && (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem', padding: '0.75rem 1rem', background: results.success ? 'rgba(63,185,80,0.08)' : 'rgba(248,81,73,0.08)', border: `1px solid ${results.success ? 'rgba(63,185,80,0.25)' : 'rgba(248,81,73,0.25)'}`, borderRadius: 10 }}>
                      <span style={{ fontSize: '1.25rem' }}>{results.success ? '✅' : '❌'}</span>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.95rem', color: results.success ? '#3fb950' : '#f85149' }}>
                          {results.success ? 'Accepted' : 'Wrong Answer'}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#8b949e', marginTop: 2 }}>
                          {results.success ? '1000 / 1000 test cases passed' : results.error}
                        </div>
                      </div>
                    </div>
                    {results.stdout && (
                      <div style={{ marginBottom: '0.75rem' }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#8b949e', textTransform: 'uppercase', marginBottom: 4 }}>stdout</div>
                        <pre style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, padding: '8px 12px', color: '#e6edf3', fontSize: '0.78rem', whiteSpace: 'pre-wrap', fontFamily: "'JetBrains Mono', monospace" }}>
                          {results.stdout.slice(0, 800)}
                        </pre>
                      </div>
                    )}
                    {results.stderr && (
                      <div>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#f85149', textTransform: 'uppercase', marginBottom: 4 }}>stderr</div>
                        <pre style={{ background: '#161b22', border: '1px solid rgba(248,81,73,0.25)', borderRadius: 8, padding: '8px 12px', color: '#fca5a5', fontSize: '0.78rem', whiteSpace: 'pre-wrap', fontFamily: "'JetBrains Mono', monospace" }}>
                          {results.stderr.slice(0, 600)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Right Pane: Monaco Editor ── */}
      <div style={{ width: '50%', display: 'flex', flexDirection: 'column', background: '#0d1117' }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '0.5rem 1rem', borderBottom: '1px solid #30363d', background: '#161b22', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
          <div style={{ display: 'flex', gap: 5 }}>
            {Object.keys(question.starterCodes).map(lang => (
              <button key={lang} onClick={() => handleLangChange(lang)}
                style={{
                  padding: '4px 10px', borderRadius: 6, border: '1px solid',
                  fontSize: '0.74rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                  background: selectedLang === lang ? 'rgba(99,102,241,0.2)' : 'transparent',
                  borderColor: selectedLang === lang ? 'rgba(99,102,241,0.5)' : '#30363d',
                  color: selectedLang === lang ? '#818cf8' : '#8b949e'
                }}>
                {langLabels[lang] || lang}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="ide-run-btn" onClick={runCode} disabled={isRunning} style={{ padding: '6px 14px', fontSize: '0.78rem' }}>
              {isRunning ? '⟳ Running...' : '▶ Run Code'}
            </button>
            <button className="upload-btn" onClick={handleSubmit}
              style={{ padding: '6px 14px', fontSize: '0.78rem', background: overallSuccess ? 'linear-gradient(135deg,#10b981,#06b6d4)' : streamColor }}>
              {overallSuccess ? '✓ Submit ✓' : 'Submit'}
            </button>
          </div>
        </div>

        {/* Monaco */}
        <div style={{ flex: 1, minHeight: 0 }}>
          <Editor
            height="100%"
            language={selectedLang === 'cpp' ? 'cpp' : selectedLang}
            value={code}
            onChange={val => setCode(val || '')}
            theme="vs-dark"
            options={{
              fontSize: 13,
              fontFamily: "'JetBrains Mono', monospace",
              minimap: { enabled: false },
              automaticLayout: true,
              wordWrap: 'on',
              padding: { top: 12, bottom: 12 },
              lineNumbers: 'on',
              bracketPairColorization: { enabled: true }
            }}
          />
        </div>
      </div>
    </div>
  );
};

// ── Main TestSessionPage ──────────────────────────────────────────
const TestSessionPage = () => {
  const navigate = useNavigate();
  const [session] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('testSession')); } catch { return null; }
  });

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected]     = useState(null);
  const [revealed, setRevealed]     = useState(false);
  const [answers, setAnswers]        = useState([]);
  const [timeLeft, setTimeLeft]      = useState(session?.timeLimit || 600);
  const [phase, setPhase]            = useState('test');
  const [showConfetti, setShowConfetti] = useState(false);
  const questionStart = useRef(Date.now());
  const timerRef = useRef(null);

  useEffect(() => {
    if (phase !== 'test') return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); endTest(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const endTest = useCallback(() => {
    clearInterval(timerRef.current);
    setPhase('score');
  }, []);

  if (!session) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '1rem' }}>
        <div style={{ fontSize: '3rem' }}>⚠️</div>
        <div style={{ color: 'var(--text)', fontWeight: 700 }}>No test session found.</div>
        <button className="upload-btn" onClick={() => navigate('/test')}>← Go to Test Platform</button>
      </div>
    );
  }

  const { questions, stream, subject, timeLimit } = session;
  const total    = questions.length;
  const question = questions[currentIdx];
  const progress = ((currentIdx) / total) * 100;

  const pctTime = timeLeft / timeLimit;
  const timerClass = pctTime > 0.4 ? 'test-timer-normal' : pctTime > 0.15 ? 'test-timer-warn' : 'test-timer-danger';

  const streamColors = { bio: '#10b981', math: '#f59e0b', cs: '#6366f1' };
  const streamColor  = streamColors[stream] || '#6366f1';

  const handleSelect = (optIdx) => {
    if (revealed) return;
    setSelected(optIdx);
    setRevealed(true);
    const elapsed = Math.round((Date.now() - questionStart.current) / 1000);
    const correct  = optIdx === question.answer;
    setAnswers(prev => [...prev, { selected: optIdx, correct, time: elapsed }]);
  };

  const handleNext = () => {
    if (currentIdx < total - 1) {
      setCurrentIdx(i => i + 1);
      setSelected(null);
      setRevealed(false);
      questionStart.current = Date.now();
    } else {
      endTest();
    }
  };

  const handleCodingComplete = (isCorrect, codingDetails) => {
    const elapsed = Math.round((Date.now() - questionStart.current) / 1000);
    setAnswers(prev => [...prev, { 
      selected: null, 
      correct: isCorrect, 
      time: elapsed,
      code: codingDetails?.code,
      caseResults: codingDetails?.caseResults,
      testCases: codingDetails?.testCases
    }]);
    handleNext();
  };

  // ── Score Screen ───────────────────────────────────────────────
  if (phase === 'score') {
    const correct = answers.filter(a => a.correct).length;
    const wrong   = answers.filter(a => !a.correct).length;
    const skipped = total - answers.length;
    const pct     = Math.round((correct / total) * 100);
    const avgTime = answers.length ? Math.round(answers.reduce((s,a) => s + a.time, 0) / answers.length) : 0;

    const grade = pct >= 90 ? { label: 'Excellent! 🏆', color: '#10b981' }
                : pct >= 75 ? { label: 'Great Job! 🎉', color: '#6366f1' }
                : pct >= 50 ? { label: 'Good Effort 👍', color: '#f59e0b' }
                : { label: 'Keep Practicing 💪', color: '#ef4444' };

    if (pct >= 75 && !showConfetti) setShowConfetti(true);

    return (
      <div className="test-session-layout">
        {showConfetti && <Confetti />}
        <div className="test-header">
          <span style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.95rem' }}>📊 Results</span>
          <button onClick={() => navigate('/test')} className="ide-action-btn">← Back to Test Platform</button>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '2rem' }}>
          <div className="score-screen">
            <ScoreRing pct={pct} color={grade.color}>
              <div style={{ fontSize: '2.2rem', fontWeight: 900, color: grade.color }}>{pct}%</div>
              <div className="score-label" style={{ color: grade.color }}>Score</div>
            </ScoreRing>

            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text)', marginBottom: '0.5rem' }}>
              {grade.label}
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
              {subject?.label} · {total} Questions
            </div>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '2rem' }}>
              {[
                { label: 'Correct',  value: correct,       color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: '✓' },
                { label: 'Wrong',    value: wrong,          color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   icon: '✗' },
                { label: 'Skipped',  value: skipped,        color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  icon: '–' },
                { label: 'Avg Time', value: `${avgTime}s`, color: '#818cf8', bg: 'rgba(99,102,241,0.1)', icon: '⏱' },
              ].map(s => (
                <div key={s.label} style={{ padding: '1rem 1.5rem', background: s.bg, border: `1px solid ${s.color}33`, borderRadius: 16, textAlign: 'center', minWidth: 100 }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color }}>{s.icon} {s.value}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="upload-btn" onClick={() => { sessionStorage.removeItem('testSession'); navigate('/test'); }}>
                🔄 New Test
              </button>
              <button className="ide-action-btn" style={{ padding: '0.65rem 1.25rem' }}
                onClick={() => {
                  const d = JSON.parse(sessionStorage.getItem('testSession'));
                  sessionStorage.setItem('testSession', JSON.stringify({ ...d, questions: [...d.questions].sort(() => Math.random() - 0.5) }));
                  window.location.reload();
                }}>
                ↩ Retry Same Topic
              </button>
            </div>
          </div>

          {/* Question Review */}
          <div style={{ maxWidth: 780, margin: '0 auto', width: '100%' }}>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 28, height: 28, background: 'rgba(99,102,241,0.2)', borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>📋</span>
              Answer Review
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {questions.map((q, qi) => {
                const ans = answers[qi];
                const isCorrect = ans?.correct;
                const wasAnswered = ans !== undefined;
                return (
                  <div key={qi} style={{
                    background: 'var(--surface)', border: `1px solid ${isCorrect ? 'rgba(16,185,129,0.25)' : wasAnswered ? 'rgba(239,68,68,0.25)' : 'rgba(245,158,11,0.25)'}`,
                    borderRadius: 16, overflow: 'hidden'
                  }}>
                    <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '1.1rem' }}>{isCorrect ? '✅' : wasAnswered ? '❌' : '⏭️'}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600, marginBottom: '0.25rem' }}>Q{qi + 1} · {q.type === 'coding' ? 'Coding Challenge' : 'MCQ'} · {ans ? `${ans.time}s` : 'Skipped'}</div>
                        <div style={{ color: 'var(--text)', fontSize: '0.9rem', fontWeight: 500 }}>{q.type === 'coding' ? q.title : q.q}</div>
                      </div>
                    </div>
                    {q.type !== 'coding' && (
                      <div style={{ padding: '0.75rem 1.25rem', display: 'flex', gap: '2rem', fontSize: '0.82rem', flexWrap: 'wrap' }}>
                        {wasAnswered && ans.selected !== q.answer && (
                          <div><span style={{ color: 'var(--text-dim)' }}>Your answer: </span>
                            <span style={{ color: '#f87171', fontWeight: 600 }}>{LETTERS[ans.selected]}. {q.options[ans.selected]}</span></div>
                        )}
                        <div><span style={{ color: 'var(--text-dim)' }}>Correct: </span>
                          <span style={{ color: '#34d399', fontWeight: 600 }}>{LETTERS[q.answer]}. {q.options[q.answer]}</span></div>
                      </div>
                    )}
                    {q.type === 'coding' && (
                      <div style={{ padding: '0 1.25rem 1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {ans?.code && (
                          <div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase' }}>Submitted Code</div>
                            <pre style={{ margin: 0, background: '#0d1117', padding: '10px 14px', borderRadius: 8, color: '#e6edf3', border: '1px solid #30363d', fontSize: '0.78rem', fontFamily: "'JetBrains Mono', monospace", overflowX: 'auto', maxHeight: '200px' }}>
                              {ans.code}
                            </pre>
                          </div>
                        )}
                        
                        <div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase' }}>Test Cases & Results</div>
                          {ans?.caseResults ? (
                            <TestCaseReviewPanel testCases={ans.testCases || q.testCases || []} caseResults={ans.caseResults} />
                          ) : (
                            <div style={{ color: 'var(--text-dim)', fontSize: '0.82rem', fontStyle: 'italic' }}>
                              No test case execution details available (Question Skipped).
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    <div style={{ padding: '0.75rem 1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', lineHeight: 1.6 }}>
                      💡 <strong>Explanation:</strong> {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Active Test ────────────────────────────────────────────────
  return (
    <div className="test-session-layout">
      <div className="test-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
          <button onClick={() => { if (window.confirm('Exit test? Progress will be lost.')) navigate('/test'); }}
            className="ide-action-btn">✕ Exit</button>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>
            Q {currentIdx + 1} <span style={{ color: 'var(--text-dim)' }}>/ {total}</span>
          </div>
          <div style={{ padding: '2px 10px', borderRadius: 20, background: `${streamColor}22`, color: streamColor, border: `1px solid ${streamColor}44`, fontSize: '0.75rem', fontWeight: 700 }}>
            {subject?.icon} {subject?.label}
          </div>
        </div>

        <div className="test-progress-bar">
          <div className="test-progress-fill" style={{ width: `${progress}%`, background: streamColor }} />
        </div>

        <div className={`test-timer ${timerClass}`}>⏱ {formatTime(timeLeft)}</div>
      </div>

      {question.type === 'coding' ? (
        <CodingExamEditor question={question} onComplete={handleCodingComplete} streamColor={streamColor} />
      ) : (
        <div style={{ flex: 1, overflow: 'auto' }}>
          <div className="question-card" key={currentIdx}>
            <div className="question-number">
              Question {currentIdx + 1} of {total}
              {revealed && (
                <span style={{ marginLeft: '1rem', color: answers[answers.length - 1]?.correct ? '#34d399' : '#f87171' }}>
                  {answers[answers.length - 1]?.correct ? '✓ Correct!' : '✗ Incorrect'}
                </span>
              )}
            </div>

            <div className="question-text">{question.q}</div>

            <div className="options-grid">
              {question.options.map((opt, oi) => {
                let cls = '';
                if (revealed) {
                  if (oi === question.answer) cls = 'correct';
                  else if (oi === selected)   cls = 'wrong';
                } else if (oi === selected) {
                  cls = 'selected';
                }
                return (
                  <button key={oi} className={`option-btn ${cls}`}
                    disabled={revealed}
                    onClick={() => handleSelect(oi)}>
                    <span className="option-letter">{LETTERS[oi]}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {revealed && (
              <div className="anim-fade-in-up" style={{ marginTop: '1.25rem', padding: '1rem 1.25rem', background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 14 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#818cf8', marginBottom: '0.4rem', letterSpacing: '0.05em' }}>💡 EXPLANATION</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text)', lineHeight: 1.7 }}>{question.explanation}</div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {questions.map((_, qi) => (
                  <div key={qi} style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: qi === currentIdx ? streamColor
                      : answers[qi] === undefined ? 'var(--surface-3)'
                      : answers[qi].correct ? '#10b981' : '#ef4444',
                    transition: 'background 0.3s',
                  }} />
                ))}
              </div>

              {revealed && (
                <button onClick={handleNext} className="upload-btn"
                  style={{ background: streamColor === '#10b981' ? 'linear-gradient(135deg,#10b981,#06b6d4)' : streamColor === '#f59e0b' ? 'linear-gradient(135deg,#f59e0b,#ef4444)' : undefined }}>
                  {currentIdx < total - 1 ? 'Next →' : '📊 See Results'}
                </button>
              )}

              {!revealed && (
                <button onClick={() => { setRevealed(true); setAnswers(prev => [...prev, { selected: null, correct: false, time: Math.round((Date.now() - questionStart.current) / 1000) }]); }}
                  className="ide-action-btn" style={{ fontSize: '0.8rem' }}>
                  Skip →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestSessionPage;
