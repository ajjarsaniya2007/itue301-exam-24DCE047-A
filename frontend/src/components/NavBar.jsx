import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Sticky navigation bar with brand identity, role-aware SPA links, and logout action
export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Logs the user out and returns to the login screen
  function handleLogout() {
    logout();
    navigate('/');
  }

  // Computes link styling based on current route path
  function linkClass(path) {
    return location.pathname === path ? 'nav-link nav-link-active' : 'nav-link';
  }

  const initials = customer?.name
    ? customer.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'SP';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'}
          className="brand-link"
        >
          <span className="brand-badge" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </span>
          <span>
            SwiftParcel
            <span className="brand-sub">Express Logistics</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {!token && (
            <Link to="/" className={linkClass('/')}>
              Customer &amp; Agent Portal
            </Link>
          )}

          {token && role === 'customer' && (
            <>
              <Link to="/book" className={linkClass('/book')}>
                Book Parcel
              </Link>
              <Link to="/my-parcels" className={linkClass('/my-parcels')}>
                My Parcels
              </Link>
            </>
          )}

          {token && role === 'agent' && (
            <Link to="/agent" className={linkClass('/agent')}>
              Agent Panel
            </Link>
          )}
        </nav>

        {token && (
          <div className="nav-user-meta">
            <div className="user-pill">
              <span className="user-avatar">{initials}</span>
              <span className="user-name">{customer?.name}</span>
              <span className="role-chip">{role}</span>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
