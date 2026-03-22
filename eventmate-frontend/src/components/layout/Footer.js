import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ background: '#1A1A2E', color: '#9CA3AF', padding: '40px 0 20px' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32, marginBottom: 32 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 24 }}>🎫</span>
              <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 20, color: 'white' }}>
                Event<span style={{ color: '#6C63FF' }}>Mate</span>
              </span>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.8, color: '#6B7280' }}>
              Your one-stop platform for discovering, booking, and managing events.
            </p>
          </div>
          <div>
            <h4 style={{ color: 'white', fontSize: 14, fontWeight: 600, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[['/', 'Home'], ['/events', 'Browse Events'], ['/login', 'Sign In'], ['/register', 'Sign Up']].map(([to, label]) => (
                <Link key={to} to={to} style={{ color: '#6B7280', fontSize: 13, textDecoration: 'none' }}
                  onMouseEnter={e => e.target.style.color = '#6C63FF'}
                  onMouseLeave={e => e.target.style.color = '#6B7280'}>{label}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{ color: 'white', fontSize: 14, fontWeight: 600, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Categories</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {['Music', 'Tech', 'Sports', 'Business', 'Art', 'Education'].map(cat => (
                <Link key={cat} to={`/events?category=${cat.toUpperCase()}`} style={{ color: '#6B7280', fontSize: 13, textDecoration: 'none' }}
                  onMouseEnter={e => e.target.style.color = '#6C63FF'}
                  onMouseLeave={e => e.target.style.color = '#6B7280'}>{cat}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{ color: 'white', fontSize: 14, fontWeight: 600, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#6B7280' }}>
              <p>📧 support@eventmate.com</p>
              <p>📞 +91 9876543210</p>
              <p>📍 Bangalore, India</p>
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #2D2D4E', paddingTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <p style={{ fontSize: 12 }}>© 2024 EventMate. All rights reserved.</p>
          <p style={{ fontSize: 12 }}>Built with ❤️ using React & Spring Boot</p>
        </div>
      </div>
    </footer>
  );
}
