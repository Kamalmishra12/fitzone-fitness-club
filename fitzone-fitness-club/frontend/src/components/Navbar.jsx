import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Dumbbell, Menu, X, LayoutDashboard, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/programs', label: 'Programs' },
  { to: '/plans', label: 'Plans' },
  { to: '/trainers', label: 'Trainers' },
  { to: '/bmi', label: 'BMI' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <header className={`navbar ${scrolled || menuOpen || location.pathname !== '/' ? 'scrolled' : ''}`}>
        <div className="container navbar-inner">
          <Link to="/" className="brand" aria-label="FITZONE FITNESS CLUB Home">
            <span className="brand-mark">
              <Dumbbell size={19} strokeWidth={2.5} />
            </span>
            <span>
              FITZONE <span className="brand-sub">CLUB</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link to="/admin" className="btn btn-secondary btn-sm">
                    <LayoutDashboard size={15} />
                    Admin
                  </Link>
                )}
                <Link to="/dashboard" className="btn btn-primary btn-sm">
                  <User size={15} />
                  {user?.fullName?.split(' ')[0] || 'Account'}
                </Link>
                <button onClick={handleLogout} className="btn btn-ghost btn-sm" aria-label="Logout">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Join Now
                </Link>
              </>
            )}
          </div>

          <button
            className="nav-toggle"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`} aria-hidden={!menuOpen}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}

        <div className="mobile-menu-actions">
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="btn btn-secondary btn-block">
                  <LayoutDashboard size={16} /> Admin Dashboard
                </Link>
              )}
              <Link to="/dashboard" className="btn btn-primary btn-block">
                <User size={16} /> My Dashboard
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary btn-block">
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-block">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-block">
                Join Now
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
