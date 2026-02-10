// Product data model - using JSON file for simplicity in competition
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/products.json');

// Read products from JSON file
const getProducts = () => {
    try {
        const data = fs.readFileSync(dataPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading products:', error);
        return [];
    }
};

// Get product by ID
const getProductById = (id) => {
    const products = getProducts();
    return products.find(product => product.id === id);
};

// Get products by category
const getProductsByCategory = (category) => {
    const products = getProducts();
    return products.filter(product => product.category.toLowerCase() === category.toLowerCase());
};

module.exports = {
    getProducts,
    getProductById,
    getProductsByCategory
};
