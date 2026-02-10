// Orders data model - using JSON file for simplicity
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/orders.json');

// Initialize orders file if it doesn't exist
const initializeOrders = () => {
    if (!fs.existsSync(dataPath)) {
        fs.writeFileSync(dataPath, JSON.stringify({ orders: [] }, null, 2));
    }
};

// Get all orders
const getOrders = () => {
    initializeOrders();
    try {
        const data = fs.readFileSync(dataPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading orders:', error);
        return { orders: [] };
    }
};

// Create new order
const createOrder = (orderData) => {
    const orders = getOrders();
    const orderId = 'ORD' + Date.now() + Math.floor(Math.random() * 1000);
    
    const newOrder = {
        orderId,
        ...orderData,
        date: new Date().toISOString(),
        status: 'pending'
    };
    
    orders.orders.push(newOrder);
    fs.writeFileSync(dataPath, JSON.stringify(orders, null, 2));
    
    return newOrder;
};

// Get order by ID
const getOrderById = (orderId) => {
    const orders = getOrders();
    return orders.orders.find(order => order.orderId === orderId);
};

module.exports = {
    getOrders,
    createOrder,
    getOrderById
};
