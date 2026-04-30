// Shopping Cart Functionality

const cart = {
    // Get cart from localStorage
    getCart() {
        const cartData = localStorage.getItem('aquatrack_cart');
        return cartData ? JSON.parse(cartData) : [];
    },

    // Save cart to localStorage
    saveCart(cartItems) {
        localStorage.setItem('aquatrack_cart', JSON.stringify(cartItems));
        this.updateCartCount();
    },

    // Add item to cart
    addItem(product, quantity = 1) {
        const cartItems = this.getCart();
        const existingItem = cartItems.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cartItems.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: quantity,
                unit: product.unit,
                seller_id: product.seller_id,
                image: product.image
            });
        }

        this.saveCart(cartItems);
        return true;
    },

    // Remove item from cart
    removeItem(productId) {
        let cartItems = this.getCart();
        cartItems = cartItems.filter(item => item.id !== productId);
        this.saveCart(cartItems);
    },

    // Update item quantity
    updateQuantity(productId, quantity) {
        const cartItems = this.getCart();
        const item = cartItems.find(item => item.id === productId);
        
        if (item) {
            item.quantity = quantity;
            if (item.quantity <= 0) {
                this.removeItem(productId);
            } else {
                this.saveCart(cartItems);
            }
        }
    },

    // Clear cart
    clearCart() {
        localStorage.removeItem('aquatrack_cart');
        this.updateCartCount();
    },

    // Get cart total
    getTotal() {
        const cartItems = this.getCart();
        return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    },

    // Get cart count
    getCount() {
        const cartItems = this.getCart();
        return cartItems.reduce((count, item) => count + item.quantity, 0);
    },

    // Update cart count in UI
    updateCartCount() {
        const cartCountElements = document.querySelectorAll('.cart-count');
        const count = this.getCount();
        cartCountElements.forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'inline-block' : 'none';
        });
    }
};

// Initialize cart count on page load
document.addEventListener('DOMContentLoaded', () => {
    cart.updateCartCount();
});

// Global helper: add product to cart by product object or product id
window.addProductToCart = async function(productOrId, quantity = 1) {
    try {
        console.log('[addProductToCart] called with:', productOrId, 'qty:', quantity);
        let product = null;

        if (!productOrId) throw new Error('No product provided');

        if (typeof productOrId === 'object') {
            product = productOrId;
        } else {
            // treat as id
            const id = productOrId;
            console.log('[addProductToCart] fetching product id', id);
            const res = await api.get(`/products/${id}`);
            console.log('[addProductToCart] fetch result', res);
            if (!res || !res.success || !res.product) throw new Error('Product not found');
            product = res.product;
        }

        const productForCart = {
            id: product.id || product.product_id || product._id,
            name: product.name || product.title || 'Unknown Product',
            price: parseFloat(product.price) || 0,
            unit: product.unit || 'pcs',
            seller_id: product.seller_id || product.user_id || null,
            image: product.image || null
        };

        console.log('[addProductToCart] productForCart:', productForCart);
        cart.addItem(productForCart, quantity);

        if (typeof updateNavigation === 'function') updateNavigation();
        if (typeof showAlert === 'function') showAlert(`Added ${quantity} ${productForCart.unit} of ${productForCart.name} to cart!`, 'success');
        return true;
    } catch (err) {
        console.error('addToCart helper error:', err);
        if (typeof showAlert === 'function') showAlert(err.message || 'Failed to add to cart', 'danger');
        return false;
    }
};
