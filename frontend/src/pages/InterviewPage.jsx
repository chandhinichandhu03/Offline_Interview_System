import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

const QUIZ_MODES = [
  { id: 'mcq', label: 'MCQ Quiz', icon: '📝', desc: 'Multiple choice questions' },
  { id: 'coding', label: 'Coding Challenge', icon: '💻', desc: 'Solve coding problems' },
  { id: 'math', label: 'Mathematics', icon: '📐', desc: 'Math problems & equations' },
  { id: 'physics', label: 'Physics', icon: '⚛️', desc: 'Physics concepts & problems' },
  { id: 'chemistry', label: 'Chemistry', icon: '🧪', desc: 'Chemistry & reactions' },
  { id: 'biology', label: 'Biology', icon: '🧬', desc: 'Life sciences' },
];

const MCQ_TOPICS = {
  'DSA': ['Arrays', 'Linked Lists', 'Trees', 'Graphs', 'Dynamic Programming', 'Sorting', 'Searching', 'Hashing'],
  'DBMS': ['SQL Queries', 'Normalization', 'Transactions', 'Indexing', 'ER Diagrams', 'NoSQL'],
  'OS': ['Process Management', 'Memory Management', 'File Systems', 'Deadlocks', 'Scheduling'],
  'Networks': ['TCP/IP', 'HTTP', 'DNS', 'Routing', 'Security'],
  'JEE': ['Physics', 'Chemistry', 'Mathematics'],
  'NEET': ['Biology', 'Chemistry', 'Physics'],
  'ICSE': ['Mathematics', 'Science', 'Computer Science'],
  'General CS': ['OOP', 'Design Patterns', 'System Design', 'Complexity Theory'],
};

const CODING_LANGS = ['python', 'javascript', 'java', 'cpp', 'c'];

function generateYoutubeUrl(query) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

// --- Setup Screen ---
const SetupScreen = ({ onStart }) => {
  const [mode, setMode] = useState('mcq');
  const [topic, setTopic] = useState('DSA');
  const [subtopic, setSubtopic] = useState('Arrays');
  const [difficulty, setDifficulty] = useState('medium');
  const [numQuestions, setNumQuestions] = useState(5);
  const [codingLang, setCodingLang] = useState('python');

  const currentTopics = MCQ_TOPICS[topic] || [];
  useEffect(() => { if (currentTopics.length > 0) setSubtopic(currentTopics[0]); }, [topic]);

  const canStart = mode && topic;
  return (
    <div>
      <div className="page-header">
        <div className="page-title">🎯 Interview Simulator</div>
        <div className="page-subtitle">Practice MCQ, Coding, Math, Physics and get instant scoring</div>
      </div>
      <div className="page-body" style={{ maxWidth: '700px' }}>
        {/* Mode */}
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="card-header"><span className="card-title">Select Quiz Mode</span></div>
          <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.75rem' }}>
            {QUIZ_MODES.map(m => (
              <button key={m.id} onClick={() => setMode(m.id)}
                style={{ padding: '1rem', border: '1px solid', borderRadius: '12px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s', fontFamily: 'inherit',
                  background: mode === m.id ? 'rgba(99,102,241,0.2)' : 'var(--surface-2)',
                  borderColor: mode === m.id ? 'rgba(99,102,241,0.5)' : 'var(--border)' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>{m.icon}</div>
                <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text)' }}>{m.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>{m.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Topic */}
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="card-header"><span className="card-title">Configure Quiz</span></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {(mode === 'mcq' || mode === 'coding') && (
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '150px' }}>
                  <label className="form-label">Category</label>
                  <select value={topic} onChange={e => setTopic(e.target.value)} className="form-input">
                    {Object.keys(MCQ_TOPICS).map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                {currentTopics.length > 0 && (
                  <div style={{ flex: 1, minWidth: '150px' }}>
                    <label className="form-label">Subtopic</label>
                    <select value={subtopic} onChange={e => setSubtopic(e.target.value)} className="form-input">
                      {currentTopics.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                )}
              </div>
            )}
            {['math','physics','chemistry','biology'].includes(mode) && (
              <div>
                <label className="form-label">Topic</label>
                <input className="form-input" value={topic} onChange={e => setTopic(e.target.value)} placeholder={`Enter ${mode} topic...`} />
              </div>
            )}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '130px' }}>
                <label className="form-label">Difficulty</label>
                <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className="form-input">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div style={{ flex: 1, minWidth: '130px' }}>
                <label className="form-label">Questions</label>
                <select value={numQuestions} onChange={e => setNumQuestions(Number(e.target.value))} className="form-input">
                  {[3,5,10,15,20].map(n => <option key={n} value={n}>{n} questions</option>)}
                </select>
              </div>
              {mode === 'coding' && (
                <div style={{ flex: 1, minWidth: '130px' }}>
                  <label className="form-label">Language</label>
                  <select value={codingLang} onChange={e => setCodingLang(e.target.value)} className="form-input">
                    {CODING_LANGS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        <button className="btn-primary" disabled={!canStart} onClick={() => onStart({ mode, topic: mode === 'mcq' || mode === 'coding' ? `${topic} - ${subtopic}` : topic, difficulty, numQuestions, codingLang })}>
          🚀 Start Quiz
        </button>
      </div>
    </div>
  );
};

// --- Quiz Screen ---
const QuizScreen = ({ config, onFinish }) => {
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [codeByQ, setCodeByQ] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.post('/simulator/generate-quiz', {
          mode: config.mode, topic: config.topic, difficulty: config.difficulty, num_questions: config.numQuestions
        });
        setQuestions(res.data.questions);
        const initialCodes = {};
        res.data.questions.forEach((q, i) => {
          if (q.starter_code) initialCodes[i] = q.starter_code[config.codingLang] || '';
        });
        setCodeByQ(initialCodes);
      } catch { setError('Failed to generate questions. Ensure Ollama is running.'); }
      finally { setLoading(false); }
    })();
  }, []);

  const handleAnswer = (qIdx, answer) => setAnswers(prev => ({ ...prev, [qIdx]: answer }));
  const handleCode = (qIdx, code) => setCodeByQ(prev => ({ ...prev, [qIdx]: code }));

  const handleSubmit = async () => {
    setSubmitting(true);
    const submitAnswers = questions.map((q, i) => ({
      id: q.id || i + 1,
      answer: config.mode === 'coding' ? (codeByQ[i] || '') : (answers[i] || '')
    }));
    try {
      const res = await api.post('/simulator/evaluate-quiz', { quiz_id: 'quiz1', answers: submitAnswers, questions });
      onFinish(res.data, questions, config);
    } catch { setError('Evaluation failed.'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="page-body"><div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}><div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⟳</div>Generating {config.numQuestions} questions with AI...</div></div>;
  if (error) return <div className="page-body"><div className="alert-error">{error}</div></div>;
  if (!questions?.length) return null;

  const q = questions[currentQ];
  const progress = Math.round(((currentQ + 1) / questions.length) * 100);

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="page-title">Question {currentQ + 1} of {questions.length}</div>
            <div className="page-subtitle">{config.topic} · {config.difficulty} · {config.mode.toUpperCase()}</div>
          </div>
          <button className="upload-btn" onClick={handleSubmit} disabled={submitting}>
            {submitting ? '⟳ Evaluating...' : '✓ Submit Quiz'}
          </button>
        </div>
        <div style={{ marginTop: '1rem', height: '4px', background: 'var(--border)', borderRadius: '2px' }}>
          <div style={{ height: '100%', background: 'var(--gradient)', borderRadius: '2px', width: `${progress}%`, transition: 'width 0.3s' }} />
        </div>
      </div>

      <div className="page-body" style={{ display: 'flex', gap: '1.5rem' }}>
        {/* Question nav */}
        <div style={{ width: '200px', flexShrink: 0 }}>
          <div className="card">
            <div style={{ padding: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-dim)', marginBottom: '0.5rem' }}>QUESTIONS</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px' }}>
                {questions.map((_, i) => (
                  <button key={i} onClick={() => setCurrentQ(i)}
                    style={{ padding: '4px', borderRadius: '6px', border: '1px solid', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                      background: i === currentQ ? 'rgba(99,102,241,0.3)' : answers[i] || codeByQ[i] ? 'rgba(16,185,129,0.15)' : 'var(--surface-2)',
                      borderColor: i === currentQ ? 'rgba(99,102,241,0.6)' : answers[i] || codeByQ[i] ? 'rgba(16,185,129,0.3)' : 'var(--border)',
                      color: i === currentQ ? '#a5b4fc' : 'var(--text-muted)' }}>
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Question body */}
        <div style={{ flex: 1 }}>
          <div className="card">
            <div className="card-header">
              <span className="card-title">{q.title || `Question ${currentQ + 1}`}</span>
            </div>
            <div className="card-body">
              <div style={{ lineHeight: 1.8, color: 'var(--text)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>{q.question || q.description}</div>

              {/* MCQ options */}
              {config.mode === 'mcq' && q.options && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {q.options.map((opt, oi) => {
                    const letter = opt[0];
                    const isSelected = answers[currentQ] === letter;
                    return (
                      <button key={oi} onClick={() => handleAnswer(currentQ, letter)}
                        style={{ padding: '0.85rem 1.25rem', border: '1px solid', borderRadius: '10px', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem', transition: 'all 0.15s',
                          background: isSelected ? 'rgba(99,102,241,0.2)' : 'var(--surface-2)',
                          borderColor: isSelected ? 'rgba(99,102,241,0.5)' : 'var(--border)',
                          color: isSelected ? '#a5b4fc' : 'var(--text)' }}>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Coding editor */}
              {config.mode === 'coding' && (
                <div style={{ height: '300px', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <Editor height="300px" language={config.codingLang} value={codeByQ[currentQ] || ''}
                    onChange={val => handleCode(currentQ, val || '')} theme="vs-dark"
                    options={{ fontSize: 13, minimap: { enabled: false }, scrollBeyondLastLine: false }} />
                </div>
              )}

              {/* Open text (math/physics/etc) */}
              {['math','physics','chemistry','biology'].includes(config.mode) && (
                <textarea value={answers[currentQ] || ''} onChange={e => handleAnswer(currentQ, e.target.value)}
                  rows={6} placeholder="Write your solution/answer here..."
                  style={{ width: '100%', background: 'var(--secondary)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text)', fontSize: '0.9rem', padding: '0.75rem', fontFamily: 'inherit', resize: 'vertical', outline: 'none', boxSizing: 'border-box' }} />
              )}

              {q.hint && (
                <div style={{ marginTop: '1rem', padding: '0.6rem 1rem', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '8px', fontSize: '0.85rem', color: '#fbbf24' }}>
                  💡 Hint: {q.hint}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <button onClick={() => setCurrentQ(Math.max(0, currentQ - 1))} disabled={currentQ === 0}
              style={{ padding: '0.6rem 1.25rem', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text)', fontSize: '0.875rem', fontFamily: 'inherit', cursor: 'pointer', disabled: { opacity: 0.4 } }}>
              ← Previous
            </button>
            <button onClick={() => setCurrentQ(Math.min(questions.length - 1, currentQ + 1))} disabled={currentQ === questions.length - 1}
              style={{ padding: '0.6rem 1.25rem', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text)', fontSize: '0.875rem', fontFamily: 'inherit', cursor: 'pointer' }}>
              Next →
            </button>
            <button onClick={handleSubmit} disabled={submitting}
              style={{ marginLeft: 'auto', padding: '0.6rem 1.5rem', background: 'var(--gradient)', border: 'none', borderRadius: '10px', color: 'white', fontSize: '0.875rem', fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' }}>
              {submitting ? '⟳ Evaluating...' : '✓ Submit'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Results Screen ---
const ResultsScreen = ({ results, questions, config, onRetry }) => {
  const { score, total, percentage, grade, results: questionResults } = results;
  const gradeColor = percentage >= 80 ? '#10b981' : percentage >= 60 ? '#f59e0b' : '#ef4444';

  const downloadMarksheet = () => {
    const content = `
OFFLINE AI ASSISTANT — EXAM REPORT
=====================================
Date: ${new Date().toLocaleString()}
Topic: ${config.topic}
Mode: ${config.mode.toUpperCase()}
Difficulty: ${config.difficulty}

RESULT: ${score}/${total} (${percentage}%) — Grade: ${grade}
=====================================

DETAILED BREAKDOWN:
${questionResults.map((r, i) => `
Q${i+1}: ${r.question}
Your Answer: ${r.user_answer || '(No answer)'}
Correct: ${r.correct_answer}
Result: ${r.is_correct ? '✓ CORRECT' : '✗ INCORRECT'}
Explanation: ${r.explanation || 'N/A'}
`).join('\n---\n')}
=====================================
Generated by Offline AI Coding Interview Assistant
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `marksheet_${config.topic.replace(/\s/g,'_')}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="page-title">📊 Quiz Results</div>
            <div className="page-subtitle">{config.topic} · {config.mode.toUpperCase()} · {config.difficulty}</div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button onClick={downloadMarksheet} style={{ padding: '0.6rem 1.25rem', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text)', fontSize: '0.875rem', fontFamily: 'inherit', cursor: 'pointer' }}>
              ↓ Download Marksheet
            </button>
            <button onClick={onRetry} className="upload-btn">🔄 New Quiz</button>
          </div>
        </div>
      </div>

      <div className="page-body">
        {/* Score card */}
        <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '2.5rem' }}>
          <div style={{ fontSize: '5rem', fontWeight: 800, color: gradeColor, lineHeight: 1 }}>{grade}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text)', marginTop: '0.5rem' }}>{score} / {total} Correct</div>
          <div style={{ fontSize: '1rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{percentage}% Score</div>
          <div style={{ marginTop: '1.5rem', height: '8px', background: 'var(--border)', borderRadius: '4px', maxWidth: '300px', margin: '1.5rem auto 0' }}>
            <div style={{ height: '100%', background: `linear-gradient(90deg, ${gradeColor}, ${gradeColor}99)`, borderRadius: '4px', width: `${percentage}%`, transition: 'width 1s ease' }} />
          </div>
        </div>

        {/* Question breakdown */}
        <div className="card">
          <div className="card-header"><span className="card-title">Question Breakdown</span></div>
          {questionResults.map((r, i) => (
            <div key={i} style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, flexShrink: 0,
                  background: r.is_correct ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.15)',
                  color: r.is_correct ? '#34d399' : '#f87171', border: `1px solid ${r.is_correct ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
                  {r.is_correct ? '✓' : '✗'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>{r.question}</div>
                  {!r.is_correct && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.82rem' }}>
                      <span style={{ color: '#f87171' }}>Your answer: {r.user_answer || '(No answer)'}</span>
                      <span style={{ color: '#34d399' }}>Correct: {r.correct_answer}</span>
                    </div>
                  )}
                  {r.explanation && (
                    <div style={{ marginTop: '0.5rem', padding: '0.5rem 0.75rem', background: 'rgba(99,102,241,0.08)', borderRadius: '8px', fontSize: '0.82rem', color: 'var(--text-muted)', borderLeft: '3px solid rgba(99,102,241,0.4)' }}>
                      {r.explanation}
                    </div>
                  )}
                  <div style={{ marginTop: '0.5rem' }}>
                    <a href={generateYoutubeUrl(r.question.split('?')[0])} target="_blank" rel="noopener noreferrer"
                      style={{ fontSize: '0.78rem', color: '#ff4444', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      ▶ Watch on YouTube
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Main Page ---
const InterviewPage = () => {
  const [phase, setPhase] = useState('setup'); // setup | quiz | results
  const [quizConfig, setQuizConfig] = useState(null);
  const [quizResults, setQuizResults] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState(null);

  if (phase === 'setup') return <SetupScreen onStart={(cfg) => { setQuizConfig(cfg); setPhase('quiz'); }} />;
  if (phase === 'quiz') return <QuizScreen config={quizConfig} onFinish={(results, questions) => { setQuizResults(results); setQuizQuestions(questions); setPhase('results'); }} />;
  if (phase === 'results') return <ResultsScreen results={quizResults} questions={quizQuestions} config={quizConfig} onRetry={() => setPhase('setup')} />;
};

export default InterviewPage;
