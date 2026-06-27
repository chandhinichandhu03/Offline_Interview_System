import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const NAV_SECTIONS = [
  {
    label: 'Main',
    links: [
      { name: 'Dashboard',    path: '/',           icon: '⊞',  color: '#6366f1' },
      { name: 'Knowledge Base', path: '/knowledge', icon: '📚', color: '#8b5cf6' },
      { name: 'Ask Assistant',  path: '/ask',       icon: '💬', color: '#a855f7' },
    ],
  },
  {
    label: 'Code & Practice',
    links: [
      { name: 'Code IDE',       path: '/code',       icon: '💻', color: '#6366f1' },
      { name: 'Algorithms',     path: '/algorithms', icon: '⚡', color: '#f59e0b' },
      { name: 'Questions',      path: '/questions',  icon: '❓', color: '#10b981' },
      { name: 'Interview Sim',  path: '/interview',  icon: '🎯', color: '#ef4444' },
    ],
  },
  {
    label: 'Learn & Test',
    links: [
      { name: 'Test Platform',  path: '/test',       icon: '🧪', color: '#10b981' },
      { name: 'Visualizer',     path: '/visualizer', icon: '🎨', color: '#f59e0b' },
      { name: 'My Profile',     path: '/profile',    icon: '👤', color: '#6366f1' },
    ],
  },
];

const Sidebar = () => {
  const location  = useLocation();
  const navigate   = useNavigate();
  const { logout, user } = useAuthStore();
  const initial   = (user || 'U')[0]?.toUpperCase();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Sidebar */}
      <div style={{
        width: collapsed ? 64 : 240,
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #1a2035 0%, #0f172a 100%)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        flexDirection: 'column',
        padding: collapsed ? '1.25rem 0.75rem' : '1.25rem 0.75rem',
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 100,
        transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1)',
        overflow: 'hidden',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.35rem 0.5rem', marginBottom: '1.5rem', overflow: 'hidden' }}>
          <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg,#6366f1,#a855f7)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0, boxShadow: '0 0 16px rgba(99,102,241,0.45)' }}>
            🧠
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}>
              <div style={{ fontWeight: 800, fontSize: '0.92rem', background: 'linear-gradient(135deg,#818cf8,#c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', lineHeight: 1.2 }}>
                EduPrep AI
              </div>
              <div style={{ fontSize: '0.65rem', color: '#475569', fontWeight: 500, marginTop: 1 }}>
                Multi-Stream Platform
              </div>
            </div>
          )}
          <button onClick={() => setCollapsed(c => !c)}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#475569', fontSize: '0.9rem', padding: 4, borderRadius: 6, flexShrink: 0, lineHeight: 1 }}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? '›' : '‹'}
          </button>
        </div>

        {/* Nav Sections */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} style={{ marginBottom: '0.75rem' }}>
              {!collapsed && (
                <div style={{ fontSize: '0.62rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0 0.6rem', marginBottom: '0.35rem' }}>
                  {section.label}
                </div>
              )}
              {section.links.map(link => {
                const isActive = location.pathname === link.path;
                return (
                  <Link key={link.path} to={link.path} title={collapsed ? link.name : ''}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: collapsed ? '0.65rem' : '0.6rem 0.75rem',
                      borderRadius: 10, textDecoration: 'none',
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      transition: 'all 0.15s ease', marginBottom: 1,
                      background: isActive ? `${link.color}1a` : 'transparent',
                      border: `1px solid ${isActive ? `${link.color}33` : 'transparent'}`,
                      boxShadow: isActive ? `0 0 12px ${link.color}22` : 'none',
                    }}>
                    {/* Active indicator bar */}
                    {!collapsed && (
                      <div style={{ width: 3, height: 18, borderRadius: 2, background: isActive ? link.color : 'transparent', flexShrink: 0, transition: 'background 0.15s' }} />
                    )}
                    <span style={{ fontSize: 16, flexShrink: 0, lineHeight: 1, filter: isActive ? `drop-shadow(0 0 6px ${link.color})` : 'none', transition: 'filter 0.2s' }}>
                      {link.icon}
                    </span>
                    {!collapsed && (
                      <span style={{ fontSize: '0.845rem', fontWeight: isActive ? 700 : 500, color: isActive ? '#e2e8f0' : '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', transition: 'color 0.15s', letterSpacing: isActive ? '-0.01em' : 'normal' }}>
                        {link.name}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '0.5rem 0' }} />

        {/* User + Logout */}
        <div style={{ paddingTop: '0.5rem' }}>
          {!collapsed && (
            <div
              onClick={() => navigate('/profile')}
              title="Edit Profile"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.65rem 0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.05)', marginBottom: '0.5rem', cursor: 'pointer', transition: 'background 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
            >
              <div style={{ width: 30, height: 30, background: 'linear-gradient(135deg,#6366f1,#a855f7)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 800, color: 'white', flexShrink: 0 }}>
                {initial}
              </div>
              <div style={{ overflow: 'hidden', flex: 1 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user || 'User'}</div>
                <div style={{ fontSize: '0.65rem', color: '#475569' }}>Learner · View Profile →</div>
              </div>
            </div>
          )}

          <button onClick={logout} title="Sign Out"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
              gap: 8, width: '100%', padding: collapsed ? '0.65rem' : '0.6rem 0.75rem',
              background: 'none', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 10,
              color: '#7f1d1d', fontSize: '0.82rem', fontWeight: 600, fontFamily: 'inherit',
              cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; e.currentTarget.style.color = '#fca5a5'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#7f1d1d'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.15)'; }}>
            <span style={{ fontSize: 14 }}>⎋</span>
            {!collapsed && 'Sign Out'}
          </button>
        </div>
      </div>

      {/* Spacer to push main content right */}
      <div style={{ width: collapsed ? 64 : 240, flexShrink: 0, transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1)' }} />
    </>
  );
};

export default Sidebar;
