// ===== GLOBAL VARIABLES =====
let products = [];
let cart = [];
let filteredProducts = [];

// ===== DOM ELEMENTS =====
const elements = {
    searchInput: document.getElementById('searchInput'),
    categoryFilter: document.getElementById('categoryFilter'),
    sortSelect: document.getElementById('sortSelect'),
    productsGrid: document.getElementById('productsGrid'),
    cartBadge: document.getElementById('cartBadge'),
    themeToggle: document.getElementById('themeToggle'),
    loading: document.getElementById('loading'),
    errorMessage: document.getElementById('errorMessage')
};

// ===== API BASE URL =====
const API_BASE = 'http://localhost:3000/api';

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    try {
        // Load theme preference
        loadTheme();
        
        // Load products
        await loadProducts();
        
        // Load cart from localStorage
        loadCartFromStorage();
        
        // Setup event listeners
        setupEventListeners();
        
        // Render products
        renderProducts(products);
        
        // Update cart badge
        updateCartBadge();
        
        hideLoading();
    } catch (error) {
        showError('Failed to initialize app: ' + error.message);
    }
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Search functionality
    if (elements.searchInput) {
        elements.searchInput.addEventListener('input', handleSearch);
    }
    
    // Filter functionality
    if (elements.categoryFilter) {
        elements.categoryFilter.addEventListener('change', handleFilter);
    }
    
    // Sort functionality
    if (elements.sortSelect) {
        elements.sortSelect.addEventListener('change', handleSort);
    }
    
    // Theme toggle
    if (elements.themeToggle) {
        elements.themeToggle.addEventListener('click', toggleTheme);
    }
}

// ===== PRODUCT OPERATIONS =====
async function loadProducts() {
    try {
        const response = await fetch(`${API_BASE}/products`);
        const data = await response.json();
        
        if (data.success) {
            products = data.data;
            filteredProducts = [...products];
            
            // Populate categories
            populateCategories();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showError('Failed to load products: ' + error.message);
        throw error;
    }
}

function renderProducts(productsToRender) {
    if (!elements.productsGrid) return;
    
    if (productsToRender.length === 0) {
        elements.productsGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">📦</div>
                <div class="empty-state-text">No products found</div>
                <p>Try adjusting your filters or search terms</p>
            </div>
        `;
        return;
    }
    
    elements.productsGrid.innerHTML = productsToRender.map(product => `
        <div class="product-card fade-in" data-product-id="${product.id}">
            <div style="overflow: hidden; height: 200px;">
                <img src="${product.image}" alt="${product.name}" class="product-image">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <span class="product-category">${product.category}</span>
                <div class="product-rating">
                    ${generateStars(product.rating)} ${product.rating}
                </div>
                <div class="product-price">₹${product.price.toLocaleString('en-IN')}</div>
                <button class="add-to-cart-btn" onclick="addToCart('${product.id}')">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;
    
    let stars = '';
    for (let i = 0; i < fullStars; i++) {
        stars += '⭐';
    }
    if (halfStar) {
        stars += '✨';
    }
    for (let i = 0; i < emptyStars; i++) {
        stars += '☆';
    }
    
    return stars;
}

function populateCategories() {
    if (!elements.categoryFilter) return;
    
    const categories = [...new Set(products.map(p => p.category))];
    
    elements.categoryFilter.innerHTML = `
        <option value="">All Categories</option>
        ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
    `;
}

// ===== SEARCH AND FILTER =====
function handleSearch() {
    const searchTerm = elements.searchInput.value.toLowerCase();
    
    filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
    
    applyCurrentSort();
    renderProducts(filteredProducts);
}

function handleFilter() {
    const selectedCategory = elements.categoryFilter.value;
    
    if (selectedCategory === '') {
        filteredProducts = [...products];
    } else {
        filteredProducts = products.filter(product => 
            product.category === selectedCategory
        );
    }
    
    applyCurrentSort();
    renderProducts(filteredProducts);
}

function handleSort() {
    applyCurrentSort();
    renderProducts(filteredProducts);
}

function applyCurrentSort() {
    const sortValue = elements.sortSelect ? elements.sortSelect.value : 'default';
    
    switch (sortValue) {
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            filteredProducts.sort((a, b) => b.rating - a.rating);
            break;
        default:
            filteredProducts.sort((a, b) => a.id.localeCompare(b.id));
    }
}

// ===== CART OPERATIONS =====
async function addToCart(productId) {
    try {
        showLoading();
        
        const response = await fetch(`${API_BASE}/cart/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId, quantity: 1 })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Update local cart
            const existingItem = cart.find(item => item.productId === productId);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({ productId, quantity: 1 });
            }
            
            saveCartToStorage();
            updateCartBadge();
            showSuccess('Product added to cart!');
            
            // Animate button
            const button = document.querySelector(`[data-product-id="${productId}"] .add-to-cart-btn`);
            if (button) {
                button.textContent = '✓ Added';
                button.style.background = '#27ae60';
                setTimeout(() => {
                    button.textContent = 'Add to Cart';
                    button.style.background = '';
                }, 1500);
            }
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showError('Failed to add to cart: ' + error.message);
    } finally {
        hideLoading();
    }
}

function loadCartFromStorage() {
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
        cart = JSON.parse(storedCart);
    }
}

function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartBadge() {
    if (!elements.cartBadge) return;
    
    const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
    elements.cartBadge.textContent = itemCount;
    elements.cartBadge.style.display = itemCount > 0 ? 'flex' : 'none';
}

// ===== THEME MANAGEMENT =====
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        updateThemeIcon(true);
    }
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcon(isDark);
}

function updateThemeIcon(isDark) {
    if (elements.themeToggle) {
        elements.themeToggle.textContent = isDark ? '☀️' : '🌙';
    }
}

// ===== UI HELPERS =====
function showLoading() {
    if (elements.loading) {
        elements.loading.style.display = 'block';
    }
}

function hideLoading() {
    if (elements.loading) {
        elements.loading.style.display = 'none';
    }
}

function showError(message) {
    if (elements.errorMessage) {
        elements.errorMessage.textContent = message;
        elements.errorMessage.style.display = 'block';
        setTimeout(() => {
            elements.errorMessage.style.display = 'none';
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

// ===== NAVIGATION =====
function navigateTo(page) {
    window.location.href = page;
}

// ===== EXPORT FUNCTIONS FOR GLOBAL USE =====
window.addToCart = addToCart;
window.navigateTo = navigateTo;
