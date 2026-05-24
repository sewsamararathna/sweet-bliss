const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express(); // 1. මුලින්ම app එක හදන්න
app.use(cors());
app.use(express.json());

// 2. ඊට පස්සේ Database Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'sweet_bliss_db'
});

// 3. දැන් Routes දාන්න (app එක දැන් define කරලා තියෙන්නේ)
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT * FROM users WHERE email = ? AND password = ?";
    db.query(sql, [email, password], (err, data) => {
        if (err) return res.status(500).json({ error: err });
        if (data.length > 0) {
            return res.json({ status: "Success" });
        } else {
            return res.json({ status: "Fail" });
        }
    });
});

// අනිත් routes මෙතනින් පස්සේ දාන්න (GET, POST, PUT, DELETE...)

// 4. අන්තිමට Server එක Start කරන්න
app.listen(5000, () => {
    console.log("Backend server running on http://localhost:5000");
});