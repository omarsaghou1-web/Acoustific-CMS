// ============================================
// CHECKOUT.JS - Complete betalingsintegratie
// ============================================

const AcoustificCheckout = {
    // Huidige betalingsmethode
    currentMethod: 'card',
    
    // Stripe elementen
    stripe: null,
    elements: null,
    cardElement: null,
    
    // Initialiseer checkout
    init: async function() {
        console.log('🔄 Checkout initialiseren...');
        
        // Laad Stripe
        await this.loadStripe();
        
        // Zet event listeners
        this.setupEventListeners();
        
        // Laad betaalmethoden
        await this.loadPaymentMethods();
    },
    
    // Laad Stripe.js
    loadStripe: async function() {
        try {
            // Haal Stripe public key op
            const response = await fetch('/api/stripe-key');
            const { publishableKey } = await response.json();
            
            // Laad Stripe script als het nog niet geladen is
            if (typeof Stripe === 'undefined') {
                await this.loadScript('https://js.stripe.com/v3/');
            }
            
            // Initialiseer Stripe
            this.stripe = Stripe(publishableKey);
            console.log('✅ Stripe geladen');
            
            return true;
        } catch (error) {
            console.error('❌ Fout bij laden Stripe:', error);
            this.showNotification('Kan betalingssysteem niet laden', 'error');
            return false;
        }
    },
    
    // Laad script dynamisch
    loadScript: function(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    },
    
    // Laad beschikbare betaalmethoden
    loadPaymentMethods: async function() {
        try {
            const response = await fetch('/api/payment-methods');
            const data = await response.json();
            
            // Toon betaalmethoden in UI
            this.renderPaymentMethods(data.methods);
            
            console.log('✅ Betaalmethoden geladen:', data.methods);
        } catch (error) {
            console.error('❌ Fout bij laden betaalmethoden:', error);
        }
    },
    
    // Render betaalmethoden knoppen
    renderPaymentMethods: function(methods) {
        const container = document.getElementById('payment-methods');
        if (!container) return;
        
        container.innerHTML = methods.map(method => `
            <button class="payment-method-btn ${method.id === this.currentMethod ? 'active' : ''}" 
                    data-method="${method.id}">
                <i class="fab ${method.icon}"></i>
                <span>${method.name}</span>
            </button>
        `).join('');
        
        // Voeg event listeners toe
        container.querySelectorAll('.payment-method-btn').forEach(btn => {
            btn.addEventListener('click', () => this.selectPaymentMethod(btn.dataset.method));
        });
    },
    
    // Selecteer betaalmethode
    selectPaymentMethod: function(method) {
        this.currentMethod = method;
        
        // Update UI
        document.querySelectorAll('.payment-method-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.method === method);
        });
        
        // Toon/verberg specifieke velden per methode
        this.toggleMethodFields(method);
    },
    
    // Toon velden specifiek voor betaalmethode
    toggleMethodFields: function(method) {
        // iDEAL bankkeuze
        const idealBankField = document.getElementById('ideal-bank-field');
        if (idealBankField) {
            idealBankField.style.display = method === 'ideal' ? 'block' : 'none';
        }
        
        // Kaart velden
        const cardField = document.getElementById('card-field');
        if (cardField) {
            cardField.style.display = method === 'card' ? 'block' : 'none';
        }
    },
    
    // Maak Stripe Elements voor creditcard
    createCardElement: function() {
        if (!this.stripe) return;
        
        const cardContainer = document.getElementById('card-element');
        if (!cardContainer) return;
        
        this.elements = this.stripe.elements();
        this.cardElement = this.elements.create('card', {
            style: {
                base: {
                    color: '#FFFFFF',
                    fontFamily: '"Space Grotesk", sans-serif',
                    fontSize: '16px',
                    '::placeholder': {
                        color: '#AAAAAA'
                    }
                }
            }
        });
        
        this.cardElement.mount('#card-element');
        
        // Toon fouten
        this.cardElement.on('change', (event) => {
            const displayError = document.getElementById('card-errors');
            if (displayError) {
                displayError.textContent = event.error ? event.error.message : '';
            }
        });
    },
    
    // Verwerk betaling
    processPayment: async function(customerData) {
        try {
            this.showLoading(true);
            
            // Haal winkelwagen op
            const cart = AcoustificCart ? AcoustificCart.getCart() : [];
            const total = AcoustificCart ? AcoustificCart.getTotalPrice() : 0;
            const shipping = this.getShippingCost();
            
            // Bepaal welke endpoint te gebruiken
            let endpoint = '/api/create-payment-intent';
            let body = {
                amount: total + shipping,
                customerEmail: customerData.email,
                items: cart.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                })),
                paymentMethod: this.currentMethod
            };
            
            // Specifieke endpoints voor bepaalde methoden
            if (this.currentMethod === 'ideal') {
                endpoint = '/api/create-ideal-payment';
                body.bank = document.getElementById('ideal-bank').value;
            } else if (this.currentMethod === 'paypal') {
                endpoint = '/api/create-paypal-payment';
            } else if (this.currentMethod === 'klarna') {
                endpoint = '/api/create-klarna-payment';
            } else if (this.currentMethod === 'bancontact') {
                endpoint = '/api/create-bancontact-payment';
            }
            
            // Maak payment intent
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            const { clientSecret, paymentIntentId } = await response.json();
            
            // Verwerk betaling op basis van methode
            let result;
            
            if (this.currentMethod === 'card') {
                // Creditcard betaling
                result = await this.stripe.confirmCardPayment(clientSecret, {
                    payment_method: {
                        card: this.cardElement,
                        billing_details: {
                            name: customerData.name,
                            email: customerData.email
                        }
                    }
                });
            } else if (this.currentMethod === 'ideal') {
                // iDEAL betaling
                result = await this.stripe.confirmIdealPayment(clientSecret, {
                    payment_method: {
                        ideal: {
                            bank: body.bank
                        }
                    },
                    return_url: window.location.origin + '/order-confirmation.html'
                });
            } else if (this.currentMethod === 'paypal') {
                // PayPal betaling
                result = await this.stripe.confirmPayPalPayment(clientSecret, {
                    return_url: window.location.origin + '/order-confirmation.html'
                });
            } else if (this.currentMethod === 'klarna') {
                // Klarna betaling
                result = await this.stripe.confirmKlarnaPayment(clientSecret, {
                    return_url: window.location.origin + '/order-confirmation.html'
                });
            } else if (this.currentMethod === 'bancontact') {
                // Bancontact betaling
                result = await this.stripe.confirmBancontactPayment(clientSecret, {
                    return_url: window.location.origin + '/order-confirmation.html'
                });
            }
            
            if (result.error) {
                throw new Error(result.error.message);
            }
            
            // Bevestig betaling
            await this.confirmPayment(paymentIntentId, customerData, cart, total + shipping);
            
            this.showLoading(false);
            this.showNotification('Betaling gelukt! Je ontvangt een bevestigingsmail.', 'success');
            
            // Leeg winkelwagen
            if (AcoustificCart) {
                AcoustificCart.clearCart();
            }
            
            // Redirect naar bedankt pagina
            setTimeout(() => {
                window.location.href = '/order-confirmation.html?payment_intent=' + paymentIntentId;
            }, 2000);
            
            return true;
            
        } catch (error) {
            console.error('❌ Betaling mislukt:', error);
            this.showNotification(error.message || 'Betaling mislukt', 'error');
            this.showLoading(false);
            return false;
        }
    },
    
    // Bevestig betaling bij backend
    confirmPayment: async function(paymentIntentId, customerData, items, total) {
        try {
            await fetch('/api/confirm-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paymentIntentId })
            });
            
            // Sla order op
            await fetch('/api/save-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    paymentIntentId,
                    customerData,
                    items,
                    total
                })
            });
        } catch (error) {
            console.warn('⚠️ Kon betaling niet bevestigen bij backend:', error);
        }
    },
    
    // Haal verzendkosten op
    getShippingCost: function() {
        const shippingSelect = document.getElementById('shipping-method');
        if (shippingSelect) {
            return parseFloat(shippingSelect.value) || 12.95;
        }
        return 12.95; // Standaard
    },
    
    // Toon/verberg loading
    showLoading: function(show) {
        const btn = document.getElementById('pay-button');
        if (!btn) return;
        
        if (show) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verwerken...';
        } else {
            btn.disabled = false;
            btn.innerHTML = 'Betaal nu';
        }
    },
    
    // Toon notificatie
    showNotification: function(message, type = 'success') {
        // Hergebruik de notificatie van AcoustificCart als die bestaat
        if (window.AcoustificCart && AcoustificCart.showNotification) {
            AcoustificCart.showNotification(message, type);
            return;
        }
        
        // Eigen notificatie
        const notification = document.createElement('div');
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
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            border: 2px solid ${type === 'success' ? '#0A0A0A' : '#D4AF37'};
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => notification.remove(), 3000);
    },
    
    // Zet event listeners
    setupEventListeners: function() {
        // Betaal knop
        const payBtn = document.getElementById('pay-button');
        if (payBtn) {
            payBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                
                // Haal klantgegevens op
                const customerData = {
                    name: document.getElementById('name')?.value,
                    email: document.getElementById('email')?.value,
                    address: document.getElementById('address')?.value,
                    city: document.getElementById('city')?.value,
                    postal: document.getElementById('postal')?.value,
                    country: document.getElementById('country')?.value
                };
                
                // Validatie
                if (!customerData.email) {
                    this.showNotification('Vul je e-mailadres in', 'error');
                    return;
                }
                
                await this.processPayment(customerData);
            });
        }
    }
};

// Initialiseer bij laden
document.addEventListener('DOMContentLoaded', () => {
    AcoustificCheckout.init();
});

// Maak globaal beschikbaar
window.AcoustificCheckout = AcoustificCheckout;