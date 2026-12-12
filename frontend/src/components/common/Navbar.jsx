import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Sparkles, X } from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Find Jobs', to: '/jobs' },
  { label: 'Companies', to: '/companies' },
  { label: 'Career Resources', to: '/resources' },
  { label: 'About Us', to: '/about' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const { showInfo } = useToast();
  const navigate = useNavigate();

  const closeMenu = () => setMobileOpen(false);
  const dashboardPath = getDashboardPathForRole(user?.role);

  const handleLogout = async () => {
    closeMenu();
    await logout();
    showInfo('Signed out successfully.');
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <span className="brand-logo__mark">
            <Sparkles size={20} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="brand-logo__text">
            <span className="brand-logo__name">
              CareerNova <span>AI</span>
            </span>
            <span className="brand-logo__tagline">Your Skills. Your Future. Your Career.</span>
          </span>
        </Link>

        <nav className="navbar__links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `navbar__link${isActive ? ' navbar__link--active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar__actions">
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="btn btn--secondary">
                Dashboard
              </Link>
              <button type="button" className="btn btn--primary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn--secondary">
                Login
              </Link>
              <Link to="/register" className="btn btn--primary">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar__toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`navbar__mobile-drawer${mobileOpen ? ' is-open' : ''}`}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={closeMenu}
            className={({ isActive }) =>
              `navbar__link${isActive ? ' navbar__link--active' : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}
        <div className="navbar__mobile-actions">
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="btn btn--secondary" onClick={closeMenu}>
                Dashboard
              </Link>
              <button type="button" className="btn btn--primary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn--secondary" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/register" className="btn btn--primary" onClick={closeMenu}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
