// Dashboard functionality

async function loadDashboard() {
    const user = api.getUser();
    
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // Update welcome message
    document.getElementById('welcomeMessage').textContent = `Welcome back, ${user.full_name || user.username}!`;
    document.getElementById('userRole').textContent = `Role: ${user.role.charAt(0).toUpperCase() + user.role.slice(1)}`;

    // Show appropriate dashboard based on role
    if (user.role === 'admin') {
        document.getElementById('adminDashboard').classList.remove('hidden');
        await loadAdminDashboard();
    } else if (user.role === 'sub_admin') {
        document.getElementById('subAdminDashboard').classList.remove('hidden');
        await loadSubAdminDashboard();
    } else if (user.role === 'fishermen') {
        document.getElementById('fishermenDashboard').classList.remove('hidden');
        await loadFishermenDashboard();
    } else if (user.role === 'customer') {
        document.getElementById('customerDashboard').classList.remove('hidden');
        await loadCustomerDashboard();
    }
}

// Admin Dashboard
async function loadAdminDashboard() {
    try {
        const [stats, commStats] = await Promise.all([
            api.get('/admin/dashboard/stats'),
            api.get('/admin/commissions/stats').catch(() => null)
        ]);
        
        if (stats.success) {
            const data = stats.stats;
            
            document.getElementById('totalUsers').textContent = 
                (data.total_customers || 0) + (data.total_fishermen || 0);
            document.getElementById('totalProducts').textContent = data.total_products || 0;
            document.getElementById('totalOrders').textContent = data.orders?.total_orders || 0;
            
            // Show commission earnings instead of raw revenue
            if (commStats && commStats.success) {
                document.getElementById('totalRevenue').textContent = 
                    formatCurrency(commStats.stats?.total_commission || 0);
            } else {
                document.getElementById('totalRevenue').textContent = 
                    formatCurrency(data.transactions?.total_revenue || 0);
            }
        }
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
    }
}

// Fishermen Dashboard
async function loadFishermenDashboard() {
    try {
        const products = await api.get('/products/seller/my-products');
        
        if (products.success) {
            const myProducts = products.products || [];
            document.getElementById('myProducts').textContent = myProducts.length;
            
            const soldProducts = myProducts.filter(p => p.status === 'sold').length;
            document.getElementById('productsSold').textContent = soldProducts;

            // Display products list
            const productsList = document.getElementById('myProductsList');
            
            if (myProducts.length > 0) {
                productsList.innerHTML = `
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Price</th>
                                    <th>Quantity</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${myProducts.map(product => `
                                    <tr>
                                        <td>${product.name}</td>
                                        <td>${formatCurrency(product.price)}</td>
                                        <td>${product.quantity} ${product.unit}</td>
                                        <td>${getStatusBadge(product.status)}</td>
                                        <td>
                                            <button class="btn btn-primary btn-sm" onclick="window.location.href='edit-product.html?id=${product.id}'">Edit</button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            } else {
                productsList.innerHTML = '<p class="text-gray text-center">No products yet. Add your first product!</p>';
            }

            // Load seller earnings
            try {
                const earningsStats = await api.get('/orders/seller/my-earnings/stats');
                if (earningsStats.success) {
                    document.getElementById('sellerEarnings').textContent = formatCurrency(earningsStats.stats?.total_earnings || 0);
                }
                const earningsRes = await api.get('/orders/seller/my-earnings');
                const earningsContainer = document.getElementById('sellerEarningsList');
                if (earningsRes.success && earningsRes.commissions && earningsRes.commissions.length > 0) {
                    earningsContainer.innerHTML = `
                        <div class="table-container">
                            <table class="data-table">
                                <thead>
                                    <tr><th>Order</th><th>Sale</th><th>Your Earnings</th><th>Fee</th><th>Status</th></tr>
                                </thead>
                                <tbody>
                                    ${earningsRes.commissions.slice(0, 5).map(c => `
                                        <tr>
                                            <td>${c.order_number || '#' + c.order_id}</td>
                                            <td>${formatCurrency(c.order_total)}</td>
                                            <td style="color: #059669; font-weight: 700;">${formatCurrency(c.seller_amount)}</td>
                                            <td style="color: var(--gray);">${formatCurrency(c.commission_amount)}</td>
                                            <td>${c.status === 'settled' ? '<span class="badge badge-success">Settled</span>' : '<span class="badge badge-warning">Pending</span>'}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    `;
                } else {
                    earningsContainer.innerHTML = '<p class="text-gray text-center">No earnings yet. Earnings appear when orders are completed.</p>';
                }
            } catch (e) {
                console.warn('Could not load seller earnings:', e);
                const earningsContainer = document.getElementById('sellerEarningsList');
                if (earningsContainer) earningsContainer.innerHTML = '<p class="text-gray text-center">Could not load earnings data.</p>';
            }

            // Load seller orders (recent)
            try {
                const ordersRes = await api.get('/orders/seller/orders');
                const ordersContainer = document.getElementById('sellerOrdersList');
                if (ordersRes.success && ordersRes.orders && ordersRes.orders.length > 0) {
                    const recentOrders = ordersRes.orders.slice(0, 5);
                    ordersContainer.innerHTML = `
                        <div class="table-container">
                            <table class="data-table">
                                <thead>
                                    <tr><th>Order #</th><th>Customer</th><th>Total</th><th>Status</th><th>Actions</th></tr>
                                </thead>
                                <tbody>
                                    ${recentOrders.map(o => `
                                        <tr>
                                            <td><strong>#${o.id}</strong></td>
                                            <td>${o.customer_name || 'Customer'}</td>
                                            <td>${formatCurrency(o.total_amount)}</td>
                                            <td>${getStatusBadge(o.status)}</td>
                                            <td><a href="seller-orders.html" class="btn btn-sm btn-primary">Manage</a></td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    `;
                } else {
                    ordersContainer.innerHTML = '<p class="text-gray text-center">No customer orders yet.</p>';
                }
            } catch (e) {
                console.warn('Could not load seller orders:', e);
                const ordersContainer = document.getElementById('sellerOrdersList');
                if (ordersContainer) ordersContainer.innerHTML = '<p class="text-gray text-center">Could not load orders.</p>';
            }


        }
    } catch (error) {
        console.error('Error loading fishermen dashboard:', error);
    }
}

// Customer Dashboard
async function loadCustomerDashboard() {
    try {
        const orders = await api.get('/orders/my-orders');
        
        if (orders.success) {
            const myOrders = orders.orders || [];
            document.getElementById('myOrders').textContent = myOrders.length;
            
            const pending = myOrders.filter(o => o.status === 'pending').length;
            document.getElementById('pendingOrders').textContent = pending;

            // Display orders list
            const ordersList = document.getElementById('myOrdersList');
            
            if (myOrders.length > 0) {
                ordersList.innerHTML = `
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Order #</th>
                                    <th>Date</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${myOrders.slice(0, 5).map(order => `
                                    <tr>
                                        <td>${order.order_number}</td>
                                        <td>${formatDate(order.created_at)}</td>
                                        <td>${formatCurrency(order.total_amount)}</td>
                                        <td>${getStatusBadge(order.status)}</td>
                                        <td>
                                            <button class="btn btn-primary btn-sm" onclick="window.location.href='order-details.html?id=${order.id}'">View</button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            } else {
                ordersList.innerHTML = '<p class="text-gray text-center">No orders yet. Start shopping!</p>';
            }
        }

        await loadBuyerRequests();
    } catch (error) {
        console.error('Error loading customer dashboard:', error);
    }
}

async function loadBuyerRequests() {
    const listEl = document.getElementById('buyerRequestsList');
    if (!listEl) return;

    try {
        const res = await api.get('/product-requests/buyer');
        if (!res.success) throw new Error(res.message || 'Failed to load requests');

        const requests = res.requests || [];
        if (!requests.length) {
            listEl.innerHTML = '<p class="text-gray text-center">No product requests yet.</p>';
            return;
        }

        const approvedCount = requests.filter(r => r.status === 'approved').length;
        if (approvedCount > 0) {
            showToast('You have ' + approvedCount + ' approved product request(s).', 'success');
        }

        listEl.innerHTML = '<div class="buyer-requests">' + requests.map(r => {
            const statusClass = r.status === 'approved' ? 'approved' : (r.status === 'rejected' ? 'rejected' : 'pending');
            const date = new Date(r.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
            const noteHtml = r.note ? '<div class="buyer-request-note">Note: ' + escHtml(r.note) + '</div>' : '';

            return '<div class="buyer-request-row">' +
                '<div class="buyer-request-info">' +
                    '<div class="buyer-request-title">' + escHtml(r.product_name || 'Product') + ' · ' + r.requested_qty + ' ' + (r.unit || '') + '</div>' +
                    '<div class="buyer-request-meta">Seller: ' + escHtml(r.seller_name || 'Seller') + ' · ' + date + '</div>' +
                    noteHtml +
                '</div>' +
                '<span class="buyer-request-status ' + statusClass + '">' + r.status + '</span>' +
            '</div>';
        }).join('') + '</div>';
    } catch (error) {
        listEl.innerHTML = '<p class="text-danger text-center">' + escHtml(error.message || 'Could not load product requests.') + '</p>';
    }
}

function escHtml(s) {
    const d = document.createElement('div');
    d.textContent = s == null ? '' : String(s);
    return d.innerHTML;
}

// Sub-Admin Dashboard
async function loadSubAdminDashboard() {
    try {
        const [statsRes, fishermenRes] = await Promise.all([
            api.get('/sub-admin/dashboard/stats'),
            api.get('/sub-admin/fishermen')
        ]);

        if (statsRes.success) {
            const s = statsRes.stats;
            document.getElementById('saFishermen').textContent = s.total_fishermen || 0;
            document.getElementById('saProducts').textContent = s.total_products || 0;
            document.getElementById('saOrders').textContent = s.total_orders || 0;
            document.getElementById('saCommission').textContent = formatCurrency(s.total_commission || 0);
        }

        const listEl = document.getElementById('saFishermenList');
        if (fishermenRes.success && fishermenRes.fishermen && fishermenRes.fishermen.length > 0) {
            listEl.innerHTML = `
                <div class="table-container">
                    <table class="data-table">
                        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th></tr></thead>
                        <tbody>
                            ${fishermenRes.fishermen.slice(0, 5).map(f => `
                                <tr>
                                    <td>${f.full_name || f.username}</td>
                                    <td>${f.email}</td>
                                    <td>${f.phone || '-'}</td>
                                    <td>${getStatusBadge(f.status)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        } else {
            listEl.innerHTML = '<p class="text-gray text-center">No fishermen assigned to you yet.</p>';
        }
    } catch (error) {
        console.error('Error loading sub-admin dashboard:', error);
    }
}

// Load dashboard when page loads
if (document.getElementById('welcomeMessage')) {
    loadDashboard();
}
