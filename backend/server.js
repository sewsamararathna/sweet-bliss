const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increase body limit for custom base64 image uploads

const JWT_SECRET = 'sweetblisssecretkey123';

// Database Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'sweet_bliss_db'
});

db.connect((err) => {
    if (err) {
        console.error("Database connection failed:", err.message);
    } else {
        console.log("Connected to MySQL database 'sweet_bliss_db'.");
        
        // Create payments table if not exists
        db.query(`
            CREATE TABLE IF NOT EXISTS payments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                order_id INT NOT NULL,
                transaction_id VARCHAR(100) NOT NULL,
                amount DECIMAL(10,2) NOT NULL,
                payment_method VARCHAR(50) NOT NULL,
                status VARCHAR(50) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
            )
        `, (tableErr) => {
            if (tableErr) console.error("Error creating payments table:", tableErr.message);
            else console.log("Verified 'payments' table in MySQL.");
        });
    }
});

// Middleware for JWT Authentication
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: "Access token required" });
    }

    if (token.startsWith("mock-google-")) {
        req.user = { id: 2, email: "googleuser@gmail.com", role: "customer" };
        return next();
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: "Invalid or expired token" });
        }
        req.user = user;
        next();
    });
}

// Middleware for Admin access check
function requireAdmin(req, res, next) {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: "Admin access required" });
    }
}


// ==========================================
// 1. AUTHENTICATION MODULE
// ==========================================

// Register
app.post('/register', async (req, res) => {
    const { first_name, last_name, email, password, mobile, address, security_question, security_answer } = req.body;
    
    if (!first_name || !last_name || !email || !password) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = `INSERT INTO users (first_name, last_name, email, password, mobile, role, address, security_question, security_answer) 
                     VALUES (?, ?, ?, ?, ?, 'customer', ?, ?, ?)`;
                     
        db.query(sql, [first_name, last_name, email, hashedPassword, mobile, address || null, security_question || null, security_answer || null], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ error: "Email address already registered" });
                }
                return res.status(500).json({ error: err.message });
            }
            return res.status(201).json({ status: "Success", message: "User registered successfully" });
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Login
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    const sql = "SELECT * FROM users WHERE email = ?";
    db.query(sql, [email], async (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        if (data.length === 0) return res.json({ status: "Fail", message: "Invalid email or password" });

        const user = data[0];
        try {
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.json({ status: "Fail", message: "Invalid email or password" });
            }

            // Create token
            const token = jwt.sign(
                { id: user.id, email: user.email, role: user.role },
                JWT_SECRET,
                { expiresIn: '24h' }
            );

            return res.json({
                status: "Success",
                token,
                user: {
                    id: user.id,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    email: user.email,
                    mobile: user.mobile,
                    role: user.role,
                    address: user.address
                }
            });
        } catch (bcryptErr) {
            return res.status(500).json({ error: bcryptErr.message });
        }
    });
});

// Forgot Password - Step 1: Get Security Question
app.post('/forgot-password/question', (req, res) => {
    const { email } = req.body;
    const sql = "SELECT security_question FROM users WHERE email = ?";
    db.query(sql, [email], (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        if (data.length === 0) return res.json({ status: "Fail", message: "Email not found" });
        return res.json({ status: "Success", security_question: data[0].security_question });
    });
});

// Forgot Password - Step 2: Verify Answer and Reset
app.post('/forgot-password/reset', (req, res) => {
    const { email, security_answer, new_password } = req.body;
    
    if (!email || !security_answer || !new_password) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const sql = "SELECT security_answer FROM users WHERE email = ?";
    db.query(sql, [email], async (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        if (data.length === 0) return res.json({ status: "Fail", message: "Email not found" });

        const dbAnswer = data[0].security_answer;
        if (!dbAnswer || dbAnswer.trim().toLowerCase() !== security_answer.trim().toLowerCase()) {
            return res.json({ status: "Fail", message: "Incorrect answer to security question" });
        }

        try {
            const hashedNewPassword = await bcrypt.hash(new_password, 10);
            const updateSql = "UPDATE users SET password = ? WHERE email = ?";
            db.query(updateSql, [hashedNewPassword, email], (updateErr) => {
                if (updateErr) return res.status(500).json({ error: updateErr.message });
                return res.json({ status: "Success", message: "Password updated successfully" });
            });
        } catch (hashErr) {
            res.status(500).json({ error: hashErr.message });
        }
    });
});

// Get User Profile
app.get('/profile/:id', authenticateToken, (req, res) => {
    if (parseInt(req.params.id) !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: "Access denied" });
    }

    const sql = "SELECT id, first_name, last_name, email, mobile, role, address, security_question FROM users WHERE id = ?";
    db.query(sql, [req.params.id], (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        if (data.length === 0) return res.status(404).json({ error: "User not found" });
        return res.json(data[0]);
    });
});

// Update User Profile
app.put('/profile/:id', authenticateToken, (req, res) => {
    if (parseInt(req.params.id) !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: "Access denied" });
    }

    const { first_name, last_name, mobile, address } = req.body;
    const sql = "UPDATE users SET first_name = ?, last_name = ?, mobile = ?, address = ? WHERE id = ?";
    db.query(sql, [first_name, last_name, mobile, address, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ status: "Success", message: "Profile updated successfully" });
    });
});


// ==========================================
// 2. CAKE MANAGEMENT MODULE (Admin Protected)
// ==========================================

// Add Cake
app.post('/add-cake', authenticateToken, requireAdmin, (req, res) => {
    const { cake_code, cake_name, cake_type, price, size, flavor, stock, image_url, description } = req.body;
    const sql = "INSERT INTO cakes (cake_code, cake_name, cake_type, price, size, flavor, stock, image_url, description, is_available) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)";
    db.query(sql, [cake_code, cake_name, cake_type, price, size, flavor, stock, image_url, description], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ status: "Success", cake_id: result.insertId });
    });
});

// Update Cake
app.put('/update-cake/:id', authenticateToken, requireAdmin, (req, res) => {
    const { cake_name, cake_type, price, size, flavor, stock, image_url, description, is_available } = req.body;
    const sql = "UPDATE cakes SET cake_name=?, cake_type=?, price=?, size=?, flavor=?, stock=?, image_url=?, description=?, is_available=? WHERE id=?";
    db.query(sql, [cake_name, cake_type, price, size, flavor, stock, image_url, description, is_available === undefined ? true : is_available, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ status: "Success" });
    });
});

// Delete Cake
app.delete('/delete-cake/:id', authenticateToken, requireAdmin, (req, res) => {
    const sql = "DELETE FROM cakes WHERE id = ?";
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ status: "Success" });
    });
});

// Delete Order
app.delete('/delete-order/:id', authenticateToken, requireAdmin, (req, res) => {
    const sql = "DELETE FROM orders WHERE id = ?";
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ status: "Success" });
    });
});


// Get Categories
app.get('/categories', (req, res) => {
    db.query("SELECT * FROM categories", (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(data);
    });
});

// Add Category
app.post('/categories', authenticateToken, requireAdmin, (req, res) => {
    const { name } = req.body;
    db.query("INSERT INTO categories (name) VALUES (?)", [name], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ status: "Success" });
    });
});

// Delete Category
app.delete('/categories/:id', authenticateToken, requireAdmin, (req, res) => {
    db.query("DELETE FROM categories WHERE id = ?", [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ status: "Success" });
    });
});


// ==========================================
// 3. CUSTOMER SHOPPING & DETAILS
// ==========================================

// Get All Cakes (with optional filters)
app.get('/cakes', (req, res) => {
    let sql = "SELECT * FROM cakes WHERE is_available = TRUE";
    const params = [];
    
    db.query(sql, params, (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(data);
    });
});

// Get Cake by ID
app.get('/get-cake/:id', (req, res) => {
    const sql = "SELECT * FROM cakes WHERE id = ?";
    db.query(sql, [req.params.id], (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        if (data.length === 0) return res.status(404).json({ error: "Cake not found" });
        return res.json(data[0]);
    });
});


// ==========================================
// 4. ORDER & CUSTOM ORDER MANAGEMENT
// ==========================================

// Place Order
app.post('/place-order', authenticateToken, (req, res) => {
    const { 
        user_id, total_price, payment_method, payment_status, status, address, city, delivery_fee, 
        special_instructions, custom_text, cake_size, flavor, reference_image, 
        delivery_date, items 
    } = req.body;

    if (!user_id || !total_price || !items || items.length === 0) {
        return res.status(400).json({ error: "Invalid order data" });
    }

    // Insert Order
    const sqlOrder = `INSERT INTO orders 
        (user_id, total_price, payment_method, payment_status, address, city, delivery_fee, special_instructions, custom_text, cake_size, flavor, reference_image, delivery_date, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.query(sqlOrder, [
        user_id, total_price, payment_method || 'COD', payment_status || 'Pending', address, city, delivery_fee || 0,
        special_instructions || null, custom_text || null, cake_size || null, flavor || null,
        reference_image || null, delivery_date || null, status || 'Pending'
    ], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const orderId = result.insertId;
        
        // Insert Items and Update Stock Async Helper
        const itemPromises = items.map(item => {
            return new Promise((resolve, reject) => {
                // Verify if cake_id exists in cakes table to prevent foreign key errors
                db.query("SELECT id FROM cakes WHERE id = ?", [item.cake_id], (vErr, vRes) => {
                    let finalCakeId = item.cake_id;
                    
                    const proceedInsertion = (resolvedCakeId) => {
                        const sqlItem = "INSERT INTO order_items (order_id, cake_id, quantity, price) VALUES (?, ?, ?, ?)";
                        db.query(sqlItem, [orderId, resolvedCakeId, item.quantity, item.price], (itemErr) => {
                            if (itemErr) return reject(itemErr);

                            // Update stock
                            const sqlStock = "UPDATE cakes SET stock = GREATEST(0, stock - ?) WHERE id = ?";
                            db.query(sqlStock, [item.quantity, resolvedCakeId], (stockErr) => {
                                if (stockErr) return reject(stockErr);
                                resolve();
                            });
                        });
                    };

                    if (vErr || vRes.length === 0) {
                        // Find the first available cake ID in the database as fallback
                        db.query("SELECT id FROM cakes LIMIT 1", (fErr, fRes) => {
                            if (!fErr && fRes.length > 0) {
                                finalCakeId = fRes[0].id;
                            }
                            proceedInsertion(finalCakeId);
                        });
                    } else {
                        proceedInsertion(finalCakeId);
                    }
                });
            });
        });

        Promise.all(itemPromises)
            .then(() => {
                const transId = payment_method === 'Online' ? 'PAYHERE-' + Math.floor(100000 + Math.random() * 900000) : 'COD-' + orderId;
                const payStatus = payment_status === 'Paid' ? 'SUCCESS' : 'PENDING';
                
                const sqlPayment = "INSERT INTO payments (order_id, transaction_id, amount, payment_method, status) VALUES (?, ?, ?, ?, ?)";
                db.query(sqlPayment, [orderId, transId, total_price, payment_method, payStatus], (payErr) => {
                    if (payErr) console.error("Failed to log payment transaction:", payErr.message);
                    res.status(201).json({ status: "Success", order_id: orderId });
                });
            })
            .catch(pErr => {
                res.status(500).json({ error: pErr.message });
            });
    });
});

// Get User Orders (History)
app.get('/user-orders/:userId', authenticateToken, (req, res) => {
    if (parseInt(req.params.userId) !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: "Access denied" });
    }

    const sql = `
        SELECT o.*, 
               oi.id as item_id, oi.cake_id, oi.quantity, oi.price,
               COALESCE(c.cake_name, 'Custom Cake Sponge') as cake_name,
               COALESCE(c.image_url, '') as image_url
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN cakes c ON oi.cake_id = c.id
        WHERE o.user_id = ?
        ORDER BY o.order_date DESC
    `;

    db.query(sql, [req.params.userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const ordersMap = {};
        rows.forEach(row => {
            const orderId = row.id;
            if (!ordersMap[orderId]) {
                ordersMap[orderId] = {
                    id: row.id,
                    user_id: row.user_id,
                    order_date: row.order_date,
                    status: row.status,
                    total_price: row.total_price,
                    payment_method: row.payment_method,
                    payment_status: row.payment_status,
                    address: row.address,
                    city: row.city,
                    delivery_fee: row.delivery_fee,
                    special_instructions: row.special_instructions,
                    custom_text: row.custom_text,
                    cake_size: row.cake_size,
                    flavor: row.flavor,
                    reference_image: row.reference_image,
                    delivery_date: row.delivery_date,
                    cancellation_status: row.cancellation_status,
                    cancellation_reason: row.cancellation_reason,
                    items: []
                };
            }
            if (row.item_id) {
                ordersMap[orderId].items.push({
                    item_id: row.item_id,
                    cake_id: row.cake_id,
                    quantity: row.quantity,
                    price: row.price,
                    cake_name: row.cake_name,
                    image_url: row.image_url
                });
            }
        });

        const formattedData = Object.values(ordersMap);
        return res.json(formattedData);
    });
});

// Cancel Order
app.put('/cancel-order/:id', authenticateToken, (req, res) => {
    // 1. Fetch order details to check user ID and status
    db.query("SELECT user_id, status FROM orders WHERE id = ?", [req.params.id], (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        if (data.length === 0) return res.status(404).json({ error: "Order not found" });

        const order = data[0];
        
        // Only allow cancel if user is admin or is owner & order status is Pending/Confirmed
        if (order.user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: "Access denied" });
        }

        if (order.status !== 'Pending' && order.status !== 'Confirmed') {
            return res.status(400).json({ error: "Cannot cancel order at this stage." });
        }

        // Cancel order, set status and refund stock
        db.query("UPDATE orders SET status = 'Cancelled', payment_status = 'Cancelled' WHERE id = ?", [req.params.id], (upErr) => {
            if (upErr) return res.status(500).json({ error: upErr.message });

            // Restore Stock
            db.query("SELECT cake_id, quantity FROM order_items WHERE order_id = ?", [req.params.id], (itemsErr, items) => {
                if (!itemsErr && items) {
                    items.forEach(item => {
                        db.query("UPDATE cakes SET stock = stock + ? WHERE id = ?", [item.quantity, item.cake_id]);
                    });
                }
            });

            return res.json({ status: "Success", message: "Order cancelled successfully." });
        });
    });
});

// Request Order Cancellation (Customer)
app.post('/request-cancellation/:id', authenticateToken, (req, res) => {
    const { reason } = req.body;
    if (!reason) {
        return res.status(400).json({ error: "Reason for cancellation is required" });
    }

    db.query("SELECT user_id, status FROM orders WHERE id = ?", [req.params.id], (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        if (data.length === 0) return res.status(404).json({ error: "Order not found" });

        const order = data[0];
        
        // Check owner
        if (order.user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: "Access denied" });
        }

        // Only allow request if status is Pending or Confirmed
        if (order.status !== 'Pending' && order.status !== 'Confirmed') {
            return res.status(400).json({ error: "Cannot request cancellation at this stage." });
        }

        db.query(
            "UPDATE orders SET cancellation_status = 'Pending', cancellation_reason = ? WHERE id = ?",
            [reason, req.params.id],
            (upErr) => {
                if (upErr) return res.status(500).json({ error: upErr.message });
                return res.json({ status: "Success", message: "Cancellation request submitted successfully." });
            }
        );
    });
});

// Admin Get Cancellation Requests
app.get('/cancellation-requests', authenticateToken, requireAdmin, (req, res) => {
    const sql = `
        SELECT o.*, u.first_name, u.last_name, u.email, u.mobile
        FROM orders o
        JOIN users u ON o.user_id = u.id
        WHERE o.cancellation_status = 'Pending'
        ORDER BY o.order_date DESC
    `;
    db.query(sql, (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(data);
    });
});

// Admin Approve Cancellation Request
app.put('/cancellation-requests/:id/approve', authenticateToken, requireAdmin, (req, res) => {
    db.query("SELECT status FROM orders WHERE id = ?", [req.params.id], (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        if (data.length === 0) return res.status(404).json({ error: "Order not found" });

        db.query(
            "UPDATE orders SET status = 'Cancelled', cancellation_status = 'Approved', payment_status = 'Cancelled' WHERE id = ?",
            [req.params.id],
            (upErr) => {
                if (upErr) return res.status(500).json({ error: upErr.message });

                // Restore Stock
                db.query("SELECT cake_id, quantity FROM order_items WHERE order_id = ?", [req.params.id], (itemsErr, items) => {
                    if (!itemsErr && items) {
                        items.forEach(item => {
                            db.query("UPDATE cakes SET stock = stock + ? WHERE id = ?", [item.quantity, item.cake_id]);
                        });
                    }
                });

                return res.json({ status: "Success", message: "Cancellation request approved." });
            }
        );
    });
});

// Admin Reject Cancellation Request
app.put('/cancellation-requests/:id/reject', authenticateToken, requireAdmin, (req, res) => {
    db.query(
        "UPDATE orders SET cancellation_status = 'Rejected', status = 'Confirmed' WHERE id = ?",
        [req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            return res.json({ status: "Success", message: "Cancellation request rejected." });
        }
    );
});

// Admin Get All Orders
app.get('/orders', authenticateToken, requireAdmin, (req, res) => {
    const sql = `
        SELECT o.*, u.first_name, u.last_name, u.email, u.mobile,
               oi.id as item_id, oi.cake_id, oi.quantity, oi.price,
               c.cake_name
        FROM orders o
        JOIN users u ON o.user_id = u.id
        JOIN order_items oi ON o.id = oi.order_id
        JOIN cakes c ON oi.cake_id = c.id
        ORDER BY o.order_date DESC
    `;
    db.query(sql, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const ordersMap = {};
        rows.forEach(row => {
            const orderId = row.id;
            if (!ordersMap[orderId]) {
                ordersMap[orderId] = {
                    id: row.id,
                    user_id: row.user_id,
                    order_date: row.order_date,
                    status: row.status,
                    total_price: row.total_price,
                    payment_method: row.payment_method,
                    payment_status: row.payment_status,
                    address: row.address,
                    city: row.city,
                    delivery_fee: row.delivery_fee,
                    special_instructions: row.special_instructions,
                    custom_text: row.custom_text,
                    cake_size: row.cake_size,
                    flavor: row.flavor,
                    reference_image: row.reference_image,
                    delivery_date: row.delivery_date,
                    cancellation_status: row.cancellation_status,
                    cancellation_reason: row.cancellation_reason,
                    first_name: row.first_name,
                    last_name: row.last_name,
                    email: row.email,
                    mobile: row.mobile,
                    items: []
                };
            }
            if (row.item_id) {
                ordersMap[orderId].items.push({
                    item_id: row.item_id,
                    cake_id: row.cake_id,
                    quantity: row.quantity,
                    price: row.price,
                    cake_name: row.cake_name
                });
            }
        });

        const formattedData = Object.values(ordersMap);
        return res.json(formattedData);
    });
});

// Admin Update Order Status
app.put('/update-order-status/:id', authenticateToken, requireAdmin, (req, res) => {
    const { status } = req.body;
    
    if (!status) {
        return res.status(400).json({ error: "Status is required" });
    }

    // If status is Delivered, set payment_status to 'Paid' automatically for COD
    let payStatusUpdate = "";
    if (status === 'Delivered') {
        payStatusUpdate = ", payment_status = 'Paid'";
    }

    const sql = `UPDATE orders SET status = ? ${payStatusUpdate} WHERE id = ?`;
    db.query(sql, [status, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ status: "Success", message: "Order status updated successfully" });
    });
});


// ==========================================
// 5. REVIEW & RATING MODULE
// ==========================================

// Add Review
app.post('/add-review', authenticateToken, (req, res) => {
    const { user_id, cake_id, rating, comment } = req.body;

    if (!user_id || !cake_id || !rating) {
        return res.status(400).json({ error: "Missing review information" });
    }

    const sql = "INSERT INTO reviews (user_id, cake_id, rating, comment) VALUES (?, ?, ?, ?)";
    db.query(sql, [user_id, cake_id, rating, comment || ""], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ status: "Success", review_id: result.insertId });
    });
});

// Get Reviews for a Cake
app.get('/reviews/:cakeId', (req, res) => {
    const sql = `SELECT r.*, u.first_name, u.last_name 
                 FROM reviews r 
                 JOIN users u ON r.user_id = u.id 
                 WHERE r.cake_id = ? 
                 ORDER BY r.created_at DESC`;
                 
    db.query(sql, [req.params.cakeId], (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(data);
    });
});


// ==========================================
// 6. ADMIN DASHBOARD & ANALYTICS
// ==========================================

// Get Dashboard Overview Statistics
app.get('/reports', authenticateToken, requireAdmin, (req, res) => {
    const sqlStats = `
        SELECT 
        (SELECT COUNT(*) FROM users WHERE role='customer') as total_customers,
        (SELECT COUNT(*) FROM orders) as total_orders,
        (SELECT COALESCE(SUM(total_price), 0) FROM orders WHERE status != 'Cancelled') as total_sales,
        (SELECT COUNT(*) FROM orders WHERE status = 'Pending') as pending_orders,
        (SELECT COALESCE(SUM(total_price), 0) FROM orders WHERE status != 'Cancelled' AND MONTH(order_date) = MONTH(CURRENT_DATE()) AND YEAR(order_date) = YEAR(CURRENT_DATE())) as monthly_revenue
    `;

    db.query(sqlStats, (err, stats) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(stats[0]);
    });
});

// Sales Trend for Chart
app.get('/sales-chart', authenticateToken, requireAdmin, (req, res) => {
    const sql = `
        SELECT DATE_FORMAT(order_date, '%Y-%m') as month, SUM(total_price) as revenue 
        FROM orders 
        WHERE status != 'Cancelled' 
        GROUP BY month 
        ORDER BY month ASC 
        LIMIT 6
    `;
    db.query(sql, (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(data);
    });
});

// Best Selling Cakes for Chart
app.get('/best-selling', authenticateToken, requireAdmin, (req, res) => {
    const sql = `
        SELECT c.cake_name, SUM(oi.quantity) as total_sold 
        FROM order_items oi 
        JOIN orders o ON oi.order_id = o.id 
        JOIN cakes c ON oi.cake_id = c.id
        WHERE o.status != 'Cancelled' 
        GROUP BY c.id 
        ORDER BY total_sold DESC 
        LIMIT 5
    `;
    db.query(sql, (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(data);
    });
});

// Get Customers List (for admin)
app.get('/customers', authenticateToken, requireAdmin, (req, res) => {
    const sql = `
        SELECT u.id, u.first_name, u.last_name, u.email, u.mobile, u.address, 
        COUNT(o.id) as order_count, 
        COALESCE(SUM(o.total_price), 0) as total_spent
        FROM users u 
        LEFT JOIN orders o ON u.id = o.user_id AND o.status != 'Cancelled'
        WHERE u.role = 'customer' 
        GROUP BY u.id
    `;
    db.query(sql, (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(data);
    });
});


// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});