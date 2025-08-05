// ========== البيانات والمتغيرات العامة ==========
const sampleProducts = [
    {
        id: 1,
        name: "هاتف ذكي متقدم",
        category: "electronics",
        price: 1299,
        originalPrice: 1499,
        rating: 4.8,
        image: "📱",
        description: "هاتف ذكي بأحدث التقنيات وكاميرا عالية الجودة",
        specs: {
            "الشاشة": "6.7 بوصة OLED",
            "الذاكرة": "256 جيجابايت",
            "الكاميرا": "108 ميجابكسل",
            "البطارية": "5000 مللي أمبير"
        },
        colors: ["أسود", "أبيض", "أزرق"],
        sizes: ["64GB", "128GB", "256GB"],
        inStock: true
    },
    {
        id: 2,
        name: "قميص قطني أنيق",
        category: "clothing",
        price: 89,
        originalPrice: 120,
        rating: 4.5,
        image: "👕",
        description: "قميص قطني عالي الجودة مناسب لجميع المناسبات",
        specs: {
            "المادة": "قطن 100%",
            "النوع": "كاجوال",
            "العناية": "قابل للغسل",
            "الموسم": "جميع الفصول"
        },
        colors: ["أبيض", "أزرق", "رمادي"],
        sizes: ["S", "M", "L", "XL"],
        inStock: true
    },
    {
        id: 3,
        name: "لابتوب للألعاب",
        category: "electronics",
        price: 2499,
        rating: 4.9,
        image: "💻",
        description: "لابتوب قوي مخصص للألعاب والتصميم الاحترافي",
        specs: {
            "المعالج": "Intel Core i7",
            "الذاكرة": "16 جيجابايت RAM",
            "كرت الشاشة": "RTX 4060",
            "التخزين": "1TB SSD"
        },
        colors: ["أسود", "أحمر"],
        sizes: ["15 بوصة", "17 بوصة"],
        inStock: true
    },
    {
        id: 4,
        name: "كرسي مكتبي مريح",
        category: "home",
        price: 299,
        originalPrice: 399,
        rating: 4.3,
        image: "🪑",
        description: "كرسي مكتبي مريح مع دعم قطني ممتاز",
        specs: {
            "المادة": "جلد صناعي",
            "الارتفاع": "قابل للتعديل",
            "الوزن المسموح": "120 كيلو",
            "الضمان": "سنتان"
        },
        colors: ["أسود", "بني", "رمادي"],
        sizes: ["عادي", "كبير"],
        inStock: true
    },
    {
        id: 5,
        name: "حذاء رياضي",
        category: "sports",
        price: 199,
        rating: 4.6,
        image: "👟",
        description: "حذاء رياضي مريح للجري والأنشطة اليومية",
        specs: {
            "المادة": "مواد تقنية",
            "النوع": "للجري",
            "الوزن": "خفيف جداً",
            "الضمان": "سنة واحدة"
        },
        colors: ["أبيض", "أسود", "أحمر"],
        sizes: ["40", "41", "42", "43", "44"],
        inStock: true
    },
    {
        id: 6,
        name: "ساعة ذكية",
        category: "electronics",
        price: 599,
        originalPrice: 699,
        rating: 4.7,
        image: "⌚",
        description: "ساعة ذكية بميزات صحية وتتبع اللياقة البدنية",
        specs: {
            "الشاشة": "1.4 بوصة AMOLED",
            "البطارية": "7 أيام",
            "المقاومة": "ضد الماء",
            "التوصيل": "بلوتوث 5.0"
        },
        colors: ["أسود", "فضي", "ذهبي"],
        sizes: ["38mm", "42mm"],
        inStock: true
    }
];

let currentUser = null;
let currentPage = 1;
let currentFilters = {
    search: '',
    category: '',
    priceRange: '',
    sort: 'name'
};

// ========== تهيئة الصفحة ==========
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // تهيئة الخلفية المتحركة
    initAnimatedBackground();
    
    // تهيئة شريط التنقل
    initNavbar();
    
    // تهيئة الأنيميشن
    initAnimations();
    
    // تهيئة المحتوى حسب الصفحة
    initPageContent();
    
    // تهيئة عربة التسوق
    initCart();
    
    // تهيئة الأحداث العامة
    initEventListeners();
}

// ========== الخلفية المتحركة ==========
function initAnimatedBackground() {
    const rainCanvas = document.getElementById('rainCanvas');
    const fireCanvas = document.getElementById('fireCanvas');
    
    if (rainCanvas && fireCanvas) {
        initRainEffect(rainCanvas);
        initFireEffect(fireCanvas);
        toggleBackgroundEffect();
    }
}

function initRainEffect(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const raindrops = [];
    const numberOfDrops = 100;
    
    // إنشاء قطرات المطر
    for (let i = 0; i < numberOfDrops; i++) {
        raindrops.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            length: Math.random() * 20 + 10,
            speed: Math.random() * 3 + 2,
            opacity: Math.random() * 0.5 + 0.2
        });
    }
    
    function animateRain() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        raindrops.forEach(drop => {
            ctx.strokeStyle = `rgba(173, 216, 230, ${drop.opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(drop.x, drop.y);
            ctx.lineTo(drop.x - 2, drop.y + drop.length);
            ctx.stroke();
            
            drop.y += drop.speed;
            drop.x -= 0.5;
            
            if (drop.y > canvas.height) {
                drop.y = -drop.length;
                drop.x = Math.random() * canvas.width;
            }
        });
        
        requestAnimationFrame(animateRain);
    }
    
    animateRain();
    
    // تعديل حجم الكانفاس عند تغيير حجم النافذة
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

function initFireEffect(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    const numberOfParticles = 50;
    
    // إنشاء جسيمات النار
    for (let i = 0; i < numberOfParticles; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: canvas.height + Math.random() * 100,
            size: Math.random() * 8 + 2,
            speedY: Math.random() * 3 + 1,
            speedX: (Math.random() - 0.5) * 2,
            life: 1,
            decay: Math.random() * 0.02 + 0.005
        });
    }
    
    function animateFire() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach((particle, index) => {
            if (particle.life <= 0) {
                particles[index] = {
                    x: Math.random() * canvas.width,
                    y: canvas.height + Math.random() * 100,
                    size: Math.random() * 8 + 2,
                    speedY: Math.random() * 3 + 1,
                    speedX: (Math.random() - 0.5) * 2,
                    life: 1,
                    decay: Math.random() * 0.02 + 0.005
                };
                return;
            }
            
            // رسم الجسيم
            const gradient = ctx.createRadialGradient(
                particle.x, particle.y, 0,
                particle.x, particle.y, particle.size
            );
            
            const alpha = particle.life;
            gradient.addColorStop(0, `rgba(255, 100, 0, ${alpha})`);
            gradient.addColorStop(0.5, `rgba(255, 150, 0, ${alpha * 0.7})`);
            gradient.addColorStop(1, `rgba(255, 200, 0, 0)`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            
            // تحديث الجسيم
            particle.y -= particle.speedY;
            particle.x += particle.speedX;
            particle.life -= particle.decay;
            particle.size *= 0.98;
        });
        
        requestAnimationFrame(animateFire);
    }
    
    animateFire();
    
    // تعديل حجم الكانفاس عند تغيير حجم النافذة
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

function toggleBackgroundEffect() {
    const rainCanvas = document.getElementById('rainCanvas');
    const fireCanvas = document.getElementById('fireCanvas');
    let isRain = true;
    
    setInterval(() => {
        if (isRain) {
            rainCanvas.style.opacity = '0';
            fireCanvas.style.opacity = '1';
        } else {
            rainCanvas.style.opacity = '1';
            fireCanvas.style.opacity = '0';
        }
        isRain = !isRain;
    }, 30000); // تغيير كل 30 ثانية
}

// ========== شريط التنقل ==========
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    // تأثير التمرير على شريط التنقل
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // قائمة الهامبرغر للأجهزة المحمولة
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // إغلاق القائمة عند النقر خارجها
        document.addEventListener('click', (e) => {
            if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }
}

// ========== الأنيميشن ==========
function initAnimations() {
    // مراقبة العناصر للأنيميشن عند التمرير
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);
    
    // مراقبة العناصر التي تحتوي على فئة scroll-animate
    document.querySelectorAll('.scroll-animate, .reveal, .reveal-left, .reveal-right').forEach(el => {
        observer.observe(el);
    });
    
    // تأثير الكتابة المتحركة
    initTypingEffect();
}

function initTypingEffect() {
    const typingElements = document.querySelectorAll('.text-typing');
    
    typingElements.forEach(element => {
        const text = element.textContent;
        element.textContent = '';
        element.style.borderRight = '2px solid var(--primary-color)';
        
        let i = 0;
        const typeWriter = () => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 100);
            } else {
                // وميض المؤشر
                setInterval(() => {
                    element.style.borderRight = element.style.borderRight === 'none' ? 
                        '2px solid var(--primary-color)' : 'none';
                }, 500);
            }
        };
        
        // بدء الكتابة عند رؤية العنصر
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(typeWriter, 500);
                    observer.unobserve(element);
                }
            });
        });
        
        observer.observe(element);
    });
}

// ========== محتوى الصفحات ==========
function initPageContent() {
    const currentPage = getCurrentPage();
    
    switch (currentPage) {
        case 'index':
            loadFeaturedProducts();
            break;
        case 'products':
            loadAllProducts();
            initProductFilters();
            break;
        case 'product-details':
            loadProductDetails();
            break;
        case 'about':
            initCounterAnimation();
            break;
        case 'contact':
            initContactForm();
            initFAQ();
            break;
    }
}

function getCurrentPage() {
    const path = window.location.pathname;
    const filename = path.split('/').pop().split('.')[0];
    return filename || 'index';
}

function loadFeaturedProducts() {
    const container = document.getElementById('featuredProducts');
    if (!container) return;
    
    const featuredProducts = sampleProducts.slice(0, 4);
    container.innerHTML = featuredProducts.map(product => createProductCard(product)).join('');
    
    // إضافة مستمع الأحداث لأزرار إضافة للسلة
    container.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.productId);
            addToCart(productId);
        });
    });
}

function createProductCard(product) {
    const discount = product.originalPrice ? 
        Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
    
    return `
        <div class="product-card animate-card">
            <div class="product-image">
                <span style="font-size: 3rem;">${product.image}</span>
                ${discount > 0 ? `<div class="discount-badge">-${discount}%</div>` : ''}
            </div>
            <div class="product-info">
                <div class="product-category">${getCategoryName(product.category)}</div>
                <h3 class="product-title">${product.name}</h3>
                <div class="product-rating">
                    <div class="stars">${createStars(product.rating)}</div>
                    <span>(${product.rating})</span>
                </div>
                <div class="product-price">
                    <span class="current-price">${product.price} ريال</span>
                    ${product.originalPrice ? `<span class="original-price">${product.originalPrice} ريال</span>` : ''}
                </div>
                <div class="product-actions">
                    <button class="add-to-cart btn-ripple" data-product-id="${product.id}">
                        <i class="fas fa-cart-plus"></i>
                        أضف للسلة
                    </button>
                    <button class="view-details" onclick="viewProduct(${product.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

function createStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star star"></i>';
    }
    
    if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt star"></i>';
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star star empty"></i>';
    }
    
    return stars;
}

function getCategoryName(category) {
    const categories = {
        'electronics': 'إلكترونيات',
        'clothing': 'ملابس',
        'home': 'منزل وحديقة',
        'sports': 'رياضة'
    };
    return categories[category] || category;
}

function viewProduct(productId) {
    localStorage.setItem('selectedProductId', productId);
    window.location.href = 'product-details.html';
}

// ========== عربة التسوق ==========
function initCart() {
    updateCartUI();
    
    const cartBtn = document.getElementById('cartBtn');
    const cartModal = document.getElementById('cartModal');
    const closeCart = document.getElementById('closeCart');
    
    if (cartBtn && cartModal) {
        cartBtn.addEventListener('click', () => {
            cartModal.classList.add('active');
        });
    }
    
    if (closeCart && cartModal) {
        closeCart.addEventListener('click', () => {
            cartModal.classList.remove('active');
        });
    }
    
    // إغلاق العربة عند النقر خارجها
    if (cartModal) {
        cartModal.addEventListener('click', (e) => {
            if (e.target === cartModal) {
                cartModal.classList.remove('active');
            }
        });
    }
}

function addToCart(productId) {
    const product = sampleProducts.find(p => p.id === productId);
    if (!product) return;
    
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    showToast('تم إضافة المنتج للسلة', 'success');
}

function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    showToast('تم حذف المنتج من السلة', 'info');
}

function updateCartQuantity(productId, quantity) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        if (quantity <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = quantity;
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartUI();
        }
    }
}

function updateCartUI() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = document.querySelector('.cart-count');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    // تحديث عدد العناصر
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
    
    // تحديث قائمة العناصر
    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="empty-cart">عربة التسوق فارغة</p>';
        } else {
            cartItems.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <div class="cart-item-image">
                        <span style="font-size: 2rem;">${item.image}</span>
                    </div>
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>${item.price} ريال</p>
                        <div class="cart-item-controls">
                            <button onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
                            <button onclick="removeFromCart(${item.id})" class="remove-item">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }
    
    // تحديث المجموع
    if (cartTotal) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = `${total} ريال`;
    }
}

// ========== الإشعارات ==========
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-${getToastIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    // إظهار الإشعار
    setTimeout(() => toast.classList.add('show'), 100);
    
    // إخفاء الإشعار
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => document.body.removeChild(toast), 300);
    }, 3000);
}

function getToastIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// ========== أحداث عامة ==========
function initEventListeners() {
    // مفاتيح الاختصار
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'k') {
            e.preventDefault();
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.focus();
            }
        }
        
        if (e.key === 'Escape') {
            // إغلاق جميع النوافذ المنبثقة
            document.querySelectorAll('.modal, .cart-modal').forEach(modal => {
                modal.classList.remove('active');
            });
        }
    });
    
    // تأثير النقر (Ripple Effect)
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-ripple')) {
            createRipple(e);
        }
    });
}

function createRipple(event) {
    const button = event.target;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    const ripple = document.createElement('span');
    ripple.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    `;
    
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// ========== وظائف مساعدة ==========
function formatPrice(price) {
    return new Intl.NumberFormat('ar-SA', {
        style: 'currency',
        currency: 'SAR'
    }).format(price);
}

function formatDate(date) {
    return new Intl.DateTimeFormat('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(date);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// تصدير الوظائف للاستخدام في ملفات أخرى
window.sampleProducts = sampleProducts;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateCartQuantity = updateCartQuantity;
window.viewProduct = viewProduct;
window.showToast = showToast;
