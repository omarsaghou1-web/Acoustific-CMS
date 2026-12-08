// CMS Data Loader - Laadt JSON bestanden in je HTML

const AcoustificCMS = {
    // Cache voor opgeslagen data
    cache: {},
    
    // Laad homepagina data
    async loadHomeData() {
        try {
            const response = await fetch('/data/home.json');
            const data = await response.json();
            this.cache.home = data;
            this.renderHomeData(data);
            return data;
        } catch (error) {
            console.error('Error loading home data:', error);
            return null;
        }
    },
    
    // Laad alle producten
    async loadProducts() {
        try {
            // Dit is een voorbeeld - in de praktijk zou je een index bestand hebben
            const productFiles = ['s10-panel', 's20-bass-trap'];
            const products = [];
            
            for (const file of productFiles) {
                const response = await fetch(`/products-data/${file}.json`);
                const product = await response.json();
                products.push(product);
            }
            
            this.cache.products = products;
            return products;
        } catch (error) {
            console.error('Error loading products:', error);
            return [];
        }
    },
    
    // Laad een specifiek product
    async loadProduct(slug) {
        try {
            const response = await fetch(`/products-data/${slug}.json`);
            const product = await response.json();
            return product;
        } catch (error) {
            console.error(`Error loading product ${slug}:`, error);
            return null;
        }
    },
    
    // Laad alle projecten
    async loadProjects() {
        try {
            const projectFiles = ['recording-studio'];
            const projects = [];
            
            for (const file of projectFiles) {
                const response = await fetch(`/projects-data/${file}.json`);
                const project = await response.json();
                projects.push(project);
            }
            
            this.cache.projects = projects;
            return projects;
        } catch (error) {
            console.error('Error loading projects:', error);
            return [];
        }
    },
    
    // Render homepagina data in bestaande HTML
    renderHomeData(data) {
        // Hero sectie updaten
        const heroBadge = document.querySelector('.hero-badge');
        if (heroBadge) heroBadge.innerHTML = data.hero_badge;
        
        const heroTitle = document.querySelector('.hero-title');
        if (heroTitle) heroTitle.innerHTML = data.hero_title;
        
        const heroDesc = document.querySelector('.hero-description');
        if (heroDesc) heroDesc.innerHTML = data.hero_description;
        
        const heroBtn = document.querySelector('.hero-cta-group .cta-button-primary');
        if (heroBtn) {
            heroBtn.textContent = data.hero_button_text;
            heroBtn.href = data.hero_button_url;
        }
        
        const heroBtnSecondary = document.querySelector('.hero-cta-group .cta-button-tertiary');
        if (heroBtnSecondary && data.hero_secondary_text) {
            heroBtnSecondary.textContent = data.hero_secondary_text;
            heroBtnSecondary.href = data.hero_secondary_url;
        }
        
        // Trust badges updaten
        const trustContainer = document.querySelector('.trust-badges-container');
        if (trustContainer && data.trust_badges) {
            trustContainer.innerHTML = data.trust_badges.map(badge => `
                <div class="trust-badge">
                    <i class="fas ${badge.icon}"></i>
                    <span>${badge.text}</span>
                </div>
            `).join('');
        }
    },
    
    // Render producten in product grid
    renderProducts(products, containerSelector) {
        const container = document.querySelector(containerSelector);
        if (!container) return;
        
        container.innerHTML = products.map(product => `
            <div class="product-card">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.title}">
                    <div class="product-badge">NRC ${product.nrc}</div>
                </div>
                <div class="product-info">
                    <div class="product-category">Acoustic Panel</div>
                    <h3 class="product-title">${product.title}</h3>
                    <div class="product-price">€${product.price}</div>
                    <a href="/product.html?slug=${product.slug}" class="product-cta">VIEW PRODUCT</a>
                </div>
            </div>
        `).join('');
    },
    
    // Render product detail
    renderProductDetail(product) {
        if (!product) return;
        
        // Titel en categorie
        const titleEl = document.querySelector('h1');
        if (titleEl) titleEl.textContent = product.title;
        
        // Prijs
        const priceEl = document.querySelector('.current-price');
        if (priceEl) priceEl.textContent = `€${product.price}`;
        
        const oldPriceEl = document.querySelector('.old-price');
        if (oldPriceEl && product.old_price) {
            oldPriceEl.textContent = `€${product.old_price}`;
        }
        
        // Beschrijving
        const descEl = document.querySelector('.product-description');
        if (descEl) descEl.innerHTML = product.description;
        
        // SKU
        const skuEl = document.querySelector('.meta-item .sku');
        if (skuEl) skuEl.textContent = product.sku;
        
        // Key features
        const featuresContainer = document.querySelector('.key-features');
        if (featuresContainer && product.features) {
            featuresContainer.innerHTML = product.features.map(feature => `
                <div class="key-feature">
                    <i class="fas fa-check-circle"></i>
                    <span>${feature}</span>
                </div>
            `).join('');
        }
        
        // Wood options
        const woodContainer = document.querySelector('.wood-options');
        if (woodContainer && product.wood_options) {
            woodContainer.innerHTML = product.wood_options.map(wood => `
                <div class="wood-option" data-wood="${wood.name.toLowerCase()}">
                    <img src="${wood.image}" alt="${wood.name} wood">
                    <span>${wood.name}</span>
                </div>
            `).join('');
        }
        
        // Color options
        const colorContainer = document.querySelector('.color-options');
        if (colorContainer && product.color_options) {
            colorContainer.innerHTML = product.color_options.map(color => `
                <div class="color-option" data-color="${color.name.toLowerCase()}">
                    <div class="color-swatch" style="background: ${color.color};"></div>
                    <span>${color.name}</span>
                    <small>${color.ral}</small>
                </div>
            `).join('');
        }
    },
    
    // Render gallery projects
    renderProjects(projects, containerSelector) {
        const container = document.querySelector(containerSelector);
        if (!container) return;
        
        container.innerHTML = projects.map(project => `
            <div class="gallery-card" data-category="${project.category.toLowerCase()}">
                <div class="card-image">
                    <img src="${project.image}" alt="${project.title}">
                    <div class="card-badge">Case Study</div>
                </div>
                <div class="card-content">
                    <div class="card-category">${project.category}</div>
                    <h3 class="card-title">${project.title}</h3>
                    <p class="card-story">${project.story.substring(0, 120)}...</p>
                    <div class="card-stats">
                        ${project.stats.map(stat => `
                            <div class="stat">
                                <i class="fas ${stat.icon}"></i>
                                ${stat.value}
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `).join('');
    }
};

// Auto-initialiseer op pagina load
document.addEventListener('DOMContentLoaded', async () => {
    // Check op welke pagina we zijn
    const path = window.location.pathname;
    
    if (path === '/' || path === '/index.html') {
        // Homepage
        await AcoustificCMS.loadHomeData();
        const products = await AcoustificCMS.loadProducts();
        AcoustificCMS.renderProducts(products.slice(0, 4), '.products-grid');
        const projects = await AcoustificCMS.loadProjects();
        AcoustificCMS.renderProjects(projects.slice(0, 3), '.gallery-grid');
    } 
    else if (path.includes('/product.html')) {
        // Product detail pagina
        const urlParams = new URLSearchParams(window.location.search);
        const slug = urlParams.get('slug');
        if (slug) {
            const product = await AcoustificCMS.loadProduct(slug);
            AcoustificCMS.renderProductDetail(product);
        }
    }
    else if (path.includes('/products.html')) {
        // Producten overzicht
        const products = await AcoustificCMS.loadProducts();
        AcoustificCMS.renderProducts(products, '.products-grid');
    }
    else if (path.includes('/gallery.html')) {
        // Gallery overzicht
        const projects = await AcoustificCMS.loadProjects();
        AcoustificCMS.renderProjects(projects, '.gallery-grid');
    }
});