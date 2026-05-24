import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
    const navigate = useNavigate();

    useEffect(() => {
        if (localStorage.getItem("role") !== 'admin') {
            navigate("/login");
        }
    }, [navigate]);

    return (
        <div>
            <h1>👑 Admin Dashboard</h1>
            <p>Welcome, Admin!</p>
        </div>
    );
}
export default AdminDashboard;