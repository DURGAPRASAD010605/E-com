// Cart data model - using JSON file for simplicity
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/cart.json');

// Initialize cart file if it doesn't exist
const initializeCart = () => {
    if (!fs.existsSync(dataPath)) {
        fs.writeFileSync(dataPath, JSON.stringify({ items: [] }, null, 2));
    }
};

// Get cart items
const getCart = () => {
    initializeCart();
    try {
        const data = fs.readFileSync(dataPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading cart:', error);
        return { items: [] };
    }
};

// Add item to cart
const addToCart = (productId, quantity = 1) => {
    const cart = getCart();
    const existingItem = cart.items.find(item => item.productId === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.items.push({ productId, quantity });
    }
    
    fs.writeFileSync(dataPath, JSON.stringify(cart, null, 2));
    return cart;
};

// Update cart item quantity
const updateCartItem = (productId, quantity) => {
    const cart = getCart();
    const itemIndex = cart.items.findIndex(item => item.productId === productId);
    
    if (itemIndex !== -1) {
        if (quantity <= 0) {
            cart.items.splice(itemIndex, 1);
        } else {
            cart.items[itemIndex].quantity = quantity;
        }
    }
    
    fs.writeFileSync(dataPath, JSON.stringify(cart, null, 2));
    return cart;
};

// Remove item from cart
const removeFromCart = (productId) => {
    const cart = getCart();
    cart.items = cart.items.filter(item => item.productId !== productId);
    fs.writeFileSync(dataPath, JSON.stringify(cart, null, 2));
    return cart;
};

// Clear cart
const clearCart = () => {
    const cart = { items: [] };
    fs.writeFileSync(dataPath, JSON.stringify(cart, null, 2));
    return cart;
};

module.exports = {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart
};
