import React, { useState, useEffect, useRef } from "react";
import "./Navbar.css";
import logo from "../assets/logo3.png";
import { FaSearch, FaUser, FaSignOutAlt } from "react-icons/fa";
import { Link } from "react-router-dom";
import authService from "../services/authService";

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
  }, []);

  const handleSignOut = () => {
    authService.signOut();
    setUser(null);
  };

  const toggleProfileMenu = () => {
    setShowProfileMenu((s) => !s);
  };

  // Close profile menu when clicking outside
  useEffect(() => {
    function handleDocClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('click', handleDocClick);
    return () => document.removeEventListener('click', handleDocClick);
  }, []);

  return (
    <div className="navbar">
      <div className="navbar-container">
        
        {/* Logo now navigates to "/" */}
        <div className="logo">
          <Link to="/">
            <img src={logo} alt="Snopes Logo" />
          </Link>
        </div>

          <ul className="nav-links">
          <li><Link to="/fact-check">Fact Check</Link></li>
          <li><Link to="/quiz">Quiz</Link></li>
          <li><Link to="/contact">Contact</Link></li>
          {/* <li><Link to="/admin/newsletter-preview" className="admin-link">Admin</Link></li> */}
        </ul>

        <div className="nav-icons">
          <Link to="/membership" className="membership">FND Membership</Link>

          {/* auth links or user info (kept for accessibility but hidden visually) */}
          {user ? null : null}

          <div className="nav-search">
            <input
              type="text"
              placeholder="Search..."
              className="search-input"
            />
            <FaSearch className="search-icon" />
          </div>

            {/* Profile icon + dropdown (moved to appear right of search) */}
            <div className="profile-wrapper" ref={profileRef}>
              <button
                className="profile-btn"
                aria-haspopup="true"
                aria-expanded={showProfileMenu}
                onClick={toggleProfileMenu}
                title={user ? `Signed in as ${user.firstName}` : 'Account'}
              >
                <FaUser className="profile-icon" />
              </button>

              {showProfileMenu && (
                <div className="profile-dropdown" role="menu">
                  {user ? (
                    <>
                      {user.role === 'admin' && (
                        <Link to="/admin/newsletter-preview" className="dropdown-link" onClick={() => setShowProfileMenu(false)}>Admin</Link>
                      )}
                      <Link to="/profile" className="dropdown-link" onClick={() => setShowProfileMenu(false)}>Profile</Link>
                      <Link to="/dashboard" className="dropdown-link" onClick={() => setShowProfileMenu(false)}>Dashboard</Link>
                      <button className="dropdown-link signout-link" onClick={() => { setShowProfileMenu(false); handleSignOut(); }}>Sign Out</button>
                    </>
                  ) : (
                    <>
                      <Link to="/signin" className="dropdown-link" onClick={() => setShowProfileMenu(false)}>Sign In</Link>
                      <Link to="/signup" className="dropdown-link" onClick={() => setShowProfileMenu(false)}>Sign Up</Link>
                      <Link to="/profile" className="dropdown-link" onClick={() => setShowProfileMenu(false)}>Profile</Link>
                    </>
                  )}
                </div>
              )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
