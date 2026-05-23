import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        // මෙතන ඔයාගේ ලොගින් ලොජික් එක තියන්න
        console.log("Login clicked", email, password);
    };

    return (
        <div className="login-wrapper">
            <div className="left-side">
                {/* පින්තූරේ CSS හරහා ලෝඩ් වෙනවා */}
            </div>
            <div className="right-side">
                <div className="login-card">
                    <h1>Sweet Bliss</h1>
                    <form onSubmit={handleLogin}>
                        <input type="email" placeholder="Email address*" onChange={(e) => setEmail(e.target.value)} required />
                        <input type="password" placeholder="Password*" onChange={(e) => setPassword(e.target.value)} required />
                        <div className="checkbox-group">
                            <input type="checkbox" id="remember" /> <label htmlFor="remember">Remember me</label>
                        </div>
                        <a href="#" className="forgot-pw">Forgot your password?</a>
                        <button type="submit" className="login-btn">Log in</button>
                    </form>
                    <p>Don't have an account? <a href="/register">Sign up</a></p>
                    <div className="footer-links">
                        <span>Terms & Conditions | Privacy Policy</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;