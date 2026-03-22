import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationAPI } from '../../services/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (user) {
      notificationAPI.getUnreadCount()
        .then(res => setUnreadCount(res.data.data || 0))
        .catch(() => {});
    }
  }, [user, location]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (user?.role === 'ADMIN') return '/admin';
    if (user?.role === 'ORGANIZER') return '/organizer';
    return '/dashboard';
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 1000,
      background: scrolled ? 'rgba(255,255,255,0.97)' : 'white',
      backdropFilter: 'blur(10px)',
      boxShadow: scrolled ? '0 2px 20px rgba(108,99,255,0.1)' : '0 1px 0 #E5E7EB',
      transition: 'all 0.3s ease',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #6C63FF, #FF6584)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18
          }}>🎫</div>
          <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 20, color: '#1A1A2E' }}>
            Event<span style={{ color: '#6C63FF' }}>Mate</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <NavLink to="/events" active={isActive('/events')}>Events</NavLink>
          {user && <NavLink to={getDashboardLink()} active={location.pathname.includes('dashboard') || location.pathname.includes('admin') || location.pathname.includes('organizer')}>Dashboard</NavLink>}
          {user && <NavLink to="/my-tickets" active={isActive('/my-tickets')}>My Tickets</NavLink>}
        </div>

        {/* Right Side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user ? (
            <>
              {/* Notifications */}
              <Link to="/notifications" style={{ position: 'relative', padding: 8, borderRadius: 10, background: unreadCount > 0 ? 'var(--primary-light)' : 'transparent', color: 'var(--primary)', display: 'flex', alignItems: 'center' }}>
                🔔
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute', top: 4, right: 4,
                    background: '#EF4444', color: 'white', fontSize: 10,
                    borderRadius: '50%', width: 16, height: 16,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700
                  }}>{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </Link>

              {/* User Menu */}
              <div style={{ position: 'relative' }}>
                <button onClick={() => setMenuOpen(!menuOpen)} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '6px 12px', borderRadius: 10,
                  background: 'var(--primary-light)', border: 'none', cursor: 'pointer'
                }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: '50%',
                    background: 'var(--primary)', color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 600, fontSize: 14
                  }}>{user.name?.charAt(0).toUpperCase()}</div>
                  <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--dark)' }}>{user.name?.split(' ')[0]}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>▼</span>
                </button>

                {menuOpen && (
                  <div style={{
                    position: 'absolute', right: 0, top: '110%',
                    background: 'white', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                    padding: 8, minWidth: 180, zIndex: 100,
                    border: '1px solid var(--border)'
                  }}>
                    <div style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
                      Signed in as<br/><strong style={{ color: 'var(--text-primary)', fontSize: 13 }}>{user.email}</strong>
                    </div>
                    <DropdownItem to="/profile" onClick={() => setMenuOpen(false)}>👤 Profile</DropdownItem>
                    <DropdownItem to={getDashboardLink()} onClick={() => setMenuOpen(false)}>📊 Dashboard</DropdownItem>
                    <DropdownItem to="/my-tickets" onClick={() => setMenuOpen(false)}>🎫 My Tickets</DropdownItem>
                    <div style={{ borderTop: '1px solid var(--border)', marginTop: 4, paddingTop: 4 }}>
                      <button onClick={() => { setMenuOpen(false); handleLogout(); }} style={{
                        width: '100%', textAlign: 'left', padding: '8px 12px',
                        background: 'none', border: 'none', borderRadius: 8,
                        color: '#EF4444', fontSize: 14, cursor: 'pointer'
                      }}>🚪 Sign Out</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" style={{ padding: '8px 16px', borderRadius: 10, fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 20px', borderRadius: 10 }}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const NavLink = ({ to, children, active }) => (
  <Link to={to} style={{
    padding: '6px 14px', borderRadius: 8, fontSize: 14, fontWeight: 500,
    color: active ? 'var(--primary)' : 'var(--text-secondary)',
    background: active ? 'var(--primary-light)' : 'transparent',
    transition: 'all 0.2s',
    textDecoration: 'none',
  }}>{children}</Link>
);

const DropdownItem = ({ to, children, onClick }) => (
  <Link to={to} onClick={onClick} style={{
    display: 'block', padding: '8px 12px', borderRadius: 8,
    fontSize: 14, color: 'var(--text-primary)', textDecoration: 'none'
  }}
  onMouseEnter={e => e.target.style.background = 'var(--bg-light)'}
  onMouseLeave={e => e.target.style.background = 'transparent'}>
    {children}
  </Link>
);
