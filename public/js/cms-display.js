// CMS Display - Laadt JSON data in de HTML pagina's
document.addEventListener('DOMContentLoaded', async () => {
    const path = window.location.pathname;
    let pageName = 'home';
    
    if (path.includes('about')) pageName = 'about';
    else if (path.includes('services')) pageName = 'services';
    else if (path.includes('contact')) pageName = 'contact';
    else if (path.includes('collaborate')) pageName = 'collaborate';
    else if (path.includes('gallery')) pageName = 'gallery';
    else if (path.includes('products')) pageName = 'products';
    
    try {
        const response = await fetch(`/data/${pageName}.json`);
        if (response.ok) {
            const data = await response.json();
            
            // Vul alle elementen met data-cms attribute
            document.querySelectorAll('[data-cms]').forEach(el => {
                const key = el.getAttribute('data-cms');
                if (data[key] !== undefined) {
                    if (el.tagName === 'IMG') {
                        el.src = data[key];
                    } else if (el.tagName === 'A') {
                        el.href = data[key];
                        if (el.innerText.trim() === '') el.textContent = data[key];
                    } else {
                        el.innerHTML = data[key];
                    }
                }
            });
            
            // Speciale handling voor trust badges
            if (data.trust_badges && document.querySelector('.trust-badges-container')) {
                const container = document.querySelector('.trust-badges-container');
                container.innerHTML = data.trust_badges.map(badge => `
                    <div class="trust-badge">
                        <i class="fas ${badge.icon}"></i>
                        <span>${badge.text}</span>
                    </div>
                `).join('');
            }
            
            console.log(`✅ CMS geladen: ${pageName}`);
        }
    } catch (error) {
        console.error('CMS Error:', error);
    }
});