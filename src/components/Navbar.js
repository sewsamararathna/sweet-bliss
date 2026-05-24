// src/components/Navbar.js
import React, { useState } from "react";
import "./Navbar.css"; 
import { Link } from "react-router-dom"; 
import { FaUser, FaShoppingCart } from "react-icons/fa";

function Navbar() {
  const [showPopup, setShowPopup] = useState(false);

  return (
    <nav className="navbar">
      <div className="logo">🍰 Sweet Bliss</div>

      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/cakes">Cakes</Link></li>
        <li>About</li>
        <li>Contact</li>
      </ul>

      <div className="nav-icons">
        <div className="user-icon-wrapper" onClick={() => setShowPopup(!showPopup)}>
          <FaUser className="icon" />
          
          {showPopup && (
            <div className="login-popup-box">
              <Link to="/login" className="popup-link">Login</Link>
              <hr />
              {/* 👈 මෙන්න දැන් Register එකත් කෙලින්ම Page එකකට Link කලා */}
              <Link to="/register" className="popup-link">Register</Link>
            </div>
          )}
        </div>
        
        <FaShoppingCart className="icon" />
      </div>
    </nav>
  );
}

export default Navbar;