const mysql = require('mysql2');
const bcrypt = require('bcryptjs');

// Database configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: ''
};

const connection = mysql.createConnection(dbConfig);

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL server:', err.message);
        console.log('Please ensure your local MySQL server is running and the credentials in init_db.js are correct.');
        process.exit(1);
    }
    console.log('Connected to MySQL server.');

    // 1. Create database
    connection.query('CREATE DATABASE IF NOT EXISTS sweet_bliss_db', (err) => {
        if (err) {
            console.error('Error creating database:', err.message);
            connection.end();
            process.exit(1);
        }
        console.log('Database sweet_bliss_db verified.');

        // Switch to the newly created database
        connection.query('USE sweet_bliss_db', async (err) => {
            if (err) {
                console.error('Error selecting database:', err.message);
                connection.end();
                process.exit(1);
            }

            try {
                // Drop existing tables to ensure clean schema update
                console.log('Dropping existing tables if any...');
                await queryAsync('SET FOREIGN_KEY_CHECKS = 0');
                await queryAsync('DROP TABLE IF EXISTS reviews');
                await queryAsync('DROP TABLE IF EXISTS order_items');
                await queryAsync('DROP TABLE IF EXISTS orders');
                await queryAsync('DROP TABLE IF EXISTS cakes');
                await queryAsync('DROP TABLE IF EXISTS categories');
                await queryAsync('DROP TABLE IF EXISTS users');
                await queryAsync('SET FOREIGN_KEY_CHECKS = 1');
                console.log('Old tables dropped.');

                // 2. Create tables
                await createTables();
                
                // 3. Seed data
                await seedData();
                
                console.log('Database initialization completed successfully!');
            } catch (error) {
                console.error('Error during initialization:', error.message);
            } finally {
                connection.end();
            }
        });
    });
});

function queryAsync(sql, params = []) {
    return new Promise((resolve, reject) => {
        connection.query(sql, params, (err, results) => {
            if (err) return reject(err);
            resolve(results);
        });
    });
}

async function createTables() {
    console.log('Creating tables...');

    // Users table
    await queryAsync(`
        CREATE TABLE users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            first_name VARCHAR(50) NOT NULL,
            last_name VARCHAR(50) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            mobile VARCHAR(20),
            role VARCHAR(20) DEFAULT 'customer',
            address TEXT,
            security_question VARCHAR(255),
            security_answer VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('- Created "users" table.');

    // Categories table
    await queryAsync(`
        CREATE TABLE categories (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(50) UNIQUE NOT NULL
        )
    `);
    console.log('- Created "categories" table.');

    // Cakes table
    await queryAsync(`
        CREATE TABLE cakes (
            id INT AUTO_INCREMENT PRIMARY KEY,
            cake_code VARCHAR(50) UNIQUE NOT NULL,
            cake_name VARCHAR(100) NOT NULL,
            cake_type VARCHAR(50) NOT NULL,
            price DECIMAL(10,2) NOT NULL,
            size VARCHAR(50),
            flavor VARCHAR(50),
            stock INT DEFAULT 0,
            image_url TEXT,
            description TEXT,
            is_available BOOLEAN DEFAULT TRUE
        )
    `);
    console.log('- Created "cakes" table.');

    // Orders table
    await queryAsync(`
        CREATE TABLE orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            status VARCHAR(50) DEFAULT 'Pending',
            total_price DECIMAL(10,2) NOT NULL,
            payment_method VARCHAR(50) DEFAULT 'COD',
            payment_status VARCHAR(50) DEFAULT 'Pending',
            address TEXT,
            city VARCHAR(100),
            delivery_fee DECIMAL(10,2) DEFAULT 0.00,
            special_instructions TEXT,
            custom_text TEXT,
            cake_size VARCHAR(50),
            flavor VARCHAR(50),
            reference_image LONGTEXT,
            delivery_date VARCHAR(50),
            cancellation_status VARCHAR(50) DEFAULT 'None',
            cancellation_reason TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);
    console.log('- Created "orders" table.');

    // Order items table
    await queryAsync(`
        CREATE TABLE order_items (
            id INT AUTO_INCREMENT PRIMARY KEY,
            order_id INT NOT NULL,
            cake_id INT NOT NULL,
            quantity INT NOT NULL,
            price DECIMAL(10,2) NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
            FOREIGN KEY (cake_id) REFERENCES cakes(id) ON DELETE CASCADE
        )
    `);
    console.log('- Created "order_items" table.');

    // Reviews table
    await queryAsync(`
        CREATE TABLE reviews (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            cake_id INT NOT NULL,
            rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
            comment TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (cake_id) REFERENCES cakes(id) ON DELETE CASCADE
        )
    `);
    console.log('- Created "reviews" table.');
}

async function seedData() {
    console.log('Seeding initial data...');

    // 1. Seed Categories
    const categories = [
        'Standard Cakes', 'Cupcakes', 'Wedding Cakes', 'Birthday Cakes', 
        'Kids Cakes', 'Special Birthday Cakes', 'Anniversary Cakes', 
        'Gender Reveal Cakes', 'Brownies'
    ];

    for (const cat of categories) {
        await queryAsync('INSERT INTO categories (name) VALUES (?)', [cat]);
    }
    console.log('- Seeding categories done.');

    // 2. Seed Admin & Customer
    const adminPasswordHash = await bcrypt.hash('admin123', 10);
    const customerPasswordHash = await bcrypt.hash('customer123', 10);

    // Insert Admin
    await queryAsync(`
        INSERT INTO users (first_name, last_name, email, password, mobile, role, address, security_question, security_answer) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
        'SweetBliss', 'Admin', 'admin@sweetbliss.com', adminPasswordHash, 
        '0771234567', 'admin', 'Sweet Bliss Main Headquarters, Colombo 03',
        'What is your favorite color?', 'pink'
    ]);

    // Insert Customer
    await queryAsync(`
        INSERT INTO users (first_name, last_name, email, password, mobile, role, address, security_question, security_answer) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
        'John', 'Doe', 'customer@gmail.com', customerPasswordHash, 
        '0777654321', 'customer', '123, Galle Road, Colombo 04',
        'What is your pet name?', 'cupcake'
    ]);
    console.log('- Seeding default users done (admin: admin@sweetbliss.com / admin123, customer: customer@gmail.com / customer123).');

    // 3. Seed Cakes
    const defaultCakes = [
        {
            code: 'C-001',
            name: 'Chocolate Truffle Cake',
            type: 'Standard Cakes',
            price: 4500.00,
            size: '1kg',
            flavor: 'Chocolate',
            stock: 15,
            image_url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
            description: 'Rich and creamy chocolate truffle cake layered with dark chocolate ganache and chocolate cake sponge. Perfect for chocolate lovers!'
        },
        {
            code: 'C-002',
            name: 'Classic Black Forest Cake',
            type: 'Standard Cakes',
            price: 3800.00,
            size: '1kg',
            flavor: 'Chocolate',
            stock: 12,
            image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
            description: 'Traditional Black Forest cake made with chocolate sponge, whipped cream, and sour cherries, shaved dark chocolate on top.'
        },
        {
            code: 'C-003',
            name: 'Ooey Gooey Choco Lava Cake',
            type: 'Standard Cakes',
            price: 650.00,
            size: 'S',
            flavor: 'Chocolate',
            stock: 25,
            image_url: 'https://images.unsplash.com/photo-1602351447937-745cb720612f?auto=format&fit=crop&w=600&q=80',
            description: 'Delicious hot chocolate lava cake with a molten chocolate center that flows when cut open.'
        },
        {
            code: 'C-004',
            name: 'Premium Ferrero Rocher Cake',
            type: 'Birthday Cakes',
            price: 5800.00,
            size: '1.5kg',
            flavor: 'Chocolate',
            stock: 8,
            image_url: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=600&q=80',
            description: 'Delectable hazelnut cake layered with hazelnut cream, crushed Ferrero Rocher chocolates, and chocolate drip.'
        },
        {
            code: 'C-005',
            name: 'Royal White Wedding Cake',
            type: 'Wedding Cakes',
            price: 35000.00,
            size: '3kg',
            flavor: 'Vanilla',
            stock: 3,
            image_url: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=80',
            description: 'A beautiful two-tier wedding cake decorated with elegant white royal icing, vanilla bean frosting, and edible white pearls.'
        },
        {
            code: 'C-006',
            name: 'Elegant Floral Wedding Cake',
            type: 'Wedding Cakes',
            price: 42000.00,
            size: '3kg',
            flavor: 'Ribbon',
            stock: 2,
            image_url: 'https://images.unsplash.com/photo-1525257023410-c4c274d008a4?auto=format&fit=crop&w=600&q=80',
            description: 'Stunning multi-tiered cake decorated with delicate fresh flowers and soft pink ribbon swirl frosting.'
        },
        {
            code: 'C-007',
            name: 'Luxury Gold Tier Cake',
            type: 'Wedding Cakes',
            price: 55000.00,
            size: '5kg',
            flavor: 'Vanilla',
            stock: 2,
            image_url: 'https://images.unsplash.com/photo-1516685018646-549198525c1b?auto=format&fit=crop&w=600&q=80',
            description: 'A masterpiece wedding cake featuring edible 24k gold foil accents, sophisticated textured details, and vanilla cream layers.'
        },
        {
            code: 'C-008',
            name: 'Elegant Minimalist Wedding Cake',
            type: 'Wedding Cakes',
            price: 28000.00,
            size: '2.5kg',
            flavor: 'Chocolate',
            stock: 4,
            image_url: 'https://images.unsplash.com/photo-1623428187969-5da2d87f0bc1?auto=format&fit=crop&w=600&q=80',
            description: 'Sleek, modern minimalist wedding cake with chocolate frosting, clean lines, and simple white floral details.'
        },
        {
            code: 'C-009',
            name: 'Classic Vanilla Cupcake',
            type: 'Cupcakes',
            price: 250.00,
            size: 'S',
            flavor: 'Vanilla',
            stock: 50,
            image_url: 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=80',
            description: 'Soft vanilla cupcake topped with a classic swirl of creamy vanilla buttercream and colorful sprinkles.'
        },
        {
            code: 'C-010',
            name: 'Creamy Chocolate Cupcake',
            type: 'Cupcakes',
            price: 280.00,
            size: 'S',
            flavor: 'Chocolate',
            stock: 40,
            image_url: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=600&q=80',
            description: 'Rich chocolate cupcake topped with a smooth chocolate fudge icing and chocolate chips.'
        },
        {
            code: 'C-011',
            name: 'Velvety Red Velvet Cupcake',
            type: 'Cupcakes',
            price: 300.00,
            size: 'S',
            flavor: 'Red Velvet',
            stock: 35,
            image_url: 'https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&w=600&q=80',
            description: 'Traditional red velvet cupcake topped with smooth, tangy cream cheese frosting.'
        },
        {
            code: 'C-012',
            name: 'Fresh Strawberry Cake',
            type: 'Standard Cakes',
            price: 4200.00,
            size: '1kg',
            flavor: 'Strawberry',
            stock: 10,
            image_url: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80',
            description: 'Sweet and fruity strawberry sponge cake filled with fresh sliced strawberries and whipped strawberry cream.'
        },
        {
            code: 'C-013',
            name: 'Wild Blueberry Cake',
            type: 'Standard Cakes',
            price: 4600.00,
            size: '1kg',
            flavor: 'Blueberry',
            stock: 8,
            image_url: 'https://images.unsplash.com/photo-1534766555764-ce878a5e3a2b?auto=format&fit=crop&w=600&q=80',
            description: 'Delightful cake featuring a tangy wild blueberry filling, vanilla cake base, and cream frosting.'
        },
        {
            code: 'C-014',
            name: 'Tropical Pineapple Cake',
            type: 'Standard Cakes',
            price: 3900.00,
            size: '1kg',
            flavor: 'Pineapple',
            stock: 12,
            image_url: 'https://images.unsplash.com/photo-1557925923-cd4648e21187?auto=format&fit=crop&w=600&q=80',
            description: 'Refreshing pineapple sponge cake with crushed pineapple layers and topped with maraschino cherries.'
        },
        {
            code: 'C-015',
            name: 'Cute Pastel Bento Cake',
            type: 'Birthday Cakes',
            price: 1500.00,
            size: '0.5kg',
            flavor: 'Vanilla',
            stock: 18,
            image_url: 'https://images.unsplash.com/photo-1550617931-e17a7b70dce2?auto=format&fit=crop&w=600&q=80',
            description: 'Adorable Korean-style mini bento cake in soft pastel piping, perfect for small celebrations.'
        },
        {
            code: 'C-016',
            name: 'Minimalist Aesthetic Bento Cake',
            type: 'Birthday Cakes',
            price: 1650.00,
            size: '0.5kg',
            flavor: 'Chocolate',
            stock: 15,
            image_url: 'https://images.unsplash.com/photo-1614707267537-b85acf00c4b8?auto=format&fit=crop&w=600&q=80',
            description: 'Chic minimalist bento cake with solid background frosting and neat hand-piped lettering.'
        }
    ];

    for (const cake of defaultCakes) {
        await queryAsync(`
            INSERT INTO cakes (cake_code, cake_name, cake_type, price, size, flavor, stock, image_url, description, is_available) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            cake.code, cake.name, cake.type, cake.price, cake.size, 
            cake.flavor, cake.stock, cake.image_url, cake.description, true
        ]);
    }
    console.log('- Seeding default cakes catalog done.');
}
