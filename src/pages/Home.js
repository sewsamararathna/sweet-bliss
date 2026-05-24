// src/pages/Home.js
import React, { useState, useEffect } from "react";
import "./Home.css";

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
  }, [images.length]);

  return (
    <div className="home-container">
      
      {/* HERO SLIDER SECTION */}
      <section className="hero">
        <img src={images[index]} className="hero-img" alt="cake" />
        <div className="overlay"></div>
        <div className="hero-text">
          <h1>Delicious Cakes 🎂</h1>
          <p>Fresh cakes for every celebration</p>
          <button className="order-btn">Order Now</button>
        </div>
      </section>

      {/* WHY CHOOSE US SECTION */}
      <section className="features-section">
        <h2>Why Choose Sweet Bliss? ✨</h2>
        <div className="features-grid">
          <div className="feature-card">
            <h3>Fresh Ingredients 🍓</h3>
            <p>We use 100% fresh and premium ingredients for every cake.</p>
          </div>
          <div className="feature-card">
            <h3>Fast Delivery 🚗</h3>
            <p>Get your cake delivered straight to your doorstep safely.</p>
          </div>
          <div className="feature-card">
            <h3>Custom Designs 🎨</h3>
            <p>Tell us your dream design, and we will bake it for you.</p>
          </div>
        </div>
      </section>

      {/* FOOTER SECTION */}
      <footer className="home-footer">
        <p>© 2026 Sweet Bliss Cakes. All Rights Reserved.</p>
      </footer>

    </div>
  );
}

export default Home;