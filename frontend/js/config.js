// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Storage keys
const STORAGE_KEYS = {
    TOKEN: 'aquatrack_token',
    USER: 'aquatrack_user'
};

// Provide a safe global logout stub early so inline handlers won't throw before app scripts load
if (typeof window !== 'undefined' && !window.logout) {
    window.logout = function() {
        try {
            if (typeof api !== 'undefined' && api.clearAuth) {
                api.clearAuth();
            } else {
                localStorage.removeItem('aquatrack_token');
                localStorage.removeItem('aquatrack_user');
            }
        } catch (e) {}
        try { window.location.href = 'login.html'; } catch (e) {}
    };
}
