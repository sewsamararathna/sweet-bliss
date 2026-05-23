// src/components/Navbar.js
import React from "react";
import "./Navbar.css"; 
import { Link } from "react-router-dom"; 
import { FaUser, FaShoppingCart } from "react-icons/fa";

function Navbar() {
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
        <FaUser className="icon" />
        <FaShoppingCart className="icon" />
      </div>
    </nav>
  );
}

export default Navbar;