const express = require('express');
const router = express.Router();
const productModel = require('../models/products');

// GET all products
router.get('/', (req, res) => {
    try {
        const products = productModel.getProducts();
        res.json({
            success: true,
            data: products,
            count: products.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: error.message
        });
    }
});

// GET product by ID
router.get('/:id', (req, res) => {
    try {
        const product = productModel.getProductById(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching product',
            error: error.message
        });
    }
});

// GET products by category
router.get('/category/:category', (req, res) => {
    try {
        const products = productModel.getProductsByCategory(req.params.category);
        res.json({
            success: true,
            data: products,
            count: products.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching products by category',
            error: error.message
        });
    }
});

module.exports = router;
