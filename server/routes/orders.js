const express = require('express');
const router = express.Router();
const orderModel = require('../models/orders');
const cartModel = require('../models/cart');
const productModel = require('../models/products');

// GET all orders
router.get('/', (req, res) => {
    try {
        const orders = orderModel.getOrders();
        res.json({
            success: true,
            data: orders.orders,
            count: orders.orders.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching orders',
            error: error.message
        });
    }
});

// GET order by ID
router.get('/:orderId', (req, res) => {
    try {
        const order = orderModel.getOrderById(req.params.orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }
        res.json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching order',
            error: error.message
        });
    }
});

// POST create new order
router.post('/', (req, res) => {
    try {
        const { customerInfo, paymentMethod } = req.body;
        
        if (!customerInfo || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: 'Customer information and payment method are required'
            });
        }
        
        // Get current cart
        const cart = cartModel.getCart();
        const products = productModel.getProducts();
        
        if (cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart is empty'
            });
        }
        
        // Enrich cart items with product details
        const orderItems = cart.items.map(item => {
            const product = products.find(p => p.id === item.productId);
            return {
                productId: item.productId,
                name: product.name,
                price: product.price,
                quantity: item.quantity,
                subtotal: product.price * item.quantity
            };
        });
        
        // Calculate total
        const totalAmount = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
        
        // Create order
        const orderData = {
            customerInfo,
            paymentMethod,
            items: orderItems,
            totalAmount
        };
        
        const newOrder = orderModel.createOrder(orderData);
        
        // Clear cart after order is placed
        cartModel.clearCart();
        
        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: newOrder
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error placing order',
            error: error.message
        });
    }
});

module.exports = router;
