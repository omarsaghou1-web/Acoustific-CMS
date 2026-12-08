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
        this.storageType = 'local'; // default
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
            // Fallback naar memory
            this.storageType = 'memory';
            this.memoryCart = cart;
        }
        
        this.updateCartCount();
    },
    
    // Add product to cart
    addToCart: function(product) {
        let cart = this.getCart();
        
        // Check if product with same options exists
        const existingItemIndex = cart.findIndex(item => 
            item.id === product.id && 
            item.color === product.color && 
            item.wood === product.wood &&
            item.size === product.size
        );
        
        if (existingItemIndex !== -1) {
            // Update quantity if product exists
            cart[existingItemIndex].quantity += product.quantity;
        } else {
            // Add new item with unique ID
            product.cartItemId = Date.now() + '-' + Math.random().toString(36).substr(2, 9);
            cart.push(product);
        }
        
        this.saveCart(cart);
        this.showNotification(`${product.name} added to cart!`);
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
            const cartCountElements = document.querySelectorAll('.cart-count');
            
            cartCountElements.forEach(element => {
                element.textContent = totalItems;
            });
            
            // Also update any other cart count displays
            const navCartCount = document.getElementById('navCartCount');
            if (navCartCount) {
                navCartCount.textContent = totalItems;
            }
        } catch (e) {
            console.warn('Fout bij updaten cart count:', e);
        }
    },
    
    // Show notification
    showNotification: function(message, type = 'success') {
        // Remove existing notification
        const existingNotification = document.getElementById('acoustificNotification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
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
            word-wrap: break-word;
        `;
        document.body.appendChild(notification);
        
        notification.textContent = message;
        
        // Animate in
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Animate out after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    },
    
    // Setup event listeners
    setupEventListeners: function() {
        // Add to cart buttons can be handled with data attributes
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
        
        // Luister naar storage events (voor synchronisatie tussen tabs)
        window.addEventListener('storage', (e) => {
            if (e.key === 'acoustificCart') {
                this.updateCartCount();
            }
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
    
    // ===== NIEUWE BETALINGSFUNCTIES =====
    
    // Verwerk betaling
    processPayment: async function(paymentMethod, customerData) {
        try {
            const cart = this.getCart();
            const total = this.getTotalPrice();
            const shipping = 12.95; // Haal dit uit je shipping selector
            
            // 1. Maak payment intent op backend
            const response = await fetch('/api/create-payment-intent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: total + shipping,
                    currency: 'eur',
                    customerEmail: customerData.email,
                    items: cart.map(item => ({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity
                    }))
                })
            });
            
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            const { clientSecret, paymentIntentId } = await response.json();
            
            // 2. Laad Stripe
            const stripeKey = await this.getStripeKey();
            if (!stripeKey) {
                throw new Error('Kon Stripe key niet laden');
            }
            
            // 3. Gebruik Stripe om betaling af te handelen
            // Opmerking: Je moet Stripe.js laden in je HTML
            if (typeof Stripe === 'undefined') {
                await this.loadStripeScript();
            }
            
            const stripe = Stripe(stripeKey);
            
            const { error } = await stripe.confirmPayment({
                elements: this.stripeElements,
                confirmParams: {
                    return_url: window.location.origin + '/order-confirmation.html',
                },
                redirect: 'if_required'
            });
            
            if (error) {
                this.showNotification(error.message, 'error');
                return false;
            }
            
            // 4. Bevestig betaling
            const confirmResponse = await fetch('/api/confirm-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paymentIntentId })
            });
            
            const result = await confirmResponse.json();
            
            if (result.success) {
                this.showNotification('Betaling gelukt! Je ontvangt een bevestigingsmail.', 'success');
                this.clearCart();
                return true;
            } else {
                this.showNotification('Betaling nog niet voltooid', 'error');
                return false;
            }
        } catch (error) {
            console.error('Payment error:', error);
            this.showNotification('Er is een fout opgetreden bij de betaling', 'error');
            return false;
        }
    },
    
    // Haal Stripe public key op
    getStripeKey: async function() {
        try {
            const response = await fetch('/api/stripe-key');
            if (!response.ok) {
                throw new Error('Kon Stripe key niet ophalen');
            }
            const { publishableKey } = await response.json();
            return publishableKey;
        } catch (error) {
            console.error('Error getting Stripe key:', error);
            return null;
        }
    },
    
    // Laad Stripe.js script dynamisch (als het nog niet geladen is)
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
    },
    
    // Set Stripe elements (roep dit aan vanuit je checkout)
    setStripeElements: function(elements) {
        this.stripeElements = elements;
    },
    
    // Voor iDEAL betalingen (specifiek)
    processIdealPayment: async function(customerData, bank) {
        try {
            const cart = this.getCart();
            const total = this.getTotalPrice();
            const shipping = 12.95;
            
            const response = await fetch('/api/create-ideal-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: total + shipping,
                    bank: bank,
                    customerEmail: customerData.email,
                    items: cart
                })
            });
            
            const { clientSecret } = await response.json();
            
            const stripeKey = await this.getStripeKey();
            const stripe = Stripe(stripeKey);
            
            const { error } = await stripe.confirmIdealPayment(clientSecret);
            
            if (error) {
                this.showNotification(error.message, 'error');
                return false;
            }
            
            return true;
        } catch (error) {
            console.error('iDEAL payment error:', error);
            this.showNotification('Er is een fout opgetreden', 'error');
            return false;
        }
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    AcoustificCart.init();
});

// Make it globally available
window.AcoustificCart = AcoustificCart;