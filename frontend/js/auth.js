// Authentication Functions

// Handle Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const response = await api.post('/auth/login', {
                email,
                password
            });

            if (response.success) {
                // Store auth data
                api.setAuth(response.token, response.user);
                
                showAlert('Login successful! Redirecting...', 'success');
                
                // Redirect based on role
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                showAlert(response.message || 'Login failed', 'danger');
            }
        } catch (error) {
            showAlert(error.message || 'Login failed', 'danger');
        }
    });
}

// Handle Registration
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const role = document.getElementById('role').value;
        const full_name = document.getElementById('full_name').value;
        const phone = document.getElementById('phone').value;
        const password = document.getElementById('password').value;
        const confirm_password = document.getElementById('confirm_password').value;

        // Validate passwords match
        if (password !== confirm_password) {
            showAlert('Passwords do not match', 'danger');
            return;
        }

        // Validate role selection
        if (!role) {
            showAlert('Please select a role', 'danger');
            return;
        }

        try {
            // Build address from location dropdowns if available
            let address = '';
            const locStreet = document.getElementById('loc_street');
            const locBrgy = document.getElementById('loc_barangay');
            const locCity = document.getElementById('loc_city');
            const locProv = document.getElementById('loc_province');
            const locReg = document.getElementById('loc_region');
            if (locReg) {
                const parts = [];
                if (locStreet && locStreet.value.trim()) parts.push(locStreet.value.trim());
                if (locBrgy && locBrgy.value && locBrgy.selectedOptions[0]) parts.push(locBrgy.selectedOptions[0].textContent);
                if (locCity && locCity.value && locCity.selectedOptions[0]) parts.push(locCity.selectedOptions[0].textContent);
                if (locProv && locProv.value && locProv.selectedOptions[0]) parts.push(locProv.selectedOptions[0].textContent);
                if (locReg && locReg.value && locReg.selectedOptions[0]) parts.push(locReg.selectedOptions[0].textContent);
                address = parts.join(', ');
            }

            const response = await api.post('/auth/register', {
                username,
                email,
                role,
                full_name,
                phone,
                password,
                address
            });

            if (response.success) {
                // Store auth data
                api.setAuth(response.token, response.user);
                
                showAlert('Registration successful! Redirecting...', 'success');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                showAlert(response.message || 'Registration failed', 'danger');
            }
        } catch (error) {
            showAlert(error.message || 'Registration failed', 'danger');
        }
    });
}

// Logout function
function logout() {
    api.clearAuth();
    showAlert('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 500);
}
