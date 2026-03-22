import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationAPI } from '../../services/api';
import './AppShell.css';

const PAGE_META = {
  '/dashboard':            ['Dashboard',           "Welcome back! Here's what's happening."],
  '/events':               ['Events',              'Browse and book upcoming events'],
  '/my-bookings':          ['My Bookings',         'View and manage your bookings'],
  '/reminders':            ['Reminders',           'Stay on top of upcoming events'],
  '/reviews':              ['Reviews',             'What people are saying'],
  '/feedback':             ['Feedback',            'Rate & review events you attended'],
  '/qr':                   ['QR Passes',           'Generate & scan entry passes'],
  '/assistant':            ['AI Assistant',        'Your smart event booking guide'],
  '/profile':              ['My Profile',          'Your account information'],
  '/admin':                ['Admin Dashboard',     'System overview & reports'],
  '/admin/events':         ['Manage Events',       'Review, approve and manage events'],
  '/admin/users':          ['Manage Users',        'View and manage all registered users'],
  '/admin/organizers':     ['Manage Organizers',   'View and manage event organizers'],
  '/organizer/dashboard':  ['My Dashboard',        'Your organizer overview'],
  '/organizer/events':     ['My Events',           'Events you have created'],
  '/organizer/attendees':  ['Attendees',           'See who registered for your events'],
  '/create-event':         ['Create Event',        'Post a new event'],
};

const NAV_USER = [
  { to:'/dashboard',   icon:'📊', label:'Dashboard' },
  { to:'/events',      icon:'🎉', label:'Events' },
  { to:'/my-bookings', icon:'🎫', label:'My Bookings' },
  { to:'/assistant',   icon:'🤖', label:'AI Assistant' },
  { to:'/reminders',   icon:'🔔', label:'Reminders', notifBadge:true },
  { to:'/reviews',     icon:'⭐', label:'Reviews' },
  { to:'/feedback',    icon:'💬', label:'Rate & Feedback' },
  { to:'/qr',          icon:'📷', label:'QR Passes' },
];

const NAV_ORGANIZER = [
  { to:'/organizer/dashboard', icon:'📊', label:'Dashboard' },
  { to:'/organizer/events',    icon:'🎉', label:'My Events' },
  { to:'/create-event',        icon:'➕', label:'Create Event' },
  { to:'/organizer/attendees', icon:'👥', label:'Attendees' },
  { to:'/reminders',           icon:'🔔', label:'Reminders', notifBadge:true },
];

const NAV_ADMIN = [
  { to:'/admin',             icon:'📊', label:'Dashboard & Reports' },
  { to:'/admin/users',       icon:'👤', label:'Manage Users' },
  { to:'/admin/organizers',  icon:'🎪', label:'Manage Organizers' },
  { to:'/admin/events',      icon:'🎉', label:'Manage Events' },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    notificationAPI.getUnreadCount()
      .then(r => setUnread(r.data.data || 0))
      .catch(() => {});
  }, [location.pathname]);

  const role     = user?.role;
  const navItems = role === 'ADMIN' ? NAV_ADMIN : role === 'ORGANIZER' ? NAV_ORGANIZER : NAV_USER;
  const initials = user?.name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) || 'U';
  const isOnProfile = location.pathname === '/profile';

  const getPageMeta = () => {
    const exact = PAGE_META[location.pathname];
    if (exact) return exact;
    const prefix = Object.keys(PAGE_META).find(k => location.pathname.startsWith(k) && k !== '/');
    return prefix ? PAGE_META[prefix] : ['EventMate', ''];
  };
  const [title, sub] = getPageMeta();

  return (
    <div className="app-layout">
      <nav className="sidebar">
        <div className="sidebar-logo">
          <div className="sl-icon">🎟️</div>
          <span>EventMate</span>
        </div>

        <div className="sidebar-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.notifBadge && unread > 0 && <span className="nav-badge">{unread}</span>}
            </NavLink>
          ))}
        </div>

        {/* Username chip → profile */}
        <div className="sidebar-footer">
          <div onClick={() => navigate('/profile')}
            style={{display:'flex',alignItems:'center',gap:10,padding:'10px 12px',
              background: isOnProfile ? 'rgba(34,197,94,.1)' : 'var(--card2)',
              borderRadius:10, cursor:'pointer',
              border: isOnProfile ? '1px solid rgba(34,197,94,.3)' : '1px solid transparent',
              transition:'all .18s'}}
            title="View / Edit Profile">
            <div className="user-avatar">{initials}</div>
            <div style={{flex:1,minWidth:0}}>
              <div className="user-name" style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
            <button className="logout-btn"
              onClick={e=>{ e.stopPropagation(); logout(); navigate('/login'); }}
              title="Logout">⏻</button>
          </div>
        </div>
      </nav>

      <div className="main">
        <div className="topbar">
          <div>
            <div className="page-title">{title}</div>
            <div className="page-sub">{sub}</div>
          </div>
          <div className="topbar-actions">
            <NavLink to="/reminders" className="icon-btn">🔔</NavLink>
          </div>
        </div>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
