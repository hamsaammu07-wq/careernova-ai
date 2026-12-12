import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Home, LogOut, Menu, Sparkles, X } from 'lucide-react';
import IconResolver from '../common/IconResolver';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function DashboardLayout({
  roleLabel,
  navGroups,
  pageTitle,
  pageSubtitle,
  defaultUserName,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showInfo } = useToast();
  const navigate = useNavigate();

  const displayName = user?.fullName || defaultUserName;
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handleLogout = async () => {
    await logout();
    showInfo('Signed out of workspace.');
    navigate('/login');
  };

  return (
    <div className="portal-shell">
      <div
        className={`portal-backdrop${sidebarOpen ? ' is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`portal-sidebar${sidebarOpen ? ' is-open' : ''}`}>
        <div>
          <div className="portal-sidebar__brand">
            <span className="brand-logo__mark">
              <Sparkles size={19} aria-hidden="true" />
            </span>
            <div>
              <div style={{ fontWeight: 800, color: '#ffffff', fontSize: '1.05rem' }}>
                CareerNova AI
              </div>
              <span className="portal-sidebar__role-pill">{roleLabel}</span>
            </div>
          </div>

          <nav className="portal-nav" aria-label={`${roleLabel} sidebar navigation`}>
            {navGroups.map((group) => (
              <div key={group.group}>
                <div className="portal-nav__group-label">{group.group}</div>
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to.endsWith('/dashboard') || item.to === '/recruiter/jobs'}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `portal-nav__link${isActive ? ' portal-nav__link--active' : ''}`
                    }
                  >
                    <IconResolver name={item.icon} size={17} />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <div className="portal-sidebar__footer">
          <Link to="/" className="portal-nav__link" onClick={() => setSidebarOpen(false)}>
            <Home size={17} aria-hidden="true" />
            <span>Public Homepage</span>
          </Link>
          <button
            type="button"
            className="portal-nav__link"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
            onClick={handleLogout}
          >
            <LogOut size={17} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div className="portal-topbar__left">
            <button
              type="button"
              className="portal-mobile-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle dashboard sidebar"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h1 className="portal-topbar__title">{pageTitle}</h1>
              {pageSubtitle && <div className="portal-topbar__sub">{pageSubtitle}</div>}
            </div>
          </div>

          <div className="portal-topbar__right">
            <div className="portal-user-chip">
              <span className="portal-user-chip__avatar">{initials || 'CN'}</span>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--cn-navy-900)' }}>
                {displayName}
              </span>
            </div>
          </div>
        </header>

        <div className="portal-content">{children}</div>
      </div>
    </div>
  );
}
