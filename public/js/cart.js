// ===== CART PAGE JAVASCRIPT =====
let cartItems = [];
let cartTotal = 0;

// ===== DOM ELEMENTS =====
const cartElements = {
    cartItemsContainer: document.getElementById('cartItemsContainer'),
    cartTotal: document.getElementById('cartTotal'),
    cartCount: document.getElementById('cartCount'),
    checkoutBtn: document.getElementById('checkoutBtn'),
    loading: document.getElementById('loading'),
    errorMessage: document.getElementById('errorMessage'),
    emptyCart: document.getElementById('emptyCart')
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
});

async function loadCart() {
    try {
        showLoading();
        
        const response = await fetch('http://localhost:3000/api/cart');
        const data = await response.json();
        
        if (data.success) {
            cartItems = data.data.items;
            cartTotal = data.data.total;
            
            renderCart();
            updateCartSummary();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showError('Failed to load cart: ' + error.message);
    } finally {
        hideLoading();
    }
}

function renderCart() {
    if (!cartElements.cartItemsContainer) return;
    
    if (cartItems.length === 0) {
        cartElements.cartItemsContainer.innerHTML = '';
        if (cartElements.emptyCart) {
            cartElements.emptyCart.style.display = 'block';
        }
        if (cartElements.checkoutBtn) {
            cartElements.checkoutBtn.style.display = 'none';
        }
        return;
    }
    
    if (cartElements.emptyCart) {
        cartElements.emptyCart.style.display = 'none';
    }
    if (cartElements.checkoutBtn) {
        cartElements.checkoutBtn.style.display = 'block';
    }
    
    cartElements.cartItemsContainer.innerHTML = cartItems.map(item => `
        <div class="cart-item fade-in" data-product-id="${item.productId}">
            <img src="${item.product.image}" alt="${item.product.name}" class="cart-item-image">
            
            <div class="cart-item-info">
                <h3 class="cart-item-name">${item.product.name}</h3>
                <p class="cart-item-price">₹${item.product.price.toLocaleString('en-IN')}</p>
                <p class="product-category">${item.product.category}</p>
            </div>
            
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateQuantity('${item.productId}', -1)">-</button>
                <span class="quantity-display">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity('${item.productId}', 1)">+</button>
            </div>
            
            <div style="text-align: right; margin-right: 1rem;">
                <strong>₹${(item.product.price * item.quantity).toLocaleString('en-IN')}</strong>
            </div>
            
            <button class="remove-btn" onclick="removeFromCart('${item.productId}')">
                🗑️ Remove
            </button>
        </div>
    `).join('');
}

function updateCartSummary() {
    if (cartElements.cartTotal) {
        cartElements.cartTotal.textContent = `₹${cartTotal.toLocaleString('en-IN')}`;
    }
    
    if (cartElements.cartCount) {
        const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
        cartElements.cartCount.textContent = `${itemCount} item${itemCount !== 1 ? 's' : ''}`;
    }
}

async function updateQuantity(productId, change) {
    try {
        const item = cartItems.find(item => item.productId === productId);
        if (!item) return;
        
        const newQuantity = item.quantity + change;
        if (newQuantity < 1) {
            await removeFromCart(productId);
            return;
        }
        
        showLoading();
        
        const response = await fetch('http://localhost:3000/api/cart/update', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                productId: productId,
                quantity: newQuantity
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Update local data
            item.quantity = newQuantity;
            cartTotal = cartItems.reduce((total, item) => 
                total + (item.product.price * item.quantity), 0
            );
            
            // Update localStorage to sync with main page
            const localStorageCart = cartItems.map(item => ({
                productId: item.productId,
                quantity: item.quantity
            }));
            localStorage.setItem('cart', JSON.stringify(localStorageCart));
            
            renderCart();
            updateCartSummary();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showError('Failed to update quantity: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function removeFromCart(productId) {
    if (!confirm('Are you sure you want to remove this item?')) return;
    
    try {
        showLoading();
        
        const response = await fetch(`http://localhost:3000/api/cart/remove/${productId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Update local data
            cartItems = cartItems.filter(item => item.productId !== productId);
            cartTotal = cartItems.reduce((total, item) => 
                total + (item.product.price * item.quantity), 0
            );
            
            // Update localStorage to sync with main page
            const localStorageCart = cartItems.map(item => ({
                productId: item.productId,
                quantity: item.quantity
            }));
            localStorage.setItem('cart', JSON.stringify(localStorageCart));
            
            renderCart();
            updateCartSummary();
            showSuccess('Item removed from cart');
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showError('Failed to remove item: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function clearCart() {
    if (!confirm('Are you sure you want to clear your entire cart?')) return;
    
    try {
        showLoading();
        
        const response = await fetch('http://localhost:3000/api/cart/clear', {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            cartItems = [];
            cartTotal = 0;
            
            // Update localStorage to sync with main page
            localStorage.setItem('cart', JSON.stringify([]));
            
            renderCart();
            updateCartSummary();
            showSuccess('Cart cleared');
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showError('Failed to clear cart: ' + error.message);
    } finally {
        hideLoading();
    }
}

function proceedToCheckout() {
    if (cartItems.length === 0) {
        showError('Your cart is empty');
        return;
    }
    window.location.href = 'checkout.html';
}

// ===== UI HELPERS =====
function showLoading() {
    if (cartElements.loading) {
        cartElements.loading.style.display = 'block';
    }
}

function hideLoading() {
    if (cartElements.loading) {
        cartElements.loading.style.display = 'none';
    }
}

function showError(message) {
    if (cartElements.errorMessage) {
        cartElements.errorMessage.textContent = message;
        cartElements.errorMessage.style.display = 'block';
        setTimeout(() => {
            cartElements.errorMessage.style.display = 'none';
        }, 5000);
    } else {
        alert(message);
    }
}

function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

// ===== EXPORT FUNCTIONS FOR GLOBAL USE =====
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.clearCart = clearCart;
window.proceedToCheckout = proceedToCheckout;
