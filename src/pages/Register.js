// src/pages/Register.js
import React from "react";
import "./Register.css"; // 👈 මෙන්න අලුත් CSS එක Import කලා

function Register() {
  return (
    <div className="register-split-container">
      
      {/* වම් පැත්තේ ලස්සන කේක් ෆොටෝ එක */}
      <div className="register-image-side"></div>

      {/* දකුණු පැත්තේ Register Form එක */}
      <div className="register-form-side">
        <div className="register-form-wrapper">
          
          <div className="register-title-header">
            
            <h1>Create Your Account</h1>
          </div>

          <form className="actual-register-form">
            <input type="text" placeholder="First Name*" required />
            <input type="text" placeholder="Last Name*" required />
            <input type="text" placeholder="Mobile Number*" required />
            <input type="email" placeholder="Email Address*" required />
            <input type="password" placeholder="Password*" required />
            <input type="password" placeholder="Confirm Password*" required />
            
            <label className="register-checkbox-label">
              <input type="checkbox" required /> I agree to the terms and conditions.
            </label>

            <button type="submit" className="register-purple-btn">
              Register Now ★
            </button>
          </form>

        </div>
      </div>

    </div>
  );
}

export default Register;