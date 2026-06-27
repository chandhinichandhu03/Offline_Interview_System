import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const AVATARS = ['🧠', '💻', '🧬', '📐', '⚛️', '🚀', '🦊', '🐼', '🐯', '🦁', '🐨', '🦖', '🎯', '🔬', '📊', '🏆', '⚡', '🌟'];

const LANGS = ['Python', 'JavaScript', 'Java', 'C++', 'C', 'Go', 'Rust', 'TypeScript', 'Kotlin', 'Swift', 'Ruby'];

const INTERESTS = ['DSA', 'System Design', 'Machine Learning', 'Web Dev', 'Mobile Dev', 'Competitive Programming', 'DBMS', 'Networking', 'OS', 'Cloud', 'DevOps', 'Data Science'];

const StatBox = ({ icon, label, value, color }) => (
  <div style={{ padding: '0.85rem', background: `${color}0c`, border: `1px solid ${color}22`, borderRadius: 14, textAlign: 'center' }}>
    <div style={{ fontSize: '1.15rem', marginBottom: 3 }}>{icon}</div>
    <div style={{ fontSize: '1.35rem', fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: '0.62rem', color: '#475569', marginTop: 2, lineHeight: 1.2, fontWeight: 500 }}>{label}</div>
  </div>
);

const Field = ({ label, children, span = 1 }) => (
  <div style={{ gridColumn: `span ${span}` }}>
    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
    {children}
  </div>
);

const Inp = ({ value, onChange, type = 'text', placeholder, ...rest }) => (
  <input type={type} value={value} onChange={onChange} placeholder={placeholder}
    style={{ width: '100%', padding: '0.65rem 0.9rem', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(71,85,105,0.5)', borderRadius: 10, color: '#e2e8f0', fontSize: '0.875rem', fontFamily: 'inherit', outline: 'none', transition: 'border-color 0.2s, box-shadow 0.2s' }}
    onFocus={e => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)'; }}
    onBlur={e => { e.target.style.borderColor = 'rgba(71,85,105,0.5)'; e.target.style.boxShadow = 'none'; }}
    {...rest} />
);

const Sel = ({ value, onChange, options }) => (
  <select value={value} onChange={onChange}
    style={{ width: '100%', padding: '0.65rem 0.9rem', background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(71,85,105,0.5)', borderRadius: 10, color: '#e2e8f0', fontSize: '0.875rem', fontFamily: 'inherit', outline: 'none', cursor: 'pointer' }}>
    {options.map(o => Array.isArray(o)
      ? <option key={o[0]} value={o[0]}>{o[1]}</option>
      : <option key={o} value={o}>{o}</option>
    )}
  </select>
);

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const defaultData = {
    fullName: '', username: user || '', email: '', phone: '', dob: '',
    bio: '', institution: '', department: '', year: '', grade: '', rollNo: '',
    stream: 'cs', preferredLang: 'Python', github: '', linkedin: '',
    avatar: '🧠', interests: [],
    testsCompleted: 7, solvedChallenges: 24, accuracy: 74,
    rating: 1340, rank: 42, streak: 1,
  };

  const [data, setData] = useState(() => {
    try {
      const s = localStorage.getItem(`profile_${user}`);
      return s ? { ...defaultData, ...JSON.parse(s) } : defaultData;
    } catch { return defaultData; }
  });

  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState('personal');

  const set = (key, val) => setData(p => ({ ...p, [key]: val }));

  const toggleInterest = (i) => {
    const list = data.interests || [];
    set('interests', list.includes(i) ? list.filter(x => x !== i) : [...list, i]);
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem(`profile_${user}`, JSON.stringify(data));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const TABS = [
    { id: 'personal',  label: '👤 Personal' },
    { id: 'academic',  label: '🎓 Academic' },
    { id: 'code',      label: '💻 Coding Prefs' },
    { id: 'social',    label: '🔗 Social Links' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#0f172a 0%,#0c1220 60%,#0f172a 100%)', paddingBottom: '3rem' }}>

      {/* Header */}
      <div style={{ position: 'relative', overflow: 'hidden', padding: '2rem 2.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ position: 'absolute', top: -80, right: -80, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle,rgba(99,102,241,0.18),transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle,rgba(168,85,247,0.12),transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg,#6366f1,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', boxShadow: '0 0 24px rgba(99,102,241,0.45)' }}>👤</div>
          <div>
            <h1 style={{ fontSize: '1.7rem', fontWeight: 900, margin: 0, background: 'linear-gradient(135deg,#f1f5f9,#818cf8 55%,#c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              My Profile
            </h1>
            <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: 3 }}>Manage your personal info, academic details & preferences</div>
          </div>
          <button onClick={() => navigate('/')} style={{ marginLeft: 'auto', padding: '0.55rem 1rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#64748b', fontSize: '0.82rem', fontFamily: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
            ← Dashboard
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 2.5rem', display: 'grid', gridTemplateColumns: '280px 1fr', gap: '2rem', alignItems: 'start' }}>

        {/* ── LEFT PANEL ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'sticky', top: '1.5rem' }}>

          {/* Avatar Card */}
          <div style={{ background: 'rgba(30,41,59,0.7)', backdropFilter: 'blur(14px)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 20, padding: '2rem 1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg,rgba(99,102,241,0.15),rgba(168,85,247,0.15))', border: '3px solid #6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem', boxShadow: '0 0 28px rgba(99,102,241,0.35)', transition: 'transform 0.3s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08) rotate(5deg)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
              {data.avatar}
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#e2e8f0' }}>{data.fullName || user || 'Your Name'}</div>
              <div style={{ fontSize: '0.72rem', color: '#818cf8', fontWeight: 700, marginTop: 2 }}>@{user || 'username'}</div>
              {data.institution && <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: 4 }}>🎓 {data.institution}</div>}
              {data.stream && <div style={{ marginTop: 6, display: 'inline-flex', padding: '3px 10px', borderRadius: 20, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', fontSize: '0.7rem', fontWeight: 700, color: '#818cf8' }}>{data.stream === 'cs' ? '💻 CS / Programming' : data.stream === 'math' ? '📐 Mathematics' : '🧬 Biology / PCM'}</div>}
            </div>

            {data.bio && <p style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.6, margin: 0, fontStyle: 'italic' }}>"{data.bio}"</p>}

            <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', width: '100%' }} />

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem', width: '100%' }}>
              <StatBox icon="✅" label="Tests" value={data.testsCompleted} color="#10b981" />
              <StatBox icon="💻" label="Solved" value={data.solvedChallenges} color="#6366f1" />
              <StatBox icon="🎯" label="Accuracy" value={`${data.accuracy}%`} color="#f59e0b" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem', width: '100%' }}>
              <StatBox icon="⭐" label="Rating" value={data.rating} color="#818cf8" />
              <StatBox icon="🏅" label="Rank" value={`#${data.rank}`} color="#10b981" />
              <StatBox icon="🔥" label="Streak" value={`${data.streak}d`} color="#f59e0b" />
            </div>

            {data.github && (
              <a href={`https://github.com/${data.github}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: '#64748b', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5 }}>
                🐙 github.com/{data.github}
              </a>
            )}
          </div>

          {/* Interest Tags */}
          {data.interests?.length > 0 && (
            <div style={{ background: 'rgba(30,41,59,0.6)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '1.25rem' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Interests</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {data.interests.map(i => (
                  <span key={i} style={{ padding: '3px 10px', borderRadius: 20, background: 'rgba(99,102,241,0.14)', border: '1px solid rgba(99,102,241,0.28)', fontSize: '0.7rem', fontWeight: 600, color: '#818cf8' }}>{i}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT PANEL ── */}
        <form onSubmit={handleSave}>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.5rem', background: 'rgba(15,23,42,0.5)', borderRadius: 14, padding: '0.35rem', border: '1px solid rgba(255,255,255,0.07)' }}>
            {TABS.map(t => (
              <button key={t.id} type="button" onClick={() => setTab(t.id)}
                style={{ flex: 1, padding: '0.55rem', borderRadius: 10, border: 'none', fontSize: '0.8rem', fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', transition: 'all 0.2s', background: tab === t.id ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'transparent', color: tab === t.id ? 'white' : '#475569', boxShadow: tab === t.id ? '0 0 14px rgba(99,102,241,0.4)' : 'none' }}>
                {t.label}
              </button>
            ))}
          </div>

          <div style={{ background: 'rgba(30,41,59,0.65)', backdropFilter: 'blur(14px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '2rem' }}>

            {/* ── PERSONAL TAB ── */}
            {tab === 'personal' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <Field label="Full Name" span={1}>
                  <Inp value={data.fullName} onChange={e => set('fullName', e.target.value)} placeholder="e.g. Chandhini R." />
                </Field>
                <Field label="Username" span={1}>
                  <Inp value={data.username || user} onChange={e => set('username', e.target.value)} placeholder="@username" />
                </Field>
                <Field label="Email Address" span={1}>
                  <Inp type="email" value={data.email} onChange={e => set('email', e.target.value)} placeholder="you@email.com" />
                </Field>
                <Field label="Phone Number" span={1}>
                  <Inp type="tel" value={data.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 XXXXX XXXXX" />
                </Field>
                <Field label="Date of Birth" span={1}>
                  <Inp type="date" value={data.dob} onChange={e => set('dob', e.target.value)} />
                </Field>
                <Field label="City / Location" span={1}>
                  <Inp value={data.city || ''} onChange={e => set('city', e.target.value)} placeholder="e.g. Chennai, India" />
                </Field>
                <Field label="Short Bio" span={2}>
                  <textarea value={data.bio} onChange={e => set('bio', e.target.value)} placeholder="A short intro about yourself..."
                    rows={3} style={{ width: '100%', padding: '0.65rem 0.9rem', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(71,85,105,0.5)', borderRadius: 10, color: '#e2e8f0', fontSize: '0.875rem', fontFamily: 'inherit', outline: 'none', resize: 'vertical', transition: 'border-color 0.2s' }}
                    onFocus={e => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = 'rgba(71,85,105,0.5)'; e.target.style.boxShadow = 'none'; }} />
                </Field>

                {/* Avatar Picker */}
                <Field label="Avatar / Icon" span={2}>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: 4 }}>
                    {AVATARS.map(emoji => (
                      <button key={emoji} type="button" onClick={() => set('avatar', emoji)}
                        style={{ width: 44, height: 44, borderRadius: 12, border: '2px solid', fontSize: '1.4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)', background: data.avatar === emoji ? 'rgba(99,102,241,0.22)' : 'rgba(255,255,255,0.02)', borderColor: data.avatar === emoji ? '#6366f1' : 'rgba(255,255,255,0.08)', transform: data.avatar === emoji ? 'scale(1.15) translateY(-2px)' : 'none', boxShadow: data.avatar === emoji ? '0 0 14px rgba(99,102,241,0.4)' : 'none' }}>
                        {emoji}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
            )}

            {/* ── ACADEMIC TAB ── */}
            {tab === 'academic' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <Field label="Institution / College" span={2}>
                  <Inp value={data.institution} onChange={e => set('institution', e.target.value)} placeholder="e.g. Sathyabama University" />
                </Field>
                <Field label="Department / Branch" span={1}>
                  <Inp value={data.department} onChange={e => set('department', e.target.value)} placeholder="e.g. Computer Science" />
                </Field>
                <Field label="Roll Number / ID" span={1}>
                  <Inp value={data.rollNo} onChange={e => set('rollNo', e.target.value)} placeholder="e.g. 41014101" />
                </Field>
                <Field label="Year of Study" span={1}>
                  <Sel value={data.year} onChange={e => set('year', e.target.value)} options={[['', '— Select —'], ['1st Year', '1st Year'], ['2nd Year', '2nd Year'], ['3rd Year', '3rd Year'], ['4th Year', '4th Year'], ['Postgraduate', 'Postgraduate'], ['Alumni', 'Alumni']]} />
                </Field>
                <Field label="CGPA / Grade" span={1}>
                  <Inp value={data.grade} onChange={e => set('grade', e.target.value)} placeholder="e.g. 8.7 / 10" />
                </Field>
                <Field label="Primary Stream" span={1}>
                  <Sel value={data.stream} onChange={e => set('stream', e.target.value)} options={[['cs', '💻 CS / Programming'], ['math', '📐 Mathematics'], ['bio', '🧬 Biology / PCM']]} />
                </Field>
                <Field label="Target Role / Goal" span={1}>
                  <Inp value={data.targetRole || ''} onChange={e => set('targetRole', e.target.value)} placeholder="e.g. SDE at FAANG" />
                </Field>
                <Field label="Exam Preparing For" span={2}>
                  <Inp value={data.examTarget || ''} onChange={e => set('examTarget', e.target.value)} placeholder="e.g. GATE, NEET, JEE, Campus Placements..." />
                </Field>
                <Field label="Interests (click to select)" span={2}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: 4 }}>
                    {INTERESTS.map(i => {
                      const sel = (data.interests || []).includes(i);
                      return (
                        <button key={i} type="button" onClick={() => toggleInterest(i)}
                          style={{ padding: '5px 14px', borderRadius: 30, border: '1px solid', fontSize: '0.78rem', fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', transition: 'all 0.2s', background: sel ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.02)', borderColor: sel ? '#6366f1' : 'rgba(71,85,105,0.4)', color: sel ? '#818cf8' : '#475569', boxShadow: sel ? '0 0 10px rgba(99,102,241,0.3)' : 'none' }}>
                          {i}
                        </button>
                      );
                    })}
                  </div>
                </Field>
              </div>
            )}

            {/* ── CODING PREFS TAB ── */}
            {tab === 'code' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <Field label="Preferred Language" span={1}>
                  <Sel value={data.preferredLang} onChange={e => set('preferredLang', e.target.value)} options={LANGS} />
                </Field>
                <Field label="Difficulty Level" span={1}>
                  <Sel value={data.difficulty || 'medium'} onChange={e => set('difficulty', e.target.value)} options={[['easy','🟢 Easy'],['medium','🟡 Medium'],['hard','🔴 Hard']]} />
                </Field>
                <Field label="Coding Goal" span={2}>
                  <Inp value={data.codingGoal || ''} onChange={e => set('codingGoal', e.target.value)} placeholder="e.g. Solve 100 LeetCode problems before campus placements" />
                </Field>
                <Field label="GitHub Username" span={1}>
                  <Inp value={data.github} onChange={e => set('github', e.target.value)} placeholder="github-username" />
                </Field>
                <Field label="LeetCode Username" span={1}>
                  <Inp value={data.leetcode || ''} onChange={e => set('leetcode', e.target.value)} placeholder="leetcode-username" />
                </Field>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Performance Stats (edit if needed)</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                    {[
                      { key: 'testsCompleted', label: 'Tests Completed', color: '#10b981' },
                      { key: 'solvedChallenges', label: 'Problems Solved', color: '#6366f1' },
                      { key: 'accuracy', label: 'Accuracy %', color: '#f59e0b' },
                    ].map(s => (
                      <div key={s.key}>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: '#475569', marginBottom: '0.35rem', fontWeight: 600 }}>{s.label}</label>
                        <input type="number" value={data[s.key]} onChange={e => set(s.key, Number(e.target.value))}
                          style={{ width: '100%', padding: '0.6rem 0.9rem', background: 'rgba(15,23,42,0.6)', border: `1px solid ${s.color}30`, borderRadius: 10, color: s.color, fontSize: '1rem', fontWeight: 800, fontFamily: 'inherit', outline: 'none', textAlign: 'center' }} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── SOCIAL TAB ── */}
            {tab === 'social' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.25rem' }}>
                {[
                  { key: 'github',    icon: '🐙', label: 'GitHub Username',    placeholder: 'your-github' },
                  { key: 'linkedin',  icon: '💼', label: 'LinkedIn URL',       placeholder: 'linkedin.com/in/you' },
                  { key: 'twitter',   icon: '🐦', label: 'X / Twitter Handle', placeholder: '@handle' },
                  { key: 'portfolio', icon: '🌐', label: 'Portfolio Website',  placeholder: 'https://yoursite.com' },
                  { key: 'leetcode',  icon: '⚔️', label: 'LeetCode Username',  placeholder: 'leetcode-username' },
                  { key: 'codechef',  icon: '👨‍🍳', label: 'CodeChef Username', placeholder: 'codechef-username' },
                ].map(f => (
                  <Field key={f.key} label={`${f.icon} ${f.label}`} span={1}>
                    <Inp value={data[f.key] || ''} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} />
                  </Field>
                ))}
              </div>
            )}

            {/* Save row */}
            <div style={{ marginTop: '1.75rem', display: 'flex', gap: '0.75rem', alignItems: 'center', justifyContent: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.5rem' }}>
              {saved && (
                <div className="anim-fade-in" style={{ flex: 1, padding: '0.55rem 1rem', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 10, color: '#34d399', fontSize: '0.83rem', fontWeight: 600 }}>
                  ✓ Profile saved successfully!
                </div>
              )}
              <button type="button" onClick={() => navigate('/')} style={{ padding: '0.65rem 1.25rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#64748b', fontSize: '0.85rem', fontFamily: 'inherit', cursor: 'pointer', fontWeight: 600 }}>
                Cancel
              </button>
              <button type="submit" style={{ padding: '0.65rem 2rem', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', borderRadius: 12, color: 'white', fontSize: '0.9rem', fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer', boxShadow: '0 0 20px rgba(99,102,241,0.45)', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 0 30px rgba(99,102,241,0.6)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 0 20px rgba(99,102,241,0.45)'; }}>
                💾 Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
