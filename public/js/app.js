// ===== DEAL OF THE DAY COUNTDOWN =====
let dealEndTime = new Date().getTime() + (12 * 60 * 60 * 1000) + (45 * 60 * 1000) + (30 * 1000); // 12 hours, 45 minutes, 30 seconds from now

function updateDealTimer() {
    const now = new Date().getTime();
    const distance = dealEndTime - now;
    
    if (distance < 0) {
        // Deal has ended
        const hoursEl = document.querySelector('.timer-value:nth-child(1)');
        const minutesEl = document.querySelector('.timer-value:nth-child(2)');
        const secondsEl = document.querySelector('.timer-value:nth-child(3)');
        
        if (hoursEl) hoursEl.textContent = '00';
        if (minutesEl) minutesEl.textContent = '00';
        if (secondsEl) secondsEl.textContent = '00';
        return;
    }
    
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);
    
    // Update display with leading zeros
    const hoursEl = document.querySelector('.timer-value:nth-child(1)');
    const minutesEl = document.querySelector('.timer-value:nth-child(2)');
    const secondsEl = document.querySelector('.timer-value:nth-child(3)');
    
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
}

// Initialize countdown when page loads
function initializeCountdown() {
    // Start the countdown
    updateDealTimer();
    setInterval(updateDealTimer, 1000); // Update every second
    
    // Update progress bar
    updateDealProgress();
    setInterval(updateDealProgress, 5000); // Update progress every 5 seconds
}

// Check if DOM is already loaded
if (document.readyState === 'loading' || document.readyState === 'interactive') {
    initializeCountdown();
} else {
    document.addEventListener('DOMContentLoaded', initializeCountdown);
}

function updateDealProgress() {
    const now = new Date().getTime();
    const totalDealTime = 12 * 60 * 60 * 1000; // 12 hours in milliseconds
    const elapsed = now - (dealEndTime - totalDealTime);
    const progress = Math.min((elapsed / totalDealTime) * 100, 100);
    
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
        progressBar.style.width = progress + '%';
    }
}

// ===== FIRST VISIT SPLASH SCREEN =====
function checkFirstVisit() {
    const hasVisited = localStorage.getItem('hasVisitedAnon');
    if (!hasVisited) {
        // First visit - redirect to splash screen
        localStorage.setItem('hasVisitedAnon', 'true');
        window.location.href = 'splash.html';
        return true;
    }
    return false;
}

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
        // Check if first visit
        if (checkFirstVisit()) {
            return; // Will redirect to splash screen
        }
        
        // Load theme preference
        loadTheme();
        
        // Load cart from localStorage
        loadCartFromStorage();
        
        // Setup event listeners
        setupEventListeners();
        
        // Load products
        await loadProducts();
        
        // Update cart badge
        updateCartBadge();
        
        // Initialize countdown
        initializeCountdown();
        
        console.log('App initialized successfully');
    } catch (error) {
        showError('Failed to initialize app: ' + error.message);
    }
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Search functionality
    if (elements.searchInput) {
        elements.searchInput.addEventListener('input', handleSearch);
        elements.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }
    
    // Search button functionality
    const searchBtn = document.querySelector('.search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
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
    const searchTerm = elements.searchInput.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        filteredProducts = [...products];
    } else {
        filteredProducts = products.filter(product => {
            const name = product.name.toLowerCase();
            const category = product.category.toLowerCase();
            const description = product.description.toLowerCase();
            const search = searchTerm.toLowerCase();
            
            // Exact match
            if (name.includes(search) || category.includes(search) || description.includes(search)) {
                return true;
            }
            
            // Fuzzy matching for common typos
            const searchVariations = [
                search,
                search.replace(/ll/g, 'l'), // dumbell -> dumbel
                search.replace(/l/g, 'll'), // dumbel -> dumbell
                search.replace(/set/g, 'sets'), // set -> sets
                search.replace(/sets/g, 'set'), // sets -> set
                search.replace(/\s+/g, ''), // remove spaces
                search.replace(/\s+/g, 's'), // space -> s
            ];
            
            return searchVariations.some(variation => 
                name.includes(variation) || 
                category.includes(variation) || 
                description.includes(variation)
            );
        });
    }
    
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

// New function to handle mega menu category filtering
function filterByCategory(category) {
    filteredProducts = products.filter(product => 
        product.category.toLowerCase() === category.toLowerCase()
    );
    
    applyCurrentSort();
    renderProducts(filteredProducts);
    
    // Update the category filter dropdown
    if (elements.categoryFilter) {
        elements.categoryFilter.value = category;
    }
    
    // Scroll to products section
    const productsSection = document.querySelector('.main-area');
    if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
    }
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
window.filterByCategory = filterByCategory;
