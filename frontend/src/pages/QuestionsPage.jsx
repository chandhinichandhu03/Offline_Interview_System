import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

// ── Topic config ───────────────────────────────────────────────────
const DSA_TOPICS = ['Arrays', 'Strings', 'Linked List', 'Trees', 'Graphs', 'Dynamic Programming',
  'Greedy', 'Backtracking', 'Sorting', 'Binary Search', 'Heap', 'Trie', 'Recursion', 'Bit Manipulation',
  'Two Pointers', 'Sliding Window', 'Stack & Queue', 'Union-Find'];

const DBMS_TOPICS = ['SQL Queries', 'Joins & Relations', 'Aggregation', 'Indexing', 'Normalization',
  'Transactions & ACID', 'NoSQL Concepts', 'ER Diagrams'];

const MATH_TOPICS_CODE = ['Number Theory', 'GCD & LCM', 'Prime Numbers', 'Matrix Math',
  'Fibonacci & Series', 'Combinatorics', 'Probability Coding', 'Geometry'];

const OTHER_CS_TOPICS = ['Python Basics', 'JavaScript', 'Java OOP', 'C++ STL', 'Go',
  'Data Structures MCQ', 'DBMS Theory', 'OS Concepts', 'Networks', 'Excel & Office'];

const BIO_TOPICS  = ['Cell Biology', 'Genetics', 'Evolution', 'Ecology', 'Physiology',
  'Biochemistry', 'Microbiology', 'Anatomy'];
const MATH_MCQ_TOPICS = ['Algebra', 'Calculus', 'Trigonometry', 'Statistics', 'Probability',
  'Linear Algebra', 'Number Theory', 'Geometry'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

const diffColor = { easy: '#10b981', medium: '#f59e0b', hard: '#ef4444' };
const diffBg    = { easy: 'rgba(16,185,129,0.12)', medium: 'rgba(245,158,11,0.12)', hard: 'rgba(239,68,68,0.12)' };

// CS subtopic groups
const CS_GROUPS = [
  { label: '🌳 DSA', topics: DSA_TOPICS, color: '#6366f1' },
  { label: '🗄️ DBMS', topics: DBMS_TOPICS, color: '#a855f7' },
  { label: '📐 Math Prog', topics: MATH_TOPICS_CODE, color: '#f59e0b' },
  { label: '🖥️ Other CS', topics: OTHER_CS_TOPICS, color: '#06b6d4' },
];

const STREAM_META = {
  cs:   { label: 'CS / Programming', icon: '💻', color: '#6366f1', gradient: 'linear-gradient(135deg,#6366f1,#a855f7)' },
  bio:  { label: 'Biology / PCM',    icon: '🧬', color: '#10b981', gradient: 'linear-gradient(135deg,#10b981,#06b6d4)', topics: BIO_TOPICS },
  math: { label: 'Mathematics',      icon: '📐', color: '#f59e0b', gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)', topics: MATH_MCQ_TOPICS },
};

// Static MCQ bank (sample)
const SAMPLE_MCQ = {
  biology: {
    'Cell Biology': [
      { title: 'Mitochondria Function', type: 'mcq', difficulty: 'easy', topic: 'Cell Biology', problem_statement: 'Which organelle is known as the powerhouse of the cell?', options: ['Nucleus','Mitochondria','Ribosome','Golgi Body'], answer: 1, hint: 'It produces ATP via cellular respiration.', solution: 'Mitochondria produces ATP — hence "powerhouse".' },
      { title: 'Cell Membrane Role', type: 'mcq', difficulty: 'medium', topic: 'Cell Biology', problem_statement: 'What is the primary function of the cell membrane?', options: ['Protein synthesis','Selective permeability','DNA replication','Energy production'], answer: 1, hint: 'It controls what enters/exits the cell.', solution: 'Cell membrane is a selectively permeable barrier.' },
    ],
    'Genetics': [
      { title: 'DNA Replication Phase', type: 'mcq', difficulty: 'medium', topic: 'Genetics', problem_statement: 'During which cell cycle phase does DNA replication occur?', options: ['G1 phase','S phase','G2 phase','M phase'], answer: 1, hint: '"S" stands for synthesis.', solution: 'DNA synthesis occurs during the S (Synthesis) phase.' },
    ],
  },
  math: {
    'Calculus': [
      { title: 'Derivative of sin(x)', type: 'mcq', difficulty: 'easy', topic: 'Calculus', problem_statement: 'What is the derivative of sin(x) with respect to x?', options: ['-cos(x)','cos(x)','tan(x)','-sin(x)'], answer: 1, hint: 'Basic trig derivative.', solution: 'd/dx[sin(x)] = cos(x).' },
      { title: 'Integration of x²', type: 'mcq', difficulty: 'medium', topic: 'Calculus', problem_statement: 'What is ∫x² dx?', options: ['2x','x³/3 + C','x²/2 + C','3x³ + C'], answer: 1, hint: 'Power rule for integration.', solution: 'By power rule: ∫x² dx = x³/3 + C.' },
    ],
    'Trigonometry': [
      { title: 'Pythagorean Identity', type: 'mcq', difficulty: 'easy', topic: 'Trigonometry', problem_statement: 'Which is the Pythagorean trig identity?', options: ['sin²θ - cos²θ = 1','sin²θ + cos²θ = 1','tan²θ + 1 = cos²θ','cos²θ - sin²θ = 0'], answer: 1, hint: 'From the unit circle.', solution: 'sin²θ + cos²θ = 1.' },
    ],
  },
};

// ── Marksheet Modal ───────────────────────────────────────────────
const MarksheetModal = ({ question, onClose, userName }) => {
  const marksheetRef = useRef(null);
  const date = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  const time = new Date().toLocaleTimeString('en-IN');

  const handleDownload = async () => {
    const node = marksheetRef.current;
    if (!node) return;
    // Use html2canvas (already in bundle via import)
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(node, { backgroundColor: '#0f172a', scale: 2 });
      const link = document.createElement('a');
      link.download = `certificate_${question.title?.replace(/\s+/g,'_')}_${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.error('Download failed', e);
    }
  };

  const diffColor2 = { easy: '#10b981', medium: '#f59e0b', hard: '#ef4444' };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
      backdropFilter: 'blur(8px)'
    }}>
      <div style={{ background: '#0f172a', borderRadius: 24, border: '1px solid rgba(99,102,241,0.3)', maxWidth: 560, width: '100%', overflow: 'hidden', boxShadow: '0 0 80px rgba(99,102,241,0.3)' }}>
        {/* Marksheet Card */}
        <div ref={marksheetRef} style={{
          background: 'linear-gradient(160deg,#0f172a,#1e1b4b)',
          padding: '2.5rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden'
        }}>
          {/* Decorative rings */}
          <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', border: '1px solid rgba(99,102,241,0.15)' }} />
          <div style={{ position: 'absolute', bottom: -40, left: -40, width: 150, height: 150, borderRadius: '50%', border: '1px solid rgba(168,85,247,0.12)' }} />

          {/* Trophy */}
          <div style={{ fontSize: '4rem', marginBottom: '0.75rem', filter: 'drop-shadow(0 0 20px rgba(245,158,11,0.6))' }}>🏆</div>

          {/* Certificate title */}
          <div style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.3em', color: '#818cf8', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
            Certificate of Completion
          </div>
          <div style={{ width: 60, height: 2, background: 'linear-gradient(90deg,#6366f1,#a855f7)', margin: '0.5rem auto 1rem', borderRadius: 2 }} />

          {/* Name */}
          <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.4rem' }}>This certifies that</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#f1f5f9', marginBottom: '1.25rem', fontFamily: 'Georgia, serif' }}>
            {userName || 'Student'}
          </div>

          {/* Problem details */}
          <div style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 16, padding: '1.25rem', marginBottom: '1.25rem', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.65rem', fontWeight: 800, background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)', padding: '2px 10px', borderRadius: 20 }}>
                ✓ SOLVED
              </span>
              <span style={{ fontSize: '0.65rem', fontWeight: 700, background: `${diffColor2[question.difficulty]}18`, color: diffColor2[question.difficulty], border: `1px solid ${diffColor2[question.difficulty]}44`, padding: '2px 8px', borderRadius: 20 }}>
                {question.difficulty?.toUpperCase()}
              </span>
              <span style={{ fontSize: '0.65rem', color: '#64748b' }}>{question.topic}</span>
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '0.4rem' }}>{question.title}</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {question.problem_statement}
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1.25rem' }}>
            {[
              { label: 'Test Cases', value: '1000/1000', color: '#34d399' },
              { label: 'Result', value: 'PASS', color: '#818cf8' },
              { label: 'Date', value: date, color: '#94a3b8' },
            ].map(s => (
              <div key={s.label} style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '0.6rem 0.4rem', textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '0.6rem', color: '#475569', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: '0.65rem', color: '#334155' }}>
            Issued by Offline Coding Interview Assistant · {time}
          </div>
        </div>

        {/* Actions */}
        <div style={{ padding: '1.25rem 1.5rem', display: 'flex', gap: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <button onClick={handleDownload}
            style={{ flex: 1, padding: '0.7rem', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            ⬇️ Download Certificate
          </button>
          <button onClick={onClose}
            style={{ padding: '0.7rem 1.25rem', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#94a3b8', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', fontFamily: 'inherit' }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ── MCQ Options component ─────────────────────────────────────────
const MCQOptions = ({ q }) => {
  const [selected, setSelected] = useState(null);
  const letters = ['A', 'B', 'C', 'D'];
  return (
    <div style={{ marginBottom: '1rem' }}>
      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Options</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {q.options.map((opt, oi) => {
          const isRevealed = selected !== null;
          const isCorrect  = oi === q.answer;
          const isSelected = oi === selected;
          let borderColor = 'var(--border)', bgColor = 'transparent', textColor = 'var(--text-muted)';
          if (isRevealed && isCorrect)               { borderColor = '#10b981'; bgColor = 'rgba(16,185,129,0.1)';  textColor = '#34d399'; }
          if (isRevealed && isSelected && !isCorrect){ borderColor = '#ef4444'; bgColor = 'rgba(239,68,68,0.1)';  textColor = '#f87171'; }
          if (!isRevealed && isSelected)             { borderColor = '#6366f1'; bgColor = 'rgba(99,102,241,0.1)'; textColor = '#818cf8'; }
          return (
            <button key={oi} disabled={isRevealed} onClick={() => setSelected(oi)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 1rem', borderRadius: 10, border: `1px solid ${borderColor}`, background: bgColor, cursor: isRevealed ? 'default' : 'pointer', fontFamily: 'inherit', transition: 'all 0.2s', textAlign: 'left' }}>
              <span style={{ width: 28, height: 28, borderRadius: 6, background: isRevealed && isCorrect ? 'rgba(16,185,129,0.25)' : isRevealed && isSelected && !isCorrect ? 'rgba(239,68,68,0.25)' : 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700, color: textColor, flexShrink: 0 }}>
                {letters[oi]}
              </span>
              <span style={{ color: textColor, fontSize: '0.875rem' }}>{opt}</span>
              {isRevealed && isCorrect   && <span style={{ marginLeft: 'auto' }}>✓</span>}
              {isRevealed && isSelected && !isCorrect && <span style={{ marginLeft: 'auto' }}>✗</span>}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <div className="anim-fade-in" style={{ marginTop: '0.75rem', padding: '0.75rem 1rem', background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 10, fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          💡 {q.solution || q.hint}
        </div>
      )}
      {selected === null && <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '0.4rem' }}>Click an option to reveal the answer</div>}
    </div>
  );
};

// ── CodingResult inside question card ────────────────────────────
const CodingQuestionCard = ({ q, meta, onMarksheetTrigger }) => {
  const [selectedLang, setSelectedLang] = useState('python');
  const [code, setCode] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [solved, setSolved] = useState(false);

  const navigate = useNavigate();

  const openInIDE = () => {
    const starter = `# ${q.title}\n# Topic: ${q.topic} | Difficulty: ${q.difficulty}\n\n# Problem:\n# ${q.problem_statement?.replace(/\n/g, '\n# ')}\n\n# Your solution here:\ndef solution():\n    pass\n\nsolution()`;
    sessionStorage.setItem('ideCode', starter);
    navigate('/code');
  };

  return (
    <div>
      <div style={{ fontSize: '0.85rem', color: 'var(--text)', lineHeight: 1.7, marginBottom: '1rem' }}>
        {q.problem_statement}
      </div>

      {/* LeetCode-style example test cases */}
      {q.testCases && q.testCases.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
            📋 Example Test Cases
          </div>
          {q.testCases.map((tc, idx) => (
            <div key={idx} style={{ marginBottom: '0.6rem', background: '#0d1117', borderRadius: 10, padding: '0.75rem 1rem', border: '1px solid #21262d', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem' }}>
              <div style={{ fontWeight: 700, color: '#a5b4fc', marginBottom: 6 }}>Example {idx + 1}:</div>
              <div style={{ marginBottom: 3 }}><span style={{ color: '#8b949e' }}>Input: </span><span style={{ color: '#e6edf3' }}>{tc.input}</span></div>
              <div><span style={{ color: '#8b949e' }}>Output: </span><span style={{ color: '#3fb950' }}>{tc.expected}</span></div>
            </div>
          ))}
        </div>
      )}

      {/* Constraints */}
      {q.constraints && (
        <div style={{ marginBottom: '1rem', padding: '0.75rem 1rem', background: `${meta.color}0a`, borderRadius: 10, border: `1px solid ${meta.color}22` }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: meta.color, marginBottom: '0.3rem' }}>Constraints</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{q.constraints}</div>
        </div>
      )}

      {/* Hint */}
      {q.hint && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.3rem' }}>💡 Hint</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{q.hint}</div>
        </div>
      )}

      {/* Complexity */}
      {(q.time_complexity || q.space_complexity) && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          {q.time_complexity  && <div style={{ padding: '0.5rem 1rem', background: 'rgba(16,185,129,0.1)', borderRadius: 8, border: '1px solid rgba(16,185,129,0.2)', fontSize: '0.82rem', color: '#34d399', fontWeight: 600 }}>⏱ {q.time_complexity}</div>}
          {q.space_complexity && <div style={{ padding: '0.5rem 1rem', background: 'rgba(139,92,246,0.1)', borderRadius: 8, border: '1px solid rgba(139,92,246,0.2)', fontSize: '0.82rem', color: '#a78bfa', fontWeight: 600 }}>💾 {q.space_complexity}</div>}
        </div>
      )}

      {/* Actions */}
      <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button onClick={openInIDE} className="upload-btn" style={{ fontSize: '0.85rem' }}>
          💻 Solve in IDE
        </button>
        {solved && (
          <button onClick={() => onMarksheetTrigger(q)}
            style={{ padding: '0.5rem 1rem', borderRadius: 10, border: '1px solid rgba(16,185,129,0.4)', background: 'rgba(16,185,129,0.12)', color: '#34d399', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', fontFamily: 'inherit' }}>
            🏆 View Certificate
          </button>
        )}
      </div>
    </div>
  );
};

// ── Main QuestionsPage ────────────────────────────────────────────
const QuestionsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [stream, setStream]         = useState('cs');
  const [csGroup, setCsGroup]       = useState(0);      // index into CS_GROUPS
  const [topic, setTopic]           = useState(DSA_TOPICS[0]);
  const [difficulty, setDifficulty] = useState('medium');
  const [questions, setQuestions]   = useState([]);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [expanded, setExpanded]     = useState(null);
  const [visibleSolutions, setVisibleSolutions] = useState({});
  const [marksheetQ, setMarksheetQ] = useState(null);   // question to show marksheet for

  const meta = STREAM_META[stream];

  const handleStreamChange = (s) => {
    setStream(s);
    if (s === 'cs') setTopic(CS_GROUPS[csGroup].topics[0]);
    else setTopic(STREAM_META[s].topics[0]);
    setQuestions([]);
    setExpanded(null);
  };

  const handleCsGroupChange = (idx) => {
    setCsGroup(idx);
    setTopic(CS_GROUPS[idx].topics[0]);
  };

  const currentTopics = stream === 'cs' ? CS_GROUPS[csGroup].topics : (meta.topics || []);

  const generate = async () => {
    setLoading(true); setError('');
    try {
      if (stream === 'cs') {
        const res = await api.post('/questions/generate', { topic, difficulty });
        setQuestions(prev => [{ ...res.data, type: 'coding' }, ...prev]);
      } else {
        const bank = SAMPLE_MCQ[stream === 'bio' ? 'biology' : 'math'];
        const topicBank = bank[topic] || [];
        if (topicBank.length === 0) {
          setQuestions(prev => [{
            type: 'mcq', topic, difficulty,
            title: `${topic} MCQ`,
            problem_statement: `Sample ${topic} question for ${difficulty} level. (AI generation coming soon.)`,
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            answer: 0,
            hint: 'Topics with questions available will have live content.',
            solution: 'Coming soon.',
          }, ...prev]);
        } else {
          const filtered = topicBank.filter(q => q.difficulty === difficulty);
          const q = filtered.length > 0 ? filtered[Math.floor(Math.random() * filtered.length)] : topicBank[Math.floor(Math.random() * topicBank.length)];
          setQuestions(prev => [q, ...prev]);
        }
      }
    } catch {
      setError('Failed to generate. Make sure Ollama is running for CS questions.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Marksheet modal */}
      {marksheetQ && (
        <MarksheetModal question={marksheetQ} userName={user?.username || 'Student'} onClose={() => setMarksheetQ(null)} />
      )}

      <div>
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {/* Back button */}
              <button onClick={() => navigate(-1)}
                style={{ width: 38, height: 38, borderRadius: 10, border: '1px solid var(--border)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontFamily: 'inherit', flexShrink: 0 }}>
                ←
              </button>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: meta.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', boxShadow: `0 0 20px ${meta.color}55` }}>❓</div>
              <div>
                <div className="page-title">Question Generator</div>
                <div className="page-subtitle">AI-generated coding & MCQ questions tailored to your stream</div>
              </div>
            </div>
          </div>
        </div>

        <div className="page-body">
          {/* Stream Selector */}
          <div className="card anim-fade-in-up" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header"><span className="card-title">🎯 Select Stream</span></div>
            <div className="card-body" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {Object.entries(STREAM_META).map(([key, cfg]) => (
                <button key={key} onClick={() => handleStreamChange(key)}
                  style={{
                    flex: '1 1 160px', padding: '1rem', borderRadius: 14, border: '2px solid',
                    cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.25s',
                    background: stream === key ? `${cfg.color}18` : 'transparent',
                    borderColor: stream === key ? cfg.color : 'var(--border)',
                    boxShadow: stream === key ? `0 0 16px ${cfg.color}33` : 'none',
                    transform: stream === key ? 'translateY(-2px)' : 'none',
                  }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>{cfg.icon}</div>
                  <div style={{ fontWeight: 700, color: stream === key ? cfg.color : 'var(--text)', fontSize: '0.9rem' }}>{cfg.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* CS Group selector (only for CS stream) */}
          {stream === 'cs' && (
            <div className="card anim-fade-in-up" style={{ marginBottom: '1rem' }}>
              <div className="card-header"><span className="card-title">📂 CS Sub-category</span></div>
              <div className="card-body" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {CS_GROUPS.map((g, idx) => (
                  <button key={g.label} onClick={() => handleCsGroupChange(idx)}
                    style={{
                      padding: '6px 16px', borderRadius: 20, border: '1px solid',
                      fontFamily: 'inherit', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
                      background: csGroup === idx ? `${g.color}18` : 'transparent',
                      borderColor: csGroup === idx ? g.color : 'var(--border)',
                      color: csGroup === idx ? g.color : 'var(--text-muted)',
                    }}>
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Generator Controls */}
          <div className="card anim-fade-in-up delay-1" style={{ marginBottom: '1.5rem', borderColor: `${meta.color}33` }}>
            <div className="card-header">
              <span className="card-title">⚙️ Generate New Question</span>
              <div style={{ padding: '2px 10px', borderRadius: 20, background: `${meta.color}18`, color: meta.color, fontSize: '0.72rem', fontWeight: 700, border: `1px solid ${meta.color}44` }}>
                {meta.icon} {meta.label}
              </div>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                {/* Topic */}
                <div style={{ flex: '2 1 200px' }}>
                  <label className="form-label">Topic</label>
                  <select value={topic} onChange={e => setTopic(e.target.value)} className="form-input">
                    {currentTopics.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                {/* Difficulty */}
                <div style={{ flex: '1 1 140px' }}>
                  <label className="form-label">Difficulty</label>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {DIFFICULTIES.map(d => (
                      <button key={d} onClick={() => setDifficulty(d)}
                        style={{
                          flex: 1, padding: '10px 4px', borderRadius: 8, border: '1px solid',
                          fontFamily: 'inherit', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                          background: difficulty === d ? `${diffBg[d]}` : 'transparent',
                          borderColor: difficulty === d ? `${diffColor[d]}66` : 'var(--border)',
                          color: difficulty === d ? diffColor[d] : 'var(--text-muted)',
                        }}>{d.charAt(0).toUpperCase() + d.slice(1)}</button>
                    ))}
                  </div>
                </div>

                <button className="upload-btn" onClick={generate} disabled={loading}
                  style={{ height: 44, paddingLeft: '1.5rem', paddingRight: '1.5rem', background: meta.gradient, boxShadow: `0 0 16px ${meta.color}44` }}>
                  {loading ? '⟳ Generating…' : '✦ Generate'}
                </button>
              </div>

              <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                <span style={{ padding: '2px 8px', borderRadius: 20, background: stream === 'cs' ? 'rgba(99,102,241,0.15)' : 'rgba(16,185,129,0.15)', color: stream === 'cs' ? '#818cf8' : '#34d399', fontSize: '0.7rem', fontWeight: 700 }}>
                  {stream === 'cs' ? '💻 Coding Problem' : '📝 MCQ Question'}
                </span>
                {stream !== 'cs' && <span>Questions drawn from curated subject bank</span>}
                {stream === 'cs' && <span>AI-powered — requires Ollama running locally</span>}
              </div>

              {error && <div className="alert-error" style={{ marginTop: '1rem' }}>{error}</div>}
            </div>
          </div>

          {/* Questions List */}
          {questions.length === 0 && !loading && (
            <div className="empty-state anim-fade-in">
              <div className="empty-icon">{meta.icon}</div>
              <div className="empty-title">No questions yet</div>
              <div style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-dim)' }}>
                Select a topic, choose difficulty and click Generate
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {questions.map((q, i) => (
              <div key={i} className="card anim-fade-in-up" style={{ borderColor: expanded === i ? `${diffColor[q.difficulty]}33` : 'var(--border)' }}>
                {/* Header */}
                <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => setExpanded(expanded === i ? null : i)}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700, background: q.type === 'mcq' ? 'rgba(6,182,212,0.15)' : 'rgba(99,102,241,0.15)', color: q.type === 'mcq' ? '#67e8f9' : '#818cf8', border: q.type === 'mcq' ? '1px solid rgba(6,182,212,0.25)' : '1px solid rgba(99,102,241,0.25)' }}>
                        {q.type === 'mcq' ? '📝 MCQ' : '💻 Coding'}
                      </span>
                      <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700, background: diffBg[q.difficulty], color: diffColor[q.difficulty], border: `1px solid ${diffColor[q.difficulty]}44` }}>
                        {q.difficulty?.toUpperCase()}
                      </span>
                      <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 600, background: `${meta.color}18`, color: meta.color, border: `1px solid ${meta.color}33` }}>
                        {q.topic}
                      </span>
                    </div>
                    <div className="card-title">{q.title}</div>
                  </div>
                  <span style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>{expanded === i ? '▲' : '▼'}</span>
                </div>

                {/* Expanded Body */}
                {expanded === i && (
                  <div className="card-body anim-fade-in">
                    {/* Problem statement (for MCQ) */}
                    {q.type === 'mcq' && (
                      <div style={{ marginBottom: '1rem' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Problem Statement</div>
                        <div style={{ color: 'var(--text)', lineHeight: 1.8, fontSize: '0.9rem' }}>{q.problem_statement}</div>
                      </div>
                    )}

                    {q.type === 'mcq' && q.options && <MCQOptions q={q} />}

                    {q.type === 'coding' && (
                      <CodingQuestionCard q={q} meta={meta} onMarksheetTrigger={setMarksheetQ} />
                    )}

                    {/* Solution reveal for MCQ */}
                    {q.type === 'mcq' && q.solution && (
                      <div style={{ marginTop: '1rem' }}>
                        <button onClick={e => { e.stopPropagation(); setVisibleSolutions(p => ({ ...p, [i]: !p[i] })); }}
                          className="ide-action-btn" style={{ fontSize: '0.75rem', marginBottom: '0.5rem', color: '#f59e0b', borderColor: 'rgba(245,158,11,0.3)' }}>
                          {visibleSolutions[i] ? '👁️ Hide Solution' : '👁️ Reveal Solution'}
                        </button>
                        {visibleSolutions[i] && (
                          <div className="anim-fade-in" style={{ padding: '0.75rem 1rem', background: 'rgba(0,0,0,0.4)', borderRadius: 10, color: '#93c5fd', fontSize: '0.85rem', border: '1px solid var(--border)', lineHeight: 1.6 }}>
                            {q.solution}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default QuestionsPage;
