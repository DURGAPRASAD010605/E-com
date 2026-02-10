const express = require('express');
const router = express.Router();
const cartModel = require('../models/cart');
const productModel = require('../models/products');

// GET cart items with product details
router.get('/', (req, res) => {
    try {
        const cart = cartModel.getCart();
        const products = productModel.getProducts();
        
        // Enrich cart items with product details
        const cartItems = cart.items.map(item => {
            const product = products.find(p => p.id === item.productId);
            return {
                ...item,
                product: product || null
            };
        }).filter(item => item.product !== null);
        
        // Calculate total
        const total = cartItems.reduce((sum, item) => {
            return sum + (item.product.price * item.quantity);
        }, 0);
        
        res.json({
            success: true,
            data: {
                items: cartItems,
                total: total,
                itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching cart',
            error: error.message
        });
    }
});

// POST add item to cart
router.post('/add', (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;
        
        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID is required'
            });
        }
        
        // Check if product exists
        const product = productModel.getProductById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        const cart = cartModel.addToCart(productId, quantity);
        
        res.json({
            success: true,
            message: 'Item added to cart successfully',
            data: cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding item to cart',
            error: error.message
        });
    }
});

// PUT update cart item quantity
router.put('/update', (req, res) => {
    try {
        const { productId, quantity } = req.body;
        
        if (!productId || quantity === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Product ID and quantity are required'
            });
        }
        
        const cart = cartModel.updateCartItem(productId, quantity);
        
        res.json({
            success: true,
            message: 'Cart updated successfully',
            data: cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating cart',
            error: error.message
        });
    }
});

// DELETE remove item from cart
router.delete('/remove/:productId', (req, res) => {
    try {
        const cart = cartModel.removeFromCart(req.params.productId);
        
        res.json({
            success: true,
            message: 'Item removed from cart successfully',
            data: cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error removing item from cart',
            error: error.message
        });
    }
});

// DELETE clear cart
router.delete('/clear', (req, res) => {
    try {
        const cart = cartModel.clearCart();
        
        res.json({
            success: true,
            message: 'Cart cleared successfully',
            data: cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error clearing cart',
            error: error.message
        });
    }
});

module.exports = router;
