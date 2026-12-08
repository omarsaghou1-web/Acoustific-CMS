// ============================================
// SERVER.JS - MET SCHONE URLs (zonder .html)
// OPTIMIZED FOR HOSTINGER
// ============================================

console.log('\n🚀 STARTING SERVER...\n');

// Check if we're in production (Hostinger) or development
const isProduction = process.env.NODE_ENV === 'production';

// For Hostinger, we need to handle ESM modules differently
let stripe;
let stripeLoaded = false;

// Dynamically import stripe for ESM compatibility
async function loadStripe() {
    try {
        const stripeModule = await import('stripe');
        stripe = stripeModule.default(process.env.STRIPE_SECRET_KEY);
        stripeLoaded = true;
        console.log('✅ Stripe initialized');
    } catch (err) {
        console.error('❌ Stripe init failed:', err.message);
        stripeLoaded = false;
    }
}

require('dotenv').config();

console.log('📋 Environment check:');
console.log('  NODE_ENV:                 ', process.env.NODE_ENV || 'development');
console.log('  PORT:                     ', process.env.PORT || 3000);
console.log('  EMAIL_FROM:               ', process.env.EMAIL_FROM ? '✓' : '✗');
console.log('  EMAIL_FROM_PASS:          ', process.env.EMAIL_FROM_PASS ? '✓' : '✗');
console.log('  EMAIL_TO:                 ', process.env.EMAIL_TO ? '✓' : '✗');
console.log('  STRIPE_SECRET_KEY:        ', process.env.STRIPE_SECRET_KEY ? '✓' : '✗');
console.log('  STRIPE_PUBLISHABLE_KEY:   ', process.env.STRIPE_PUBLISHABLE_KEY ? '✓' : '✗');
console.log('-----------------------------------\n');

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');
const nodemailer = require('nodemailer');
const multer = require('multer');

const app = express();

// Load Stripe asynchronously
loadStripe();

// ─── File upload setup ──────────────────────────────────────────────────────
// Ensure upload directory exists with proper permissions for Hostinger
const uploadDir = path.join(__dirname, 'data', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true, mode: 0o755 });
}

const upload = multer({ 
    dest: uploadDir,
    limits: { fileSize: 10 * 1024 * 1024 }
});

// ─── Nodemailer setup (Gmail SMTP) ─────────────────────────────────────────
let transporter;
try {
    // Check if email credentials exist
    if (process.env.EMAIL_FROM && process.env.EMAIL_FROM_PASS) {
        transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
                user: process.env.EMAIL_FROM,
                pass: process.env.EMAIL_FROM_PASS
            },
            // Timeout settings for Hostinger
            connectionTimeout: 30000,
            greetingTimeout: 30000,
            socketTimeout: 30000
        });
        console.log('✅ Nodemailer configured (Gmail SMTP)');
    } else {
        console.log('⚠️ Email credentials not configured. Email sending disabled.');
    }
} catch (err) {
    console.error('❌ Nodemailer init failed:', err.message);
}

// ─── Middleware ─────────────────────────────────────────────────────────────
// Configure CORS for production
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        
        // Add your Hostinger domain here
        const allowedOrigins = [
            'http://localhost:3000',
            'http://localhost:5000',
            process.env.FRONTEND_URL,
            'https://acoustific.com',
            'https://www.acoustific.com'
        ].filter(Boolean);
        
        if (allowedOrigins.indexOf(origin) !== -1 || !isProduction) {
            callback(null, true);
        } else {
            callback(null, true); // Allow all in production for now
        }
    },
    credentials: true
};

app.use(cors(corsOptions));
app.use('/api/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve statische bestanden uit de 'Home' map
app.use(express.static(path.join(__dirname, 'Home')));

// Health check endpoint for Hostinger monitoring
app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
        uptime: process.uptime()
    });
});

// ==================== SCHONE URLs ZONDER .html ====================

// ─── CORE PAGINA'S ──────────────────────────────────────────────────────────
app.get('/Home', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'index.html'));
});

app.get('/About-us', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'about.html'));
});

app.get('/Services', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'services.html'));
});

app.get('/Products', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'products.html'));
});

app.get('/Collaborate', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'collaborate.html'));
});

app.get('/Blog', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'blog.html'));
});

app.get('/Contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'contact.html'));
});

app.get('/Cart', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'cart.html'));
});

// ─── PROJECTS PAGINA (toegevoegd) ──────────────────────────────────────────
app.get('/Projects', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'projects.html'));
});

// ─── HOW TO ORDER PAGINA ────────────────────────────────────────────────────
app.get('/how-to-order', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'how-to-order.html'));
});

// ─── TEST PAGINA ────────────────────────────────────────────────────────────
app.get('/test-payment', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'test-payment.html'));
});

// ─── PRODUCT PAGINA'S ───────────────────────────────────────────────────────
app.get('/abfusers', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'AcousticAbsufer.html'));
});

app.get('/artpanels', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'ArtPanels.html'));
});

app.get('/ceiling-panels', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'ceiling.html'));
});

app.get('/envizol', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'envizol.html'));
});

app.get('/Diffuser-Panel', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'Diffuser.html'));
});

app.get('/Print-OnDemand', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'printing-acoustic.html'));
});

app.get('/s5-acoustic-panel', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 's5Panel.html'));
});

app.get('/s10-acoustic-panel', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 's10.html'));
});

app.get('/s10-acoustic-panel-large', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 's10big.html'));
});

app.get('/s20-bass-trap', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 's20.html'));
});

// ─── BLOG / GUIDE PAGINA'S ──────────────────────────────────────────────────
app.get('/Home-Solutions', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'HomeBlog.html'));
});

app.get('/Hospitality', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'hospitality.html'));
});

app.get('/MusicBlog', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'MusicBlog.html'));
});

app.get('/Podcast', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'podcast.html'));
});

app.get('/Meeting-Rooms', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'PublicRoom.html'));
});

// ─── TRANSACTIE PAGINA'S ────────────────────────────────────────────────────
app.get('/Order-Success', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'order-confirmation.html'));
});

app.get('/Payment-Failure', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'payment-failed.html'));
});

app.get('/Payment-Processing', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'payment-processing.html'));
});

app.get('/affiliate-page', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'Affiliate-Page.html'));
});

app.get('/privacy', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', 'privacy.html'));
});

app.get('/404', (req, res) => {
    res.sendFile(path.join(__dirname, 'Home', '404.html'));
});

// ==================== REDIRECTS ====================
app.get('/index.html', (req, res) => { res.redirect(301, '/Home'); });
app.get('/about.html', (req, res) => { res.redirect(301, '/About-us'); });
app.get('/services.html', (req, res) => { res.redirect(301, '/Services'); });
app.get('/products.html', (req, res) => { res.redirect(301, '/Products'); });
app.get('/collaborate.html', (req, res) => { res.redirect(301, '/Collaborate'); });
app.get('/blog.html', (req, res) => { res.redirect(301, '/Blog'); });
app.get('/contact.html', (req, res) => { res.redirect(301, '/Contact'); });
app.get('/cart.html', (req, res) => { res.redirect(301, '/Cart'); });
app.get('/projects.html', (req, res) => { res.redirect(301, '/Projects'); });
app.get('/how-to-order.html', (req, res) => { res.redirect(301, '/how-to-order'); });
app.get('/AcousticAbsufer.html', (req, res) => { res.redirect(301, '/abfusers'); });
app.get('/ArtPanels.html', (req, res) => { res.redirect(301, '/artpanels'); });
app.get('/ceiling.html', (req, res) => { res.redirect(301, '/ceiling-panels'); });
app.get('/envizol.html', (req, res) => { res.redirect(301, '/envizol'); });
app.get('/Diffuser.html', (req, res) => { res.redirect(301, '/Diffuser-Panel'); });
app.get('/printing-acoustic.html', (req, res) => { res.redirect(301, '/Print-OnDemand'); });
app.get('/s5Panel.html', (req, res) => { res.redirect(301, '/s5-acoustic-panel'); });
app.get('/s10.html', (req, res) => { res.redirect(301, '/s10-acoustic-panel'); });
app.get('/s10big.html', (req, res) => { res.redirect(301, '/s10-acoustic-panel-large'); });
app.get('/s20.html', (req, res) => { res.redirect(301, '/s20-bass-trap'); });
app.get('/HomeBlog.html', (req, res) => { res.redirect(301, '/Home-Solutions'); });
app.get('/hospitality.html', (req, res) => { res.redirect(301, '/Hospitality'); });
app.get('/MusicBlog.html', (req, res) => { res.redirect(301, '/MusicBlog'); });
app.get('/podcast.html', (req, res) => { res.redirect(301, '/Podcast'); });
app.get('/PublicRoom.html', (req, res) => { res.redirect(301, '/Meeting-Rooms'); });
app.get('/order-confirmation.html', (req, res) => { res.redirect(301, '/Order-Success'); });
app.get('/payment-failed.html', (req, res) => { res.redirect(301, '/Payment-Failure'); });
app.get('/payment-processing.html', (req, res) => { res.redirect(301, '/Payment-Processing'); });
app.get('/Affiliate-Page.html', (req, res) => { res.redirect(301, '/affiliate-page'); });
app.get('/privacy.html', (req, res) => { res.redirect(301, '/privacy'); });

app.get('/*.html', (req, res) => {
    let pathName = req.params[0];
    const newPath = pathName.replace(/\.html$/, '');
    res.redirect(301, `/${newPath}`);
});

app.get('/', (req, res) => {
    res.redirect(301, '/Home');
});

// ─── Helpers ────────────────────────────────────────────────────────────────
function formatPrice(price) {
    return '€' + price.toFixed(2).replace('.', ',');
}

function generateOrderId() {
    return 'AC-' + Date.now().toString().slice(-8) + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
}

function validateAmount(amount) {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0 || num > 50000) return false;
    return num;
}

// ─── Orders opslaan in JSON bestand ────────────────────────────────────────
const ORDERS_FILE = path.join(__dirname, 'data', 'orders.json');

function ensureOrdersFile() {
    const dir = path.join(__dirname, 'data');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true, mode: 0o755 });
    if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, '[]', 'utf8');
}

function readOrders() {
    ensureOrdersFile();
    try {
        return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'));
    } catch {
        return [];
    }
}

function saveOrder(order) {
    ensureOrdersFile();
    const orders = readOrders();
    orders.push(order);
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf8');
}

// ==================== API ENDPOINTS ====================

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/stripe-key', (req, res) => {
    if (!process.env.STRIPE_PUBLISHABLE_KEY) {
        return res.status(500).json({ error: 'Stripe publishable key not configured' });
    }
    res.json({ key: process.env.STRIPE_PUBLISHABLE_KEY });
});

app.get('/api/shipping-options', (req, res) => {
    res.json({
        options: [
            { id: 'standard', name: 'Standard Shipping', price: 12.95 },
            { id: 'express',  name: 'Express Shipping',  price: 24.95 },
            { id: 'pickup',   name: 'Pickup from Berlicum', price: 0  }
        ]
    });
});

// ============================================
// CONTACT FORM ENDPOINT - VERBETERD
// ============================================
app.post('/api/send-email', upload.single('attachment'), async (req, res) => {
    try {
        console.log('📩 Contact form received:', req.body.name || 'Unknown');
        
        const { 
            name, 
            email, 
            phone, 
            roomType, 
            message,
            // Extra velden voor uitgebreid contactformulier
            customerType,
            companyLocation,
            vat,
            kvk,
            businessId,
            projectType,
            product,
            techdocs
        } = req.body;
        
        const uploadedFile = req.file;
        
        // Validatie
        if (!name || !email || !message) {
            return res.status(400).json({ 
                success: false, 
                error: 'Name, email and message are required' 
            });
        }
        
        if (!email.includes('@') || !email.includes('.')) {
            return res.status(400).json({ 
                success: false, 
                error: 'Please enter a valid email address' 
            });
        }
        
        // Vertaal roomType naar leesbare tekst
        const roomTypeMap = {
            'studio': 'Studio / Music Room',
            'homecinema': 'Home Cinema',
            'office': 'Office / Meeting Room',
            'apartment': 'Apartment / Shared Wall',
            'practice': 'Medical / Therapeutic Practice',
            'restaurant': 'Restaurant / Hospitality',
            'other': 'Other'
        };
        const roomTypeText = roomTypeMap[roomType] || roomType || 'Not specified';
        
        // Vertaal customerType
        const customerTypeMap = {
            'business': 'Business / Professional',
            'personal': 'Personal Project',
            'general': 'General Contact'
        };
        const customerTypeText = customerTypeMap[customerType] || customerType || 'Not specified';
        
        // Vertaal projectType
        const projectTypeMap = {
            'architect': 'Architect / Design firm',
            'construction': 'Construction project',
            'studio': 'Studio / Music',
            'office': 'Office / Hospitality',
            'residential': 'Residential'
        };
        const projectTypeText = projectTypeMap[projectType] || projectType || 'Not specified';
        
        // ─── BOUW DE ADMIN EMAIL ────────────────────────────────────────────
        let adminEmailBody = `
========================================
📩 NEW CONTACT FORM SUBMISSION
========================================

👤 CUSTOMER DETAILS
-------------------
Name:           ${name}
Email:          ${email}
Phone:          ${phone || 'Not provided'}
Customer type:  ${customerTypeText}

🏠 PROJECT DETAILS
------------------
Room type:      ${roomTypeText}
Project type:   ${projectTypeText}
Product:        ${product || 'No specific product'}
Tech docs:      ${techdocs === 'true' || techdocs === true ? '✅ Yes' : '❌ No'}

${customerType === 'business' ? `
🏢 BUSINESS DETAILS
-------------------
Location:       ${companyLocation === 'nl' ? 'Dutch company' : 'Foreign company'}
${companyLocation === 'nl' ? 
`VAT number:    ${vat || 'Not provided'}
KVK number:    ${kvk || 'Not provided'}` : 
`Business ID:   ${businessId || 'Not provided'}`}
` : ''}

💬 MESSAGE
----------
${message}

${uploadedFile ? `
📎 ATTACHMENT
-------------
File:          ${uploadedFile.originalname}
Size:          ${(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
` : ''}

---
📅 Sent: ${new Date().toLocaleString('en-US', { 
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
})}
IP: ${req.ip || req.connection.remoteAddress}
========================================
        `;
        
        // ─── VERSTUUR EMAIL NAAR ADMIN ─────────────────────────────────────
        let adminEmailSent = false;
        let customerEmailSent = false;
        
        if (transporter && process.env.EMAIL_TO) {
            try {
                await transporter.sendMail({
                    from: `"Acoustific Contact" <${process.env.EMAIL_FROM}>`,
                    to: process.env.EMAIL_TO,
                    subject: `🔔 New Contact Form from ${name}`,
                    text: adminEmailBody,
                    attachments: uploadedFile ? [{ 
                        filename: uploadedFile.originalname, 
                        path: uploadedFile.path 
                    }] : []
                });
                adminEmailSent = true;
                console.log('✅ Admin email sent to:', process.env.EMAIL_TO);
            } catch (emailError) {
                console.error('❌ Admin email failed:', emailError.message);
            }
        } else {
            console.log('⚠️ Email not configured. Admin email skipped.');
        }
        
        // ─── VERSTUUR BEVESTIGINGSEMAIL NAAR KLANT ────────────────────────
        if (transporter && email) {
            try {
                const customerHtml = `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #0A0A0A; color: #FFFFFF; border-radius: 12px;">
                        <div style="text-align: center; padding: 20px 0; border-bottom: 2px solid #D4AF37;">
                            <h1 style="color: #D4AF37; font-size: 28px;">ACOUSTIFIC</h1>
                            <p style="color: #D4AF37; font-size: 14px; letter-spacing: 3px;">SOUND ISOLATION</p>
                        </div>
                        <div style="padding: 30px 20px;">
                            <h2 style="color: #D4AF37; font-size: 22px;">Thank you, ${name}! ✅</h2>
                            <p style="color: #CCC; line-height: 1.6; margin-top: 16px;">
                                We have received your message and will contact you <strong style="color: #D4AF37;">within 24 hours</strong>.
                            </p>
                            <div style="background: #1A1A1A; padding: 16px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #D4AF37;">
                                <p style="color: #AAA; margin: 4px 0;"><strong style="color: #D4AF37;">📋 Summary:</strong></p>
                                <p style="color: #AAA; margin: 4px 0;"><strong>Name:</strong> ${name}</p>
                                <p style="color: #AAA; margin: 4px 0;"><strong>Email:</strong> ${email}</p>
                                <p style="color: #AAA; margin: 4px 0;"><strong>Phone:</strong> ${phone || 'Not provided'}</p>
                                <p style="color: #AAA; margin: 4px 0;"><strong>Room type:</strong> ${roomTypeText}</p>
                            </div>
                            <p style="color: #CCC; line-height: 1.6;">
                                <strong style="color: #D4AF37;">Your message:</strong><br>
                                ${message}
                            </p>
                            <p style="color: #666; font-size: 14px; margin-top: 24px; border-top: 1px solid #333; padding-top: 16px;">
                                📞 Questions? Call us: <a href="tel:+31733690489" style="color: #D4AF37; text-decoration: none;">+31 73 3690489</a><br>
                                📧 Email: <a href="mailto:info@acoustific.com" style="color: #D4AF37; text-decoration: none;">info@acoustific.com</a>
                            </p>
                        </div>
                        <div style="text-align: center; padding: 16px 0; border-top: 1px solid #333; color: #666; font-size: 12px;">
                            <p>Acoustific · Nederhof 3Q, 5258 NL Berlicum</p>
                        </div>
                    </div>
                `;
                
                await transporter.sendMail({
                    from: `"Acoustific" <${process.env.EMAIL_FROM}>`,
                    to: email,
                    subject: `✅ Thank you for contacting Acoustific`,
                    html: customerHtml,
                    text: `
                        Thank you for contacting Acoustific, ${name}!
                        
                        We have received your message and will contact you within 24 hours.
                        
                        Summary:
                        Name: ${name}
                        Email: ${email}
                        Phone: ${phone || 'Not provided'}
                        Room type: ${roomTypeText}
                        
                        Your message:
                        ${message}
                        
                        Questions? Call us at +31 73 3690489 or email info@acoustific.com
                        
                        Best regards,
                        Acoustific Team
                    `
                });
                customerEmailSent = true;
                console.log('✅ Customer confirmation sent to:', email);
            } catch (emailError) {
                console.error('❌ Customer email failed:', emailError.message);
            }
        }
        
        // ─── OPSCHONEN: verwijder geüploade file ────────────────────────────
        if (uploadedFile && fs.existsSync(uploadedFile.path)) {
            try {
                fs.unlinkSync(uploadedFile.path);
                console.log('🧹 Uploaded file cleaned up');
            } catch (err) {
                console.log('⚠️ Could not delete file:', err.message);
            }
        }
        
        // ─── RESPONSE ──────────────────────────────────────────────────────
        if (!adminEmailSent && !customerEmailSent) {
            return res.status(500).json({
                success: false,
                error: 'Email service is not configured. Please contact us directly by phone.'
            });
        }
        
        res.json({
            success: true,
            message: 'Your message has been sent successfully!',
            details: {
                adminSent: adminEmailSent,
                customerSent: customerEmailSent
            }
        });
        
    } catch (error) {
        console.error('❌ Contact form error:', error.message);
        res.status(500).json({ 
            success: false, 
            error: 'Something went wrong. Please try again later or call us directly.' 
        });
    }
});

// ─── ALTERNATIEF CONTACT ENDPOINT (zonder file upload) ────────────────────
app.post('/api/contact', async (req, res) => {
    try {
        console.log('📩 Simple contact form received:', req.body.name || 'Unknown');
        
        const { name, email, phone, message } = req.body;
        
        if (!name || !email || !message) {
            return res.status(400).json({ 
                success: false, 
                error: 'Name, email and message are required' 
            });
        }
        
        if (!email.includes('@')) {
            return res.status(400).json({ 
                success: false, 
                error: 'Please enter a valid email address' 
            });
        }
        
        let adminEmailSent = false;
        let customerEmailSent = false;
        
        if (transporter && process.env.EMAIL_TO) {
            // Admin email
            try {
                await transporter.sendMail({
                    from: `"Acoustific Contact" <${process.env.EMAIL_FROM}>`,
                    to: process.env.EMAIL_TO,
                    subject: `📩 New contact from ${name}`,
                    text: `
                        Name: ${name}
                        Email: ${email}
                        Phone: ${phone || 'Not provided'}
                        Message: ${message}
                    `
                });
                adminEmailSent = true;
                console.log('✅ Simple contact email sent');
            } catch (err) {
                console.error('❌ Simple contact email failed:', err.message);
            }
            
            // Customer confirmation
            try {
                await transporter.sendMail({
                    from: `"Acoustific" <${process.env.EMAIL_FROM}>`,
                    to: email,
                    subject: `Thank you for contacting Acoustific`,
                    text: `
                        Dear ${name},
                        
                        Thank you for contacting Acoustific!
                        We have received your message and will contact you within 24 hours.
                        
                        Best regards,
                        Acoustific Team
                    `
                });
                customerEmailSent = true;
            } catch (err) {
                console.error('❌ Customer confirmation failed:', err.message);
            }
        }
        
        res.json({ 
            success: true, 
            message: 'Message sent successfully!' 
        });
        
    } catch (error) {
        console.error('❌ Contact error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ─── Payment Intent endpoint ───────────────────────────────────────────────
app.post('/api/create-payment-intent', async (req, res) => {
    try {
        if (!stripeLoaded) {
            await loadStripe();
        }
        if (!stripe) throw new Error('Stripe not configured');
        
        const { amount, customerEmail, method = 'card' } = req.body;
        
        console.log('💰 Payment intent request:', { amount, customerEmail, method });
        
        const validAmount = validateAmount(amount);
        if (!validAmount) return res.status(400).json({ error: 'Invalid amount' });
        
        let intentOptions = {
            amount: Math.round(validAmount * 100),
            currency: 'eur',
            receipt_email: customerEmail || undefined,
            payment_method_types: [method === 'auto' ? 'card' : method]
        };
        
        if (method === 'auto' || method === 'card') {
            intentOptions.payment_method_types = ['card'];
        } else {
            const allowed = ['ideal', 'paypal', 'klarna', 'bancontact'];
            if (!allowed.includes(method)) {
                return res.status(400).json({ error: 'Unsupported payment method' });
            }
            intentOptions.payment_method_types = [method];
        }
        
        const paymentIntent = await stripe.paymentIntents.create(intentOptions);
        
        console.log('✅ Payment intent created:', paymentIntent.id);
        
        res.json({ 
            clientSecret: paymentIntent.client_secret, 
            id: paymentIntent.id,
            method: method
        });
        
    } catch (error) {
        console.error('❌ Payment intent error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/check-payment', async (req, res) => {
    try {
        if (!stripeLoaded) {
            await loadStripe();
        }
        if (!stripe) throw new Error('Stripe not configured');
        const { id } = req.query;
        if (!id) return res.status(400).json({ error: 'Missing payment intent id' });
        const pi = await stripe.paymentIntents.retrieve(id);
        res.json({ status: pi.status });
    } catch (error) {
        console.error('❌ Check payment error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/save-order', async (req, res) => {
    try {
        const order = req.body;
        if (!order || !order.customer || !order.order) {
            return res.status(400).json({ success: false, error: 'Invalid order data' });
        }
        
        if (!order.orderId) order.orderId = generateOrderId();
        if (!order.formattedDate) {
            order.formattedDate = new Date().toLocaleString('en-US', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        }
        order.savedAt = new Date().toISOString();
        
        saveOrder(order);
        res.json({ success: true, orderId: order.orderId });
    } catch (error) {
        console.error('❌ Save order error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) return res.json({ received: true });
    
    try {
        if (!stripeLoaded) {
            await loadStripe();
        }
        const event = stripe.webhooks.constructEvent(req.body, sig, secret);
        if (event.type === 'payment_intent.succeeded') {
            console.log('✅ Payment succeeded:', event.data.object.id);
        }
        res.json({ received: true });
    } catch (err) {
        console.error('❌ Webhook error:', err.message);
        res.status(400).send('Webhook Error');
    }
});

// ─── Catch-all for SPA routing ───
app.get('*', (req, res) => {
    // Skip API routes
    if (req.path.startsWith('/api')) {
        return res.status(404).json({ error: 'API endpoint not found' });
    }
    
    // Handle static files
    if (req.path.match(/\.(css|js|png|jpg|jpeg|gif|svg|webp|ico|mp4|webm|json)$/)) {
        const filePath = path.join(__dirname, 'Home', req.path);
        if (fs.existsSync(filePath)) {
            return res.sendFile(filePath);
        }
        return res.status(404).send('File not found');
    }
    
    // For all other routes, serve 404 page
    const indexPath = path.join(__dirname, 'Home', '404.html');
    if (fs.existsSync(indexPath)) {
        res.status(404).sendFile(indexPath);
    } else {
        res.status(404).send('Page not found');
    }
});

// ─── Error handling middleware ──────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('❌ Server error:', err.stack);
    res.status(500).json({ 
        error: 'Something went wrong!',
        message: isProduction ? 'Internal server error' : err.message 
    });
});

// ─── Start server ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Environment: ${isProduction ? 'PRODUCTION' : 'DEVELOPMENT'}`);
    console.log('📁 Static files from: Home/');
    console.log('✨ Clean URLs enabled (NO .html anywhere!)\n');
    
    console.log('📧 CONTACT FORM ENDPOINTS:');
    console.log(`   POST /api/send-email     → Full contact form with file upload`);
    console.log(`   POST /api/contact        → Simple contact form`);
    console.log(`   Email to: ${process.env.EMAIL_TO || 'NOT CONFIGURED'}`);
    console.log(`   Email from: ${process.env.EMAIL_FROM || 'NOT CONFIGURED'}\n`);
    
    console.log('=================================\n');
});

// Graceful shutdown for Hostinger
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
    });
});