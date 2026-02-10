// ===== CHECKOUT PAGE JAVASCRIPT =====
let cartData = null;

// ===== DOM ELEMENTS =====
const checkoutElements = {
    checkoutForm: document.getElementById('checkoutForm'),
    orderSummary: document.getElementById('orderSummary'),
    loading: document.getElementById('loading'),
    errorMessage: document.getElementById('errorMessage'),
    successMessage: document.getElementById('successMessage')
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    loadCartSummary();
    setupFormValidation();
});

async function loadCartSummary() {
    try {
        showLoading();
        
        const response = await fetch('http://localhost:3000/api/cart');
        const data = await response.json();
        
        if (data.success) {
            cartData = data.data;
            renderOrderSummary();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showError('Failed to load cart: ' + error.message);
        // Redirect to cart if there's an error
        setTimeout(() => {
            window.location.href = 'cart.html';
        }, 2000);
    } finally {
        hideLoading();
    }
}

function renderOrderSummary() {
    if (!checkoutElements.orderSummary || !cartData) return;
    
    checkoutElements.orderSummary.innerHTML = `
        <h3>Order Summary</h3>
        <div style="margin-top: 1rem;">
            ${cartData.items.map(item => `
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--border-color);">
                    <div>
                        <strong>${item.product.name}</strong><br>
                        <small>Quantity: ${item.quantity} × ₹${item.product.price.toLocaleString('en-IN')}</small>
                    </div>
                    <strong>₹${(item.product.price * item.quantity).toLocaleString('en-IN')}</strong>
                </div>
            `).join('')}
            
            <div style="display: flex; justify-content: space-between; margin-top: 1rem; padding-top: 1rem; border-top: 2px solid var(--primary-color);">
                <h3>Total Amount:</h3>
                <h3 style="color: var(--primary-color);">₹${cartData.total.toLocaleString('en-IN')}</h3>
            </div>
        </div>
    `;
}

function setupFormValidation() {
    if (!checkoutElements.checkoutForm) return;
    
    checkoutElements.checkoutForm.addEventListener('submit', handleCheckout);
    
    // Real-time validation
    const inputs = checkoutElements.checkoutForm.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
            if (input.classList.contains('error')) {
                validateField(input);
            }
        });
    });
}

function validateField(field) {
    const fieldName = field.name;
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    // Remove previous error
    field.classList.remove('error');
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    switch (fieldName) {
        case 'name':
            if (value.length < 3) {
                isValid = false;
                errorMessage = 'Name must be at least 3 characters long';
            }
            break;
            
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address';
            }
            break;
            
        case 'phone':
            const phoneRegex = /^[6-9]\d{9}$/;
            if (!phoneRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid 10-digit mobile number';
            }
            break;
            
        case 'address':
            if (value.length < 10) {
                isValid = false;
                errorMessage = 'Address must be at least 10 characters long';
            }
            break;
            
        case 'paymentMethod':
            if (!value) {
                isValid = false;
                errorMessage = 'Please select a payment method';
            }
            break;
    }
    
    if (!isValid) {
        field.classList.add('error');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.style.color = '#e74c3c';
        errorDiv.style.fontSize = '0.8rem';
        errorDiv.style.marginTop = '0.25rem';
        errorDiv.textContent = errorMessage;
        field.parentNode.appendChild(errorDiv);
    }
    
    return isValid;
}

async function handleCheckout(event) {
    event.preventDefault();
    
    if (!cartData || cartData.items.length === 0) {
        showError('Your cart is empty');
        return;
    }
    
    // Validate all fields
    const inputs = checkoutElements.checkoutForm.querySelectorAll('input, select');
    let isFormValid = true;
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isFormValid = false;
        }
    });
    
    if (!isFormValid) {
        showError('Please fix the errors in the form');
        return;
    }
    
    try {
        showLoading();
        
        // Collect form data
        const formData = new FormData(checkoutElements.checkoutForm);
        const customerInfo = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            address: formData.get('address')
        };
        
        const paymentMethod = formData.get('paymentMethod');
        
        // Place order
        const response = await fetch('http://localhost:3000/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                customerInfo,
                paymentMethod
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store order data for success page
            localStorage.setItem('lastOrder', JSON.stringify(data.data));
            
            // Redirect to success page
            window.location.href = 'order-success.html';
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showError('Failed to place order: ' + error.message);
    } finally {
        hideLoading();
    }
}

// ===== UI HELPERS =====
function showLoading() {
    if (checkoutElements.loading) {
        checkoutElements.loading.style.display = 'block';
    }
    // Disable form during submission
    if (checkoutElements.checkoutForm) {
        const submitBtn = checkoutElements.checkoutForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Processing...';
        }
    }
}

function hideLoading() {
    if (checkoutElements.loading) {
        checkoutElements.loading.style.display = 'none';
    }
    // Re-enable form
    if (checkoutElements.checkoutForm) {
        const submitBtn = checkoutElements.checkoutForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Place Order';
        }
    }
}

function showError(message) {
    if (checkoutElements.errorMessage) {
        checkoutElements.errorMessage.textContent = message;
        checkoutElements.errorMessage.style.display = 'block';
        setTimeout(() => {
            checkoutElements.errorMessage.style.display = 'none';
        }, 5000);
    } else {
        alert(message);
    }
}

function showSuccess(message) {
    if (checkoutElements.successMessage) {
        checkoutElements.successMessage.textContent = message;
        checkoutElements.successMessage.style.display = 'block';
        setTimeout(() => {
            checkoutElements.successMessage.style.display = 'none';
        }, 5000);
    }
}
