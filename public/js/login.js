// ===== LOGIN PAGE JAVASCRIPT =====
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = 'account.html';
        return;
    }
    
    // Setup form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});

async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const remember = document.querySelector('input[name="remember"]').checked;
    
    // Basic validation
    if (!email || !password) {
        showError('Please fill in all fields');
        return;
    }
    
    if (!isValidEmail(email)) {
        showError('Please enter a valid email address');
        return;
    }
    
    if (password.length < 6) {
        showError('Password must be at least 6 characters long');
        return;
    }
    
    try {
        showLoading();
        
        // Simulate API call (replace with actual API call)
        await simulateLogin(email, password);
        
    } catch (error) {
        showError('Login failed: ' + error.message);
    } finally {
        hideLoading();
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

async function simulateLogin(email, password) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simple demo authentication (in real app, this would be server-side)
    const validCredentials = [
        { email: 'admin@shophub.com', password: 'admin123' },
        { email: 'user@shophub.com', password: 'user123' },
        { email: 'john@example.com', password: 'password123' }
    ];
    
    const isValid = validCredentials.some(cred => 
        cred.email === email && cred.password === password
    );
    
    if (isValid) {
        // Store login state
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userEmail', email);
        localStorage.setItem('userName', email.split('@')[0]);
        
        showSuccess('Login successful! Redirecting...');
        
        // Redirect to account page
        setTimeout(() => {
            window.location.href = 'account.html';
        }, 1500);
    } else {
        throw new Error('Invalid email or password');
    }
}

function showLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'block';
    }
}

function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'none';
    }
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    } else {
        alert(message);
    }
}

function showSuccess(message) {
    const successDiv = document.getElementById('successMessage');
    if (successDiv) {
        successDiv.textContent = message;
        successDiv.style.display = 'block';
        setTimeout(() => {
            successDiv.style.display = 'none';
        }, 3000);
    } else {
        alert(message);
    }
}

// Social login handlers (demo)
document.querySelector('.google-btn')?.addEventListener('click', () => {
    showSuccess('Google login coming soon!');
});

document.querySelector('.facebook-btn')?.addEventListener('click', () => {
    showSuccess('Facebook login coming soon!');
});

document.querySelector('.forgot-password')?.addEventListener('click', (e) => {
    e.preventDefault();
    showSuccess('Password reset email sent!');
});
