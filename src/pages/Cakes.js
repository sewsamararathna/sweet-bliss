// src/pages/Cakes.js
import React, { useState } from "react";
import "./Cakes.css";

function Cakes() {
  // 1. ඔයා ඉල්ලපු හැම කේක් එකක්ම ඇතුළත් කරපු අලුත්ම Cake Data Array එක
  const cakeData = [
    // --- CHOCOLATE CAKES ---
    {
      id: 1,
      title: "Chocolate Truffle Cake",
      category: "chocolate",
      price: "Rs. 4500",
      image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 2,
      title: "Classic Black Forest Cake",
      category: "chocolate",
      price: "Rs. 3800",
      image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 3,
      title: "Ooey Gooey Choco Lava Cake",
      category: "chocolate",
      price: "Rs. 650",
      image: "https://images.unsplash.com/photo-1602351447937-745cb720612f?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 4,
      title: "Premium Ferrero Rocher Cake",
      category: "chocolate",
      price: "Rs. 5800",
      image: "https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=600&q=80"
    },

    // --- WEDDING CAKES ---
    {
      id: 5,
      title: "Royal White Wedding Cake",
      category: "wedding",
      price: "Rs. 35000",
      image: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 6,
      title: "Elegant Floral Wedding Cake",
      category: "wedding",
      price: "Rs. 42000",
      image: "https://images.unsplash.com/photo-1525257023410-c4c274d008a4?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 7,
      title: "Luxury Gold Tier Cake",
      category: "wedding",
      price: "Rs. 55000",
      image: "https://images.unsplash.com/photo-1516685018646-549198525c1b?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 8,
      title: "Elegant Minimalist Wedding Cake",
      category: "wedding",
      price: "Rs. 28000",
      image: "https://images.unsplash.com/photo-1623428187969-5da2d87f0bc1?auto=format&fit=crop&w=600&q=80"
    },

    // --- CUPCAKES ---
    {
      id: 9,
      title: "Classic Vanilla Cupcake",
      category: "cupcake",
      price: "Rs. 250",
      image: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 10,
      title: "Creamy Chocolate Cupcake",
      category: "cupcake",
      price: "Rs. 280",
      image: "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 11,
      title: "Velvety Red Velvet Cupcake",
      category: "cupcake",
      price: "Rs. 300",
      image: "https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&w=600&q=80"
    },

    // --- FRUIT CAKES ---
    {
      id: 12,
      title: "Fresh Strawberry Cake",
      category: "fruit",
      price: "Rs. 4200",
      image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 13,
      title: "Wild Blueberry Cake",
      category: "fruit",
      price: "Rs. 4600",
      image: "https://images.unsplash.com/photo-1534766555764-ce878a5e3a2b?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 14,
      title: "Tropical Pineapple Cake",
      category: "fruit",
      price: "Rs. 3900",
      image: "https://images.unsplash.com/photo-1557925923-cd4648e21187?auto=format&fit=crop&w=600&q=80"
    },

    // --- BENTO CAKES ---
    {
      id: 15,
      title: "Cute Pastel Bento Cake",
      category: "bento",
      price: "Rs. 1500",
      image: "https://images.unsplash.com/photo-1550617931-e17a7b70dce2?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 16,
      title: "Minimalist Aesthetic Bento Cake",
      category: "bento",
      price: "Rs. 1650",
      image: "https://images.unsplash.com/photo-1614707267537-b85acf00c4b8?auto=format&fit=crop&w=600&q=80"
    }
  ];

  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredCakes = selectedCategory === "all" 
    ? cakeData 
    : cakeData.filter(cake => cake.category === selectedCategory);

  return (
    <div className="cakes-page-container">
      
      {/* LEFT SIDEBAR: Categories */}
      <aside className="sidebar-categories">
        <h3>Categories</h3>
        <ul>
          <li 
            className={selectedCategory === "all" ? "active" : ""} 
            onClick={() => setSelectedCategory("all")}
          >
            All Cakes
          </li>
          <li 
            className={selectedCategory === "chocolate" ? "active" : ""} 
            onClick={() => setSelectedCategory("chocolate")}
          >
            Chocolate Cakes
          </li>
          <li 
            className={selectedCategory === "wedding" ? "active" : ""} 
            onClick={() => setSelectedCategory("wedding")}
          >
            Wedding Cakes
          </li>
          <li 
            className={selectedCategory === "cupcake" ? "active" : ""} 
            onClick={() => setSelectedCategory("cupcake")}
          >
            Cupcakes
          </li>
          <li 
            className={selectedCategory === "fruit" ? "active" : ""} 
            onClick={() => setSelectedCategory("fruit")}
          >
            Fruit Cakes 🍓
          </li>
          <li 
            className={selectedCategory === "bento" ? "active" : ""} 
            onClick={() => setSelectedCategory("bento")}
          >
            Bento Cakes 🍱
          </li>
        </ul>
      </aside>

      {/* RIGHT CONTENT AREA */}
      <main className="cakes-content-area">
        <div className="cakes-page-header">
          <h2>Our Delicious Collection 🎂</h2>
          <p>Showing <span className="category-highlight">{selectedCategory === "all" ? "All" : selectedCategory}</span> cakes</p>
        </div>

        <div className="cakes-grid">
          {filteredCakes.map((cake) => (
            <div key={cake.id} className="cake-card">
              <div className="cake-img-wrapper">
                <img src={cake.image} alt={cake.title} className="cake-img" />
              </div>
              <div className="cake-info">
                <h3>{cake.title}</h3>
                <p className="cake-price">{cake.price}</p>
                <button className="add-to-cart-btn">Add to Cart</button>
              </div>
            </div>
          ))}
        </div>
      </main>

    </div>
  );
}

export default Cakes;