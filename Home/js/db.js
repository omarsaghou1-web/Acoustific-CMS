// db.js - Database configuratie voor Hostinger
const mysql = require('mysql2/promise');

// Database configuratie
const dbConfig = {
    host: process.env.DB_HOST || 'steelblue-mongoose-405673.hostingsite.com',
    user: process.env.DB_USER || 'u998818261_acousticf_ad',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'u998818261_acousticf_db',
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ssl: {
        rejectUnauthorized: false  // Voor Hostinger SSL
    }
};

// Maak connection pool
const pool = mysql.createPool(dbConfig);

// Test de connectie
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully!');
        console.log('   Host:', dbConfig.host);
        console.log('   Database:', dbConfig.database);
        connection.release();
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        return false;
    }
}

// Functie om order op te slaan
async function saveOrder(orderData) {
    try {
        const query = `
            INSERT INTO orders (
                order_id, customer_name, customer_email, customer_phone,
                customer_type, company_name, street_name, house_number,
                city, postal_code, country, order_items, subtotal,
                shipping_cost, shipping_method, vat, total,
                discount_code, discount_amount, payment_method, payment_intent_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        // Maak volledig adres van street + houseNumber
        const fullStreet = orderData.customer.address.street || '';
        const houseNumber = orderData.customer.address.houseNumber || '';
        
        const values = [
            orderData.orderId,
            orderData.customer.fullName,
            orderData.customer.email,
            orderData.customer.phone,
            orderData.customer.customerType || 'private',
            orderData.customer.companyName || null,
            fullStreet,
            houseNumber,
            orderData.customer.address.city,
            orderData.customer.address.postalCode,
            orderData.customer.address.country,
            JSON.stringify(orderData.order.items),
            orderData.order.subtotal,
            orderData.order.shipping,
            orderData.order.shippingMethod,
            orderData.order.vat,
            orderData.order.total,
            orderData.order.discount?.code || null,
            orderData.order.discount?.amount || null,
            orderData.paymentMethod,
            orderData.paymentIntentId || null
        ];
        
        const [result] = await pool.execute(query, values);
        console.log(`✅ Order saved to database! ID: ${result.insertId}`);
        return { success: true, id: result.insertId };
        
    } catch (error) {
        console.error('❌ Database error:', error);
        return { success: false, error: error.message };
    }
}

// Functie om orders op te halen
async function getOrders(limit = 50) {
    try {
        const [rows] = await pool.execute(`
            SELECT id, order_id, customer_name, customer_email, 
                   customer_type, company_name, total, payment_method, order_date
            FROM orders 
            ORDER BY order_date DESC 
            LIMIT ?
        `, [limit]);
        return { success: true, orders: rows };
    } catch (error) {
        console.error('❌ Database error:', error);
        return { success: false, error: error.message };
    }
}

// Functie om order op te zoeken op email
async function getOrderByEmail(email) {
    try {
        const [rows] = await pool.execute(`
            SELECT * FROM orders 
            WHERE customer_email = ? 
            ORDER BY order_date DESC
        `, [email]);
        return { success: true, orders: rows };
    } catch (error) {
        console.error('❌ Database error:', error);
        return { success: false, error: error.message };
    }
}

// Functie om order op te zoeken op order ID
async function getOrderByOrderId(orderId) {
    try {
        const [rows] = await pool.execute(`
            SELECT * FROM orders WHERE order_id = ?
        `, [orderId]);
        return { success: true, order: rows[0] || null };
    } catch (error) {
        console.error('❌ Database error:', error);
        return { success: false, error: error.message };
    }
}

module.exports = {
    pool,
    testConnection,
    saveOrder,
    getOrders,
    getOrderByEmail,
    getOrderByOrderId
};