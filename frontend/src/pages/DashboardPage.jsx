import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

/* ─── tiny sub-components ─────────────────────────────────── */

const GlowOrb = ({ x, y, color, size = 240 }) => (
  <div style={{
    position: 'absolute', borderRadius: '50%', pointerEvents: 'none',
    width: size, height: size, left: x, top: y,
    background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
    filter: 'blur(2px)', opacity: 0.55,
  }} />
);

const LiveClock = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(id); }, []);
  const pad = n => String(n).padStart(2, '0');
  return (
    <div style={{ fontFamily: "'JetBrains Mono','Fira Code',monospace", fontSize: '0.78rem', color: '#475569', letterSpacing: '0.06em' }}>
      {pad(time.getHours())}:{pad(time.getMinutes())}:{pad(time.getSeconds())}
    </div>
  );
};

const AnimatedCounter = ({ target, suffix = '', color = '#818cf8' }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(false);
  useEffect(() => {
    if (ref.current || !target) return;
    ref.current = true;
    const duration = 900, steps = 40, step = target / steps;
    let cur = 0;
    const id = setInterval(() => {
      cur = Math.min(cur + step, target);
      setCount(Math.round(cur));
      if (cur >= target) clearInterval(id);
    }, duration / steps);
    return () => clearInterval(id);
  }, [target]);
  return (
    <span style={{ background: `linear-gradient(135deg, #e2e8f0, ${color})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
      {count}{suffix}
    </span>
  );
};

const StatCard = ({ icon, label, value, color, sub, delay = 0 }) => (
  <div className="anim-fade-in-up" style={{ animationDelay: `${delay}s`, background: 'rgba(30,41,59,0.7)', backdropFilter: 'blur(12px)', border: `1px solid ${color}25`, borderRadius: 18, padding: '1.35rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', position: 'relative', overflow: 'hidden', transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)', cursor: 'default' }}
    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'; e.currentTarget.style.boxShadow = `0 20px 50px ${color}25, 0 0 0 1px ${color}33`; }}
    onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
    <div style={{ position: 'absolute', top: -24, right: -24, width: 96, height: 96, borderRadius: '50%', background: color, opacity: 0.07, filter: 'blur(18px)', pointerEvents: 'none' }} />
    <div style={{ width: 50, height: 50, borderRadius: 14, background: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.35rem', flexShrink: 0, boxShadow: `0 0 18px ${color}30` }}>
      {icon}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: '1.7rem', fontWeight: 800, lineHeight: 1 }}>
        {typeof value === 'number' ? <AnimatedCounter target={value} color={color} /> : <span style={{ background: `linear-gradient(135deg,#e2e8f0,${color})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{value}</span>}
      </div>
      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2, fontWeight: 500 }}>{label}</div>
      {sub && <div style={{ fontSize: '0.7rem', color: color, fontWeight: 600, marginTop: 3 }}>{sub}</div>}
    </div>
  </div>
);

const FeatureCard = ({ icon, title, desc, path, color, gradient, badge }) => (
  <Link to={path} style={{ textDecoration: 'none' }}>
    <div style={{ padding: '1.35rem', borderRadius: 18, border: `1px solid ${color}22`, background: `linear-gradient(140deg, ${color}0c 0%, transparent 70%)`, transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)', cursor: 'pointer', position: 'relative', overflow: 'hidden', height: '100%' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px) scale(1.015)'; e.currentTarget.style.boxShadow = `0 20px 50px ${color}28`; e.currentTarget.style.borderColor = `${color}55`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = `${color}22`; }}>
      {badge && <div style={{ position: 'absolute', top: 10, right: 10, padding: '2px 9px', borderRadius: 20, background: `${color}28`, color, border: `1px solid ${color}44`, fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.06em' }}>{badge}</div>}
      <div style={{ width: 46, height: 46, borderRadius: 13, background: gradient || `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', marginBottom: '0.9rem', boxShadow: `0 0 16px ${color}35`, border: `1px solid ${color}30` }}>
        {icon}
      </div>
      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e2e8f0', marginBottom: '0.35rem' }}>{title}</div>
      <div style={{ fontSize: '0.77rem', color: '#64748b', lineHeight: 1.6 }}>{desc}</div>
    </div>
  </Link>
);

const StreamBanner = ({ stream, icon, color, desc, count, path }) => (
  <Link to={path} style={{ textDecoration: 'none' }}>
    <div style={{ padding: '1.35rem', borderRadius: 18, border: `1px solid ${color}30`, background: `linear-gradient(135deg, ${color}0d 0%, transparent 80%)`, transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)', cursor: 'pointer', height: '100%' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 16px 40px ${color}22`; e.currentTarget.style.borderColor = `${color}55`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = `${color}30`; }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.55rem' }}>
        <span style={{ fontSize: '1.6rem', filter: `drop-shadow(0 0 8px ${color}88)` }}>{icon}</span>
        <div style={{ fontWeight: 700, color, fontSize: '0.95rem' }}>{stream}</div>
      </div>
      <div style={{ fontSize: '0.78rem', color: '#475569', marginBottom: '0.6rem', lineHeight: 1.5 }}>{desc}</div>
      <div style={{ fontSize: '0.72rem', color, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>📝 {count} <span style={{ marginLeft: 2 }}>→</span></div>
    </div>
  </Link>
);

const ActivityItem = ({ icon, action, detail, time, color }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>{icon}</div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: '0.83rem', fontWeight: 600, color: '#cbd5e1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{action}</div>
      <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: 1 }}>{detail}</div>
    </div>
    <div style={{ fontSize: '0.68rem', color: '#334155', fontWeight: 500, flexShrink: 0 }}>{time}</div>
  </div>
);

const DailyGoalBar = ({ label, done, total, color }) => {
  const pct = Math.round((done / total) * 100);
  return (
    <div style={{ marginBottom: '0.85rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: '0.78rem', color, fontWeight: 700 }}>{done}/{total}</span>
      </div>
      <div style={{ height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.05)' }}>
        <div style={{ height: '100%', borderRadius: 4, width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}99)`, boxShadow: `0 0 10px ${color}55`, transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)' }} />
      </div>
    </div>
  );
};

/* ─── Main Page ───────────────────────────────────────────── */

const DashboardPage = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ documents: 0, questions: 0 });
  const [profile, setProfile] = useState({});

  useEffect(() => {
    Promise.all([api.get('/documents/'), api.get('/questions/')])
      .then(([docs, qs]) => setStats({ documents: docs.data.length, questions: qs.data.length }))
      .catch(() => {});
    const saved = localStorage.getItem(`profile_${user}`);
    if (saved) setProfile(JSON.parse(saved));
  }, [user]);

  const hour = new Date().getHours();
  const greeting = hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const greetEmoji = hour < 5 ? '🌙' : hour < 12 ? '☀️' : hour < 17 ? '🌤️' : '🌙';
  const displayName = profile.fullName || user || 'Learner';
  const streak = Number(localStorage.getItem(`streak_${user}`) || 1);

  const FEATURES = [
    { icon: '📚', title: 'Knowledge Base',   desc: 'Upload PDF/DOCX notes to build your personal AI knowledge base.',      path: '/knowledge',  color: '#8b5cf6' },
    { icon: '💬', title: 'Ask AI Assistant', desc: 'RAG-powered Q&A — ask anything from your uploaded documents.',          path: '/ask',        color: '#6366f1' },
    { icon: '💻', title: 'Code IDE',         desc: 'LeetCode-style IDE with 12 languages, complexity analysis & test cases.', path: '/code',     color: '#06b6d4' },
    { icon: '⚡', title: 'Algorithms',        desc: 'Browse and study common DSA patterns with visualised solutions.',        path: '/algorithms', color: '#f59e0b' },
    { icon: '❓', title: 'Question Gen',     desc: 'AI-generated coding & MCQ questions for CS, Math & Science streams.',    path: '/questions',  color: '#10b981' },
    { icon: '🎯', title: 'Interview Sim',    desc: 'Practice with a realistic mock interview simulator with live scoring.',   path: '/interview',  color: '#ef4444' },
    { icon: '🧪', title: 'Test Platform',    desc: 'Timed MCQ + coding tests: Biology/PCM, Math & CS/Programming.', path: '/test',        color: '#10b981', badge: 'NEW' },
    { icon: '🎨', title: 'Visualizer',       desc: 'Animated DSA, math & biology concept animations.', path: '/visualizer',  color: '#f59e0b', badge: 'NEW', gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)' },
  ];

  const ACTIVITY = [
    { icon: '💻', action: 'Solved: Two Sum (Python)', detail: 'Code IDE · 1000/1000 test cases', time: '2m ago', color: '#6366f1' },
    { icon: '🧪', action: 'Test: CS/Programming — Hard', detail: '18/25 correct · 14 min', time: '1h ago', color: '#10b981' },
    { icon: '❓', action: 'Generated 10 DSA Questions', detail: 'Binary Trees · Medium', time: '3h ago', color: '#f59e0b' },
    { icon: '💬', action: 'Asked AI about Dijkstra\'s', detail: 'Knowledge Base query', time: '5h ago', color: '#8b5cf6' },
    { icon: '🎯', action: 'Mock Interview Session', detail: 'Score: 78% · System Design', time: 'Yesterday', color: '#ef4444' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #0f172a 0%, #0c1220 60%, #0f172a 100%)' }}>

      {/* ── HERO HEADER ── */}
      <div style={{ position: 'relative', overflow: 'hidden', padding: '2.5rem 2.5rem 2rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <GlowOrb x={-60} y={-80} color="rgba(99,102,241,0.18)" size={360} />
        <GlowOrb x="60%" y={-40} color="rgba(168,85,247,0.12)" size={300} />
        <GlowOrb x="85%" y={60} color="rgba(16,185,129,0.08)" size={200} />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.72rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{greeting} {greetEmoji}</span>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#1e3a5f', display: 'inline-block' }} />
              <LiveClock />
            </div>
            <h1 style={{ fontSize: '2.1rem', fontWeight: 900, lineHeight: 1.15, margin: 0, background: 'linear-gradient(135deg, #f1f5f9 0%, #818cf8 50%, #c084fc 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Welcome back, {displayName}!
            </h1>
            <div style={{ fontSize: '0.9rem', color: '#475569', marginTop: '0.4rem', fontWeight: 400 }}>
              {profile.stream ? `${profile.stream} Student` : 'Ready to learn, code, and ace your exams?'} {profile.institution ? `· ${profile.institution}` : ''}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Streak badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0.5rem 1rem', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 30, fontSize: '0.82rem', fontWeight: 700, color: '#fbbf24' }}>
              🔥 {streak}-day streak
            </div>
            <button onClick={() => navigate('/test')} style={{ padding: '0.6rem 1.3rem', background: 'linear-gradient(135deg,#10b981,#06b6d4)', border: 'none', borderRadius: 12, color: 'white', fontSize: '0.85rem', fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer', boxShadow: '0 0 20px rgba(16,185,129,0.4)', transition: 'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
              🧪 Take a Test
            </button>
            <button onClick={() => navigate('/ask')} style={{ padding: '0.6rem 1.3rem', background: 'linear-gradient(135deg,#6366f1,#a855f7)', border: 'none', borderRadius: 12, color: 'white', fontSize: '0.85rem', fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer', boxShadow: '0 0 20px rgba(99,102,241,0.4)', transition: 'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
              💬 Ask AI
            </button>
          </div>
        </div>
      </div>

      <div style={{ padding: '2rem 2.5rem' }}>

        {/* ── STATS GRID ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <StatCard icon="📄" label="Documents Indexed"  value={stats.documents} color="#6366f1" sub="In your knowledge base" delay={0} />
          <StatCard icon="❓" label="Questions Generated" value={stats.questions} color="#8b5cf6" sub="Across all streams" delay={0.05} />
          <StatCard icon="🎯" label="Mock Interviews"     value={3}               color="#a855f7" sub="Sessions completed" delay={0.1} />
          <StatCard icon="🔥" label="Study Streak"        value={`${streak} day${streak !== 1 ? 's' : ''}`}   color="#f59e0b" sub="Keep it going!" delay={0.15} />
          <StatCard icon="✅" label="Tests Taken"         value={7}               color="#10b981" sub="Avg score: 74%" delay={0.2} />
          <StatCard icon="⚡" label="Problems Solved"     value={24}              color="#06b6d4" sub="Across 8 languages" delay={0.25} />
        </div>

        {/* ── TWO-COLUMN LAYOUT ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', marginBottom: '2rem' }}>

          {/* Left column */}
          <div>
            {/* Stream banners */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '0.9rem' }}>
                <div style={{ width: 3, height: 18, borderRadius: 2, background: 'linear-gradient(180deg,#6366f1,#a855f7)' }} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e2e8f0' }}>Choose Your Stream</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                <StreamBanner stream="Biology / PCM" icon="🧬" color="#10b981" desc="Biology · Physics · Chemistry · Maths MCQ" count="70+ questions" path="/test" />
                <StreamBanner stream="Mathematics"   icon="📐" color="#f59e0b" desc="Calculus · Algebra · Trigonometry · Stats"  count="40+ questions" path="/test" />
                <StreamBanner stream="CS / Programming" icon="💻" color="#6366f1" desc="DSA · DBMS · Algorithms · Coding IDE"   count="60+ questions" path="/test" />
              </div>
            </div>

            {/* Daily Goals */}
            <div style={{ background: 'rgba(30,41,59,0.6)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18, padding: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.2rem' }}>
                <div style={{ width: 3, height: 18, borderRadius: 2, background: 'linear-gradient(180deg,#10b981,#06b6d4)' }} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e2e8f0' }}>🎯 Daily Goals</span>
                <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: '#334155', fontWeight: 600 }}>Today</span>
              </div>
              <DailyGoalBar label="Solve coding problems"     done={2}  total={5}  color="#6366f1" />
              <DailyGoalBar label="Complete MCQ questions"    done={8}  total={20} color="#10b981" />
              <DailyGoalBar label="Study documents / notes"   done={1}  total={3}  color="#f59e0b" />
              <DailyGoalBar label="Practice interview Qs"     done={0}  total={2}  color="#a855f7" />
            </div>

            {/* Features grid */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '0.9rem' }}>
                <div style={{ width: 3, height: 18, borderRadius: 2, background: 'linear-gradient(180deg,#f59e0b,#ef4444)' }} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e2e8f0' }}>All Features</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.9rem' }}>
                {FEATURES.map((f, i) => (
                  <div key={f.path} className={`anim-fade-in-up delay-${Math.min(i + 1, 5)}`}>
                    <FeatureCard {...f} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

            {/* User Profile Widget */}
            <div style={{ background: 'rgba(30,41,59,0.65)', backdropFilter: 'blur(14px)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 18, padding: '1.5rem', cursor: 'pointer', transition: 'all 0.25s' }}
              onClick={() => navigate('/profile')}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.45)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'; e.currentTarget.style.transform = 'none'; }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ width: 54, height: 54, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 800, color: 'white', border: '2px solid rgba(99,102,241,0.4)', boxShadow: '0 0 20px rgba(99,102,241,0.35)', flexShrink: 0 }}>
                  {(displayName[0] || 'U').toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayName}</div>
                  <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: 2 }}>{profile.stream || 'CS / Programming'} · {profile.year || '2nd Year'}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '0.85rem' }}>
                {[
                  { label: 'Rating', value: '1,340', color: '#818cf8' },
                  { label: 'Rank',   value: '#42',   color: '#10b981' },
                  { label: 'Tests',  value: '7',     color: '#f59e0b' },
                  { label: 'Solved', value: '24',    color: '#a855f7' },
                ].map(s => (
                  <div key={s.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '0.6rem 0.75rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.05rem', fontWeight: 800, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: '0.65rem', color: '#475569', fontWeight: 500, marginTop: 1 }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#334155', textAlign: 'center', fontWeight: 600 }}>👤 View & Edit Profile →</div>
            </div>

            {/* Recent Activity */}
            <div style={{ background: 'rgba(30,41,59,0.6)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18, padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '0.85rem' }}>
                <div style={{ width: 3, height: 18, borderRadius: 2, background: 'linear-gradient(180deg,#6366f1,#a855f7)' }} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e2e8f0' }}>Recent Activity</span>
              </div>
              {ACTIVITY.map((a, i) => <ActivityItem key={i} {...a} />)}
            </div>

            {/* Quick Access */}
            <div style={{ background: 'rgba(30,41,59,0.6)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18, padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '0.85rem' }}>
                <div style={{ width: 3, height: 18, borderRadius: 2, background: 'linear-gradient(180deg,#f59e0b,#ef4444)' }} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e2e8f0' }}>Quick Access</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {[
                  { icon: '🧪', label: 'Start a Test',      path: '/test',      color: '#10b981' },
                  { icon: '💻', label: 'Open Code IDE',      path: '/code',      color: '#6366f1' },
                  { icon: '❓', label: 'Generate Questions', path: '/questions', color: '#8b5cf6' },
                  { icon: '🎨', label: 'Concept Visualizer', path: '/visualizer',color: '#f59e0b' },
                ].map(q => (
                  <Link key={q.path} to={q.path} style={{ textDecoration: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.85rem', borderRadius: 10, border: `1px solid ${q.color}18`, background: `${q.color}08`, transition: 'all 0.2s', cursor: 'pointer' }}
                      onMouseEnter={e => { e.currentTarget.style.background = `${q.color}16`; e.currentTarget.style.borderColor = `${q.color}38`; e.currentTarget.style.transform = 'translateX(4px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = `${q.color}08`; e.currentTarget.style.borderColor = `${q.color}18`; e.currentTarget.style.transform = 'none'; }}>
                      <span style={{ fontSize: '1rem' }}>{q.icon}</span>
                      <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#94a3b8' }}>{q.label}</span>
                      <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#334155' }}>→</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
