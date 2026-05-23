import React from "react";
import "./Cakes.css";

function Cakes() {
  const cakes = [
    {
      name: "Chocolate Cake",
      price: "Rs. 4500",
      image:
        "https://images.unsplash.com/photo-1578985545062-69928b1d9587",
    },

    {
      name: "Strawberry Cake",
      price: "Rs. 5000",
      image:
        "https://images.unsplash.com/photo-1562440499-64c9a111f713",
    },

    {
      name: "Vanilla Cake",
      price: "Rs. 4000",
      image:
        "https://images.unsplash.com/photo-1488477181946-6428a0291777",
    },

    {
      name: "Black Forest",
      price: "Rs. 5500",
      image:
        "https://images.unsplash.com/photo-1535141192574-5d4897c12636",
    },

    {
      name: "Wedding Cake",
      price: "Rs. 12000",
      image:
        "https://images.unsplash.com/photo-1519654793197-9a4b6bff0a2f",
    },

    {
      name: "Cup Cakes",
      price: "Rs. 2500",
      image:
        "https://images.unsplash.com/photo-1519869325930-281384150729",
    },
  ];

  return (
    <div className="cakes-page">

      {/* Banner */}
      <div className="cakes-banner">
        <h1>Our Cakes 🎂</h1>

        <p>
          Freshly baked homemade cakes for every celebration and special moment.
        </p>
      </div>

      {/* Filter Buttons */}
      <div className="filter-buttons">
        <button>All</button>
        <button>Chocolate</button>
        <button>Birthday</button>
        <button>Wedding</button>
        <button>Cupcakes</button>
      </div>

      {/* Cakes Grid */}
      <div className="cakes-grid">

        {cakes.map((cake, index) => (
          <div className="cake-card" key={index}>

            <img src={cake.image} alt={cake.name} />

            <div className="cake-content">
              <h3>{cake.name}</h3>

              <p>Delicious premium quality cake for your celebrations.</p>

              <h4>{cake.price}</h4>

              <button>Add to Cart</button>
            </div>

          </div>
        ))}

      </div>

    </div>
  );
}

export default Cakes;