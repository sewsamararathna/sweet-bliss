import React, { useState, useEffect } from "react";
import "./Home.css";
import { FaUser, FaShoppingCart } from "react-icons/fa";

function Home() {

  const images = [
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587",
    "https://images.unsplash.com/photo-1562440499-64c9a111f713",
    "https://images.unsplash.com/photo-1542826438-bd32f43d626f",
  ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div>

      {/* NAVBAR */}
      <nav className="navbar">

        {/* LOGO LEFT */}
        <div className="logo">🍰 Sweet Bliss</div>

        {/* MENU CENTER */}
        <ul className="nav-links">
          <li>Home</li>
          <li>Cakes</li>
          <li>About</li>
          <li>Contact</li>
        </ul>

        {/* ICONS RIGHT */}
        <div className="nav-icons">

          {/* LOGIN ICON */}
          <div className="icon-box">
            <FaUser className="icon" />
            <span></span>
          </div>

          {/* CART ICON */}
          <div className="icon-box">
            <FaShoppingCart className="icon" />
            <span></span>
          </div>

        </div>

      </nav>

      {/* HERO */}
      <section className="hero">

        <img src={images[index]} className="hero-img" alt="cake" />

        <div className="overlay"></div>

        <div className="hero-text">
          <h1>Delicious Cakes 🎂</h1>
          <p>Fresh cakes for every celebration</p>
          <button className="order-btn">Order Now</button>
        </div>

      </section>

    </div>
  );
}

export default Home;