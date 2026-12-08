// cart.js - Central cart functionality for all pages
const AcoustificCart = {
    // Initialize cart
    init: function() {
        this.checkStorage();
        this.updateCartCount();
        this.setupEventListeners();
    },
    
    // Check welke storage beschikbaar is
    checkStorage: function() {
        this.storageType = 'local';
        try {
            localStorage.setItem('test', 'test');
            localStorage.removeItem('test');
            console.log('✅ localStorage werkt');
        } catch (e) {
            console.warn('⚠️ localStorage niet beschikbaar, gebruik sessionStorage');
            this.storageType = 'session';
            try {
                sessionStorage.setItem('test', 'test');
                sessionStorage.removeItem('test');
            } catch (e2) {
                console.warn('⚠️ sessionStorage ook niet beschikbaar, gebruik fallback');
                this.storageType = 'memory';
                this.memoryCart = [];
            }
        }
    },
    
    // Get cart from storage
    getCart: function() {
        if (this.storageType === 'memory') {
            return this.memoryCart || [];
        }
        try {
            const storage = this.storageType === 'local' ? localStorage : sessionStorage;
            const cart = storage.getItem('acoustificCart');
            return cart ? JSON.parse(cart) : [];
        } catch (e) {
            console.warn('Fout bij ophalen cart:', e);
            return [];
        }
    },
    
    // Save cart to storage
    saveCart: function(cart) {
        if (this.storageType === 'memory') {
            this.memoryCart = cart;
            this.updateCartCount();
            return;
        }
        try {
            const storage = this.storageType === 'local' ? localStorage : sessionStorage;
            storage.setItem('acoustificCart', JSON.stringify(cart));
        } catch (e) {
            console.warn('Fout bij opslaan cart:', e);
            this.storageType = 'memory';
            this.memoryCart = cart;
        }
        this.updateCartCount();
    },
    
    // Add product to cart
    addToCart: function(product) {
        let cart = this.getCart();
        const existingItemIndex = cart.findIndex(item => 
            item.id === product.id && 
            item.color === product.color && 
            item.wood === product.wood &&
            item.size === product.size
        );
        
        if (existingItemIndex !== -1) {
            cart[existingItemIndex].quantity += product.quantity;
        } else {
            product.cartItemId = Date.now() + '-' + Math.random().toString(36).substr(2, 9);
            cart.push(product);
        }
        
        this.saveCart(cart);
        this.showNotification(`${product.name} toegevoegd aan winkelwagen!`);
        return true;
    },
    
    // Remove item from cart
    removeFromCart: function(cartItemId) {
        let cart = this.getCart();
        cart = cart.filter(item => item.cartItemId !== cartItemId);
        this.saveCart(cart);
        this.updateCartCount();
    },
    
    // Update item quantity
    updateQuantity: function(cartItemId, newQuantity) {
        let cart = this.getCart();
        const item = cart.find(item => item.cartItemId === cartItemId);
        if (item) {
            item.quantity = Math.max(1, newQuantity);
            this.saveCart(cart);
        }
    },
    
    // Clear entire cart
    clearCart: function() {
        if (this.storageType === 'memory') {
            this.memoryCart = [];
        } else {
            try {
                const storage = this.storageType === 'local' ? localStorage : sessionStorage;
                storage.removeItem('acoustificCart');
            } catch (e) {
                console.warn('Fout bij clearen cart:', e);
            }
        }
        this.updateCartCount();
    },
    
    // Get total items count
    getTotalItems: function() {
        const cart = this.getCart();
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    },
    
    // Get cart total price
    getTotalPrice: function() {
        const cart = this.getCart();
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    
    // Update cart count in navigation
    updateCartCount: function() {
        try {
            const totalItems = this.getTotalItems();
            document.querySelectorAll('.cart-count').forEach(element => {
                element.textContent = totalItems;
            });
            const navCartCount = document.getElementById('navCartCount');
            if (navCartCount) navCartCount.textContent = totalItems;
        } catch (e) {
            console.warn('Fout bij updaten cart count:', e);
        }
    },
    
    // Show notification
    showNotification: function(message, type = 'success') {
        const existingNotification = document.getElementById('acoustificNotification');
        if (existingNotification) existingNotification.remove();
        
        const notification = document.createElement('div');
        notification.id = 'acoustificNotification';
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#D4AF37' : '#FF4444'};
            color: ${type === 'success' ? '#0A0A0A' : '#FFFFFF'};
            padding: 1rem 2rem;
            border-radius: 40px;
            font-weight: 600;
            z-index: 9999;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            pointer-events: none;
            border: 2px solid ${type === 'success' ? '#0A0A0A' : '#D4AF37'};
            max-width: 300px;
        `;
        document.body.appendChild(notification);
        notification.textContent = message;
        
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },
    
    // Setup event listeners
    setupEventListeners: function() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('[data-add-to-cart]')) {
                const button = e.target.closest('[data-add-to-cart]');
                const productData = {
                    id: button.dataset.productId,
                    name: button.dataset.productName,
                    price: parseFloat(button.dataset.productPrice),
                    category: button.dataset.productCategory || 'General',
                    quantity: parseInt(button.dataset.productQuantity) || 1,
                    color: button.dataset.productColor || 'Default',
                    wood: button.dataset.productWood || 'Standard',
                    size: button.dataset.productSize || 'Standard',
                    image: button.dataset.productImage || 'fa-cube'
                };
                this.addToCart(productData);
            }
        });
        
        window.addEventListener('storage', (e) => {
            if (e.key === 'acoustificCart') this.updateCartCount();
        });
    },
    
    // Debug functie
    debug: function() {
        console.log('=== CART DEBUG ===');
        console.log('Storage type:', this.storageType);
        console.log('Cart items:', this.getCart());
        console.log('Total items:', this.getTotalItems());
        console.log('Total price: €', this.getTotalPrice());
    },
    
    // ========== ORDER OPSLAG FUNCTIES ==========
    
    saveOrderBeforePayment: function(customerData, orderData, paymentIntentId) {
        const completeOrder = {
            orderId: 'AC-' + Date.now().toString().slice(-8) + '-' + Math.random().toString(36).substr(2, 4).toUpperCase(),
            formattedDate: new Date().toLocaleString('nl-NL', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            }),
            customer: customerData,
            order: orderData,
            paymentIntentId: paymentIntentId,
            paymentMethod: 'card',
            savedAt: new Date().toISOString()
        };
        
        try {
            localStorage.setItem('pendingOrder', JSON.stringify(completeOrder));
            sessionStorage.setItem('pendingOrder', JSON.stringify(completeOrder));
            if (paymentIntentId) {
                localStorage.setItem('pendingOrder_' + paymentIntentId, JSON.stringify(completeOrder));
            }
            console.log('✅ ORDER OPGESLAGEN! Order ID:', completeOrder.orderId);
            return completeOrder;
        } catch(e) {
            console.error('❌ Fout bij opslaan order:', e);
            return null;
        }
    },
    
    getPendingOrder: function(paymentIntentId) {
        try {
            if (paymentIntentId) {
                const raw = localStorage.getItem('pendingOrder_' + paymentIntentId);
                if (raw) return JSON.parse(raw);
            }
            const raw = localStorage.getItem('pendingOrder');
            if (raw) return JSON.parse(raw);
            const rawSession = sessionStorage.getItem('pendingOrder');
            if (rawSession) return JSON.parse(rawSession);
            return null;
        } catch(e) {
            console.error('Fout bij ophalen order:', e);
            return null;
        }
    },
    
    clearPendingOrder: function(paymentIntentId) {
        try {
            if (paymentIntentId) localStorage.removeItem('pendingOrder_' + paymentIntentId);
            localStorage.removeItem('pendingOrder');
            sessionStorage.removeItem('pendingOrder');
        } catch(e) {
            console.error('Fout bij verwijderen order:', e);
        }
    },
    
    // ========== STRIPE BETALING ==========
    
    getStripeKey: async function() {
        try {
            const response = await fetch('/api/stripe-key');
            const data = await response.json();
            return data.key;
        } catch (error) {
            console.error('Error getting Stripe key:', error);
            return null;
        }
    },
    
    loadStripeScript: function() {
        return new Promise((resolve, reject) => {
            if (typeof Stripe !== 'undefined') {
                resolve();
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://js.stripe.com/v3/';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    AcoustificCart.init();
});

window.AcoustificCart = AcoustificCart;