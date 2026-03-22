import React from 'react';
import Navbar from './Navbar';
import './Layout.css';

const Layout = ({ children }) => (
  <div className="layout">
    <Navbar />
    <main className="main-content">{children}</main>
    <footer className="footer"><p>© 2024 EventMate. All rights reserved.</p></footer>
  </div>
);
export default Layout;
