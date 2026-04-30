// App-wide functionality

// Check authentication on protected pages
function checkAuth() {
    const publicPages = ['index.html', 'login.html', 'register.html', 'products.html', 'product-details.html', 'forgot-password.html', 'reset-password.html'];
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    if (!publicPages.includes(currentPage) && !api.isAuthenticated()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// ── SIDEBAR MANAGEMENT ──
function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggleMobile = document.getElementById('sidebarToggleMobile');
    const sidebarClose = document.getElementById('sidebarClose');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const sidebarMenu = document.getElementById('sidebarMenu');

    if (!sidebar || !sidebarMenu) return;

    // Toggle sidebar
    if (sidebarToggleMobile) {
        sidebarToggleMobile.addEventListener('click', function() {
            sidebar.classList.toggle('open');
            sidebarOverlay.classList.toggle('active');
            document.body.classList.toggle('sidebar-active');
        });
    }

    // Close sidebar
    if (sidebarClose) {
        sidebarClose.addEventListener('click', function() {
            sidebar.classList.remove('open');
            sidebarOverlay.classList.remove('active');
            document.body.classList.remove('sidebar-active');
        });
    }

    // Close on overlay click
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', function() {
            sidebar.classList.remove('open');
            sidebarOverlay.classList.remove('active');
            document.body.classList.remove('sidebar-active');
        });
    }

    // Close when clicking links
    sidebarMenu.addEventListener('click', function(e) {
        if (e.target.classList.contains('sidebar-link')) {
            sidebar.classList.remove('open');
            sidebarOverlay.classList.remove('active');
            document.body.classList.remove('sidebar-active');
        }
    });
}

function updateSidebar() {
    const sidebarMenu = document.getElementById('sidebarMenu');
    if (!sidebarMenu) return;

    const user = api.getUser();
    
    if (user) {
        // Authenticated menu
        let cartHtml = '';
        if (user.role === 'customer') {
            const cartCount = typeof cart !== 'undefined' ? cart.getCount() : 0;
            cartHtml = '<li><a href="cart.html" class="sidebar-link">🛒 Cart <span class="cart-count" id="sidebarCartCount">' + cartCount + '</span></a></li>';
        }
        
        sidebarMenu.innerHTML = 
            '<li><a href="index.html" class="sidebar-link">Home</a></li>' +
            '<li><a href="products.html" class="sidebar-link">Products</a></li>' +
            '<li><a href="dashboard.html" class="sidebar-link">Dashboard</a></li>' +
            (user.role === 'customer' ? '<li><a href="orders.html" class="sidebar-link">My Orders</a></li>' : '') +
            (user.role === 'fishermen' ? '<li><a href="my-products.html" class="sidebar-link">My Products</a></li>' : '') +
            (user.role === 'fishermen' ? '<li><a href="seller-orders.html" class="sidebar-link">Orders</a></li>' : '') +
            (user.role === 'fishermen' ? '<li><a href="seller-gcash.html" class="sidebar-link">GCash</a></li>' : '') +
            (user.role === 'fishermen' ? '<li><a href="my-earnings.html" class="sidebar-link">Earnings</a></li>' : '') +
            (user.role === 'admin' ? '<li><a href="admin-commissions.html" class="sidebar-link">Commissions</a></li>' : '') +
            (user.role === 'admin' ? '<li><a href="admin-users.html" class="sidebar-link">Users</a></li>' : '') +
            (user.role === 'admin' ? '<li><a href="admin-gcash.html" class="sidebar-link">💳 GCash</a></li>' : '') +
            (user.role === 'sub_admin' ? '<li><a href="subadmin-fishermen.html" class="sidebar-link">My Fishermen</a></li>' : '') +
            (user.role === 'sub_admin' ? '<li><a href="subadmin-orders.html" class="sidebar-link">Orders</a></li>' : '') +
            (user.role === 'sub_admin' ? '<li><a href="subadmin-products.html" class="sidebar-link">Products</a></li>' : '') +
            cartHtml +
            '<li><a href="#" class="sidebar-link logout">Logout</a></li>';

        // Attach logout handler
        const logoutEl = sidebarMenu.querySelector('.logout');
        if (logoutEl) {
            logoutEl.addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
    } else {
        // Public menu
        sidebarMenu.innerHTML = 
            '<li><a href="index.html" class="sidebar-link">Home</a></li>' +
            '<li><a href="products.html" class="sidebar-link">Products</a></li>' +
            '<li><a href="login.html" class="sidebar-link">Login</a></li>' +
            '<li><a href="register.html" class="sidebar-link">Register</a></li>';
    }

    // Highlight active page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const links = sidebarMenu.querySelectorAll('.sidebar-link');
    links.forEach(function(link) {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });

    // Also update navbar if using both
    updateNavigation();
}

// ── Toast Notification System ──
function initToastContainer() {
    if (!document.querySelector('.toast-container')) {
        const container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
}

function showToast(message, type) {
    type = type || 'info';
    initToastContainer();
    const container = document.querySelector('.toast-container');
    const icons = { success: '✅', danger: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.innerHTML = '<span class="toast-icon">' + (icons[type] || icons.info) + '</span>' +
        '<span>' + message + '</span>' +
        '<button class="toast-close" onclick="this.parentElement.remove()">✕</button>';
    container.appendChild(toast);
    setTimeout(function() { if (toast.parentElement) toast.remove(); }, 4500);
}

// Enhanced showAlert — also shows toast
function showAlert(message, type) {
    type = type || 'info';
    // Show toast
    showToast(message, type);
    // Also show inline alert if container exists
    var alertContainer = document.getElementById('alert-container');
    if (alertContainer) {
        var icons = { success: '✅', danger: '❌', warning: '⚠️', info: 'ℹ️' };
        alertContainer.innerHTML = '<div class="alert alert-' + type + '">' +
            '<span>' + (icons[type] || '') + '</span> ' + message + '</div>';
        setTimeout(function() { alertContainer.innerHTML = ''; }, 5000);
    }
}

// ── Mobile Hamburger Menu ──
function initMobileMenu() {
    const navbar = document.querySelector('.navbar-container');
    const navMenu = document.getElementById('navbarMenu');
    if (!navbar || !navMenu) return;

    // Add toggle button if not present
    if (!navbar.querySelector('.navbar-toggle')) {
        const toggle = document.createElement('button');
        toggle.className = 'navbar-toggle';
        toggle.id = 'navToggle';
        toggle.innerHTML = '☰';
        toggle.setAttribute('aria-label', 'Toggle menu');
        navbar.appendChild(toggle);
    }

    const toggle = document.getElementById('navToggle');
    if (toggle) {
        toggle.addEventListener('click', function() {
            navMenu.classList.toggle('open');
            toggle.innerHTML = navMenu.classList.contains('open') ? '✕' : '☰';
        });
    }

    // Close menu when clicking a link
    navMenu.addEventListener('click', function(e) {
        if (e.target.classList.contains('navbar-link')) {
            navMenu.classList.remove('open');
            if (toggle) toggle.innerHTML = '☰';
        }
    });
}

// Update navigation menu based on auth status
function updateNavigation() {
    const navMenu = document.getElementById('navbarMenu');
    if (!navMenu) return;

    const user = api.getUser();
    
    if (user) {
        // Authenticated menu
        let cartHtml = '';
        if (user.role === 'customer') {
            const cartCount = typeof cart !== 'undefined' ? cart.getCount() : 0;
            cartHtml = '<li><a href="cart.html" class="navbar-link cart-icon">🛒 Cart <span class="cart-count" id="cartCount">' + cartCount + '</span></a></li>';
        }
        
        navMenu.innerHTML = 
            '<li><a href="index.html" class="navbar-link">Home</a></li>' +
            '<li><a href="products.html" class="navbar-link">Products</a></li>' +
            '<li><a href="dashboard.html" class="navbar-link">Dashboard</a></li>' +
            (user.role === 'customer' ? '<li><a href="orders.html" class="navbar-link">My Orders</a></li>' : '') +
            (user.role === 'fishermen' ? '<li><a href="my-products.html" class="navbar-link">My Products</a></li>' : '') +
            (user.role === 'fishermen' ? '<li><a href="seller-orders.html" class="navbar-link">Orders</a></li>' : '') +
            (user.role === 'fishermen' ? '<li><a href="seller-gcash.html" class="navbar-link">GCash</a></li>' : '') +
            (user.role === 'fishermen' ? '<li><a href="my-earnings.html" class="navbar-link">Earnings</a></li>' : '') +
            (user.role === 'admin' ? '<li><a href="admin-commissions.html" class="navbar-link">Commissions</a></li>' : '') +
            (user.role === 'admin' ? '<li><a href="admin-users.html" class="navbar-link">Users</a></li>' : '') +
            (user.role === 'admin' ? '<li><a href="admin-gcash.html" class="navbar-link">💳 GCash</a></li>' : '') +
            (user.role === 'sub_admin' ? '<li><a href="subadmin-fishermen.html" class="navbar-link">My Fishermen</a></li>' : '') +
            (user.role === 'sub_admin' ? '<li><a href="subadmin-orders.html" class="navbar-link">Orders</a></li>' : '') +
            (user.role === 'sub_admin' ? '<li><a href="subadmin-products.html" class="navbar-link">Products</a></li>' : '') +
            cartHtml +
            '<li><a href="#" class="navbar-link logout-link">Logout</a></li>';

        // Attach logout handler
        const logoutEl = navMenu.querySelector('.logout-link');
        if (logoutEl) {
            logoutEl.addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
    } else {
        // Public menu
        navMenu.innerHTML = 
            '<li><a href="index.html" class="navbar-link">Home</a></li>' +
            '<li><a href="products.html" class="navbar-link">Products</a></li>' +
            '<li><a href="login.html" class="navbar-link">Login</a></li>' +
            '<li><a href="register.html" class="navbar-link">Register</a></li>';
    }

    // Highlight active page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const links = navMenu.querySelectorAll('.navbar-link');
    links.forEach(function(link) {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
}

// Format currency
function formatCurrency(amount) {
    return '₱' + parseFloat(amount).toFixed(2);
}

// Format date
function formatDate(dateString) {
    var date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Get status badge HTML
function getStatusBadge(status) {
    var statusClasses = {
        'available': 'badge-success',
        'sold': 'badge-secondary',
        'reserved': 'badge-warning',
        'pending': 'badge-warning',
        'confirmed': 'badge-info',
        'processing': 'badge-info',
        'shipped': 'badge-primary',
        'delivered': 'badge-success',
        'cancelled': 'badge-danger',
        'active': 'badge-success',
        'inactive': 'badge-secondary',
        'suspended': 'badge-danger'
    };

    var badgeClass = statusClasses[status] || 'badge-secondary';
    return '<span class="badge ' + badgeClass + '">' + status + '</span>';
}

// Global logout
function logout() {
    try {
        if (typeof api !== 'undefined' && api.clearAuth) {
            api.clearAuth();
        } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
        updateNavigation();
        showToast('Logged out successfully', 'success');
        setTimeout(function() {
            window.location.href = 'login.html';
        }, 400);
    } catch (err) {
        console.error('Logout error:', err);
        window.location.href = 'login.html';
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    updateNavigation();
    updateSidebar();
    initSidebar();
    initMobileMenu();
    initToastContainer();
});
