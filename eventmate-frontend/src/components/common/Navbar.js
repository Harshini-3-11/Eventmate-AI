import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationAPI } from '../../services/api';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin, isOrganizer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) notificationAPI.getUnreadCount().then(r => setUnreadCount(r.data.data)).catch(() => {});
  }, [user, location.pathname]);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-brand">🎟 EventMate</Link>
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/events" className="nav-link">Events</Link>
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
              <Link to="/my-bookings" className="nav-link">My Tickets</Link>
              {isOrganizer && <Link to="/admin/events" className="nav-link">Manage Events</Link>}
              {isAdmin && <Link to="/admin" className="nav-link">Admin</Link>}
              <Link to="/notifications" className="nav-link notif-link">
                🔔{unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
              </Link>
              <div className="nav-user">
                <span className="user-name">👤 {user.name}</span>
                <button onClick={handleLogout} className="btn btn-sm btn-secondary">Logout</button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
      </div>
    </nav>
  );
};
export default Navbar;
