// ========== مدير صفحة تفاصيل المنتج ==========
class ProductDetailsManager {
    constructor() {
        this.currentProduct = null;
        this.selectedImage = 0;
        this.quantity = 1;
        this.reviews = [];
        this.relatedProducts = [];
        this.init();
    }

    init() {
        this.loadProductDetails();
        this.bindEvents();
        this.initImageGallery();
        this.loadReviews();
        this.loadRelatedProducts();
    }

    loadProductDetails() {
        // الحصول على معرف المنتج من localStorage أو URL
        const productId = this.getProductId();
        
        if (!productId) {
            this.showError('لم يتم العثور على المنتج');
            return;
        }

        // الحصول على بيانات المنتج
        this.currentProduct = this.getProductById(productId);
        
        if (!this.currentProduct) {
            this.showError('المنتج غير موجود');
            return;
        }

        this.renderProductDetails();
        this.updateBreadcrumb();
        this.initZoom();
    }

    getProductId() {
        // من localStorage أولاً
        const storedId = localStorage.getItem('selectedProductId');
        if (storedId) {
            localStorage.removeItem('selectedProductId');
            return parseInt(storedId);
        }

        // من URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const urlId = urlParams.get('id');
        if (urlId) {
            return parseInt(urlId);
        }

        // من URL path
        const pathId = window.location.pathname.split('/').pop();
        if (pathId && !isNaN(pathId)) {
            return parseInt(pathId);
        }

        return null;
    }

    getProductById(id) {
        const products = window.sampleProducts || [];
        return products.find(product => product.id === id);
    }

    renderProductDetails() {
        if (!this.currentProduct) return;

        const product = this.currentProduct;
        const discount = product.originalPrice ? 
            Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

        // رندر معلومات المنتج الأساسية
        this.renderBasicInfo(product, discount);
        
        // رندر معرض الصور
        this.renderImageGallery(product);
        
        // رندر المواصفات
        this.renderSpecifications(product);
        
        // رندر تفاصيل إضافية
        this.renderAdditionalDetails(product);
        
        // تحديث عنوان الصفحة
        document.title = `${product.name} - متجرنا`;
        
        // تحديث meta tags
        this.updateMetaTags(product);
    }

    renderBasicInfo(product, discount) {
        const productInfo = document.querySelector('.product-info');
        if (!productInfo) return;

        productInfo.innerHTML = `
            <div class="product-badges">
                ${this.isNewProduct(product) ? '<span class="badge badge-new">جديد</span>' : ''}
                ${discount > 0 ? `<span class="badge badge-sale">خصم ${discount}%</span>` : ''}
                ${!product.inStock ? '<span class="badge badge-out-of-stock">نفد المخزون</span>' : ''}
            </div>
            
            <div class="product-category">${this.getCategoryName(product.category)}</div>
            
            <h1 class="product-title">${product.name}</h1>
            
            <div class="product-rating">
                <div class="stars">${this.createStars(product.rating)}</div>
                <span class="rating-number">${product.rating}</span>
                <span class="reviews-count">(${this.reviews.length} تقييم)</span>
                <a href="#reviews" class="add-review-link">إضافة تقييم</a>
            </div>
            
            <div class="product-price">
                <span class="current-price">${product.price} ريال</span>
                ${product.originalPrice ? `<span class="original-price">${product.originalPrice} ريال</span>` : ''}
                ${discount > 0 ? `<span class="discount-amount">وفر ${product.originalPrice - product.price} ريال</span>` : ''}
            </div>
            
            <div class="product-description">
                <p>${product.description}</p>
            </div>
            
            <div class="product-options">
                <div class="quantity-selector">
                    <label>الكمية:</label>
                    <div class="quantity-controls">
                        <button class="quantity-btn minus" ${this.quantity <= 1 ? 'disabled' : ''}>
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="quantity-input" value="${this.quantity}" min="1" max="10">
                        <button class="quantity-btn plus" ${this.quantity >= 10 ? 'disabled' : ''}>
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
                
                <div class="product-actions">
                    <button class="add-to-cart-btn btn-primary ${!product.inStock ? 'disabled' : ''}" 
                            ${!product.inStock ? 'disabled' : ''}>
                        <i class="fas fa-cart-plus"></i>
                        ${product.inStock ? 'أضف إلى السلة' : 'نفد المخزون'}
                    </button>
                    
                    <button class="buy-now-btn btn-secondary ${!product.inStock ? 'disabled' : ''}"
                            ${!product.inStock ? 'disabled' : ''}>
                        <i class="fas fa-bolt"></i>
                        اشتر الآن
                    </button>
                    
                    <button class="wishlist-btn btn-outline" title="أضف للمفضلة">
                        <i class="far fa-heart"></i>
                    </button>
                    
                    <button class="share-btn btn-outline" title="مشاركة">
                        <i class="fas fa-share-alt"></i>
                    </button>
                </div>
            </div>
            
            <div class="product-meta">
                <div class="meta-item">
                    <i class="fas fa-truck"></i>
                    <span>شحن مجاني للطلبات أكثر من 200 ريال</span>
                </div>
                <div class="meta-item">
                    <i class="fas fa-undo"></i>
                    <span>إمكانية الإرجاع خلال 30 يوم</span>
                </div>
                <div class="meta-item">
                    <i class="fas fa-shield-alt"></i>
                    <span>ضمان الجودة</span>
                </div>
                <div class="meta-item">
                    <i class="fas fa-headset"></i>
                    <span>دعم فني 24/7</span>
                </div>
            </div>
        `;
    }

    renderImageGallery(product) {
        const imageGallery = document.querySelector('.product-images');
        if (!imageGallery) return;

        // إنشاء صور متعددة للمنتج (محاكاة)
        const images = this.generateProductImages(product);
        
        imageGallery.innerHTML = `
            <div class="main-image">
                <div class="image-container">
                    <span class="product-emoji main" style="font-size: 12rem;">${images[this.selectedImage]}</span>
                    <div class="image-overlay">
                        <button class="zoom-btn" title="تكبير الصورة">
                            <i class="fas fa-search-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
            
            <div class="thumbnails">
                ${images.map((img, index) => `
                    <div class="thumbnail ${index === this.selectedImage ? 'active' : ''}" data-index="${index}">
                        <span class="product-emoji" style="font-size: 2rem;">${img}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    generateProductImages(product) {
        // إنشاء صور متعددة للمنتج حسب فئته
        const baseEmoji = product.image;
        const variations = {
            '📱': ['📱', '📲', '💻', '⌚'],
            '👕': ['👕', '👔', '🧥', '👗'],
            '🏠': ['🏠', '🪑', '🛏️', '🚿'],
            '⚽': ['⚽', '🏀', '🎾', '🏐']
        };
        
        return variations[baseEmoji] || [baseEmoji, baseEmoji, baseEmoji, baseEmoji];
    }

    renderSpecifications(product) {
        const specificationsTab = document.querySelector('#specifications');
        if (!specificationsTab) return;

        const specs = this.generateSpecifications(product);
        
        specificationsTab.innerHTML = `
            <div class="specifications-grid">
                ${Object.entries(specs).map(([key, value]) => `
                    <div class="spec-item">
                        <span class="spec-label">${key}:</span>
                        <span class="spec-value">${value}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    generateSpecifications(product) {
        // إنشاء مواصفات حسب فئة المنتج
        const specs = {
            'electronics': {
                'العلامة التجارية': 'تك برو',
                'رقم الموديل': `TP-${product.id}`,
                'الضمان': 'سنتان',
                'المنشأ': 'كوريا الجنوبية',
                'الوزن': '250 جرام'
            },
            'clothing': {
                'العلامة التجارية': 'فاشن ستايل',
                'المقاس': 'L, M, S متوفر',
                'الخامة': '100% قطن',
                'العناية': 'غسيل بالماء البارد',
                'المنشأ': 'تركيا'
            },
            'home': {
                'العلامة التجارية': 'هوم كومفورت',
                'المواد': 'خشب طبيعي',
                'الأبعاد': '120 × 80 × 40 سم',
                'التجميع': 'مطلوب',
                'الضمان': 'سنة واحدة'
            },
            'sports': {
                'العلامة التجارية': 'سبورت برو',
                'المقاس': 'قياس موحد',
                'المادة': 'جلد طبيعي',
                'الاستخدام': 'داخلي وخارجي',
                'الضمان': '6 أشهر'
            }
        };

        return specs[product.category] || {
            'العلامة التجارية': 'متجرنا',
            'رقم المنتج': `PRD-${product.id}`,
            'الضمان': 'حسب المواصفات',
            'التوفر': product.inStock ? 'متوفر' : 'نفد المخزون'
        };
    }

    renderAdditionalDetails(product) {
        const reviewsTab = document.querySelector('#reviews');
        const shippingTab = document.querySelector('#shipping');
        
        if (reviewsTab) {
            this.renderReviews(reviewsTab);
        }
        
        if (shippingTab) {
            this.renderShippingInfo(shippingTab);
        }
    }

    renderReviews(container) {
        container.innerHTML = `
            <div class="reviews-summary">
                <div class="rating-overview">
                    <div class="average-rating">
                        <span class="rating-number">${this.currentProduct.rating}</span>
                        <div class="stars">${this.createStars(this.currentProduct.rating)}</div>
                        <span class="total-reviews">${this.reviews.length} تقييم</span>
                    </div>
                    <div class="rating-breakdown">
                        ${[5,4,3,2,1].map(star => {
                            const count = this.reviews.filter(r => Math.floor(r.rating) === star).length;
                            const percentage = this.reviews.length > 0 ? (count / this.reviews.length) * 100 : 0;
                            return `
                                <div class="rating-row">
                                    <span>${star} نجوم</span>
                                    <div class="rating-bar">
                                        <div class="rating-fill" style="width: ${percentage}%"></div>
                                    </div>
                                    <span>${count}</span>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
            
            <div class="reviews-list">
                ${this.reviews.length > 0 ? this.reviews.map(review => `
                    <div class="review-item">
                        <div class="review-header">
                            <div class="reviewer-info">
                                <span class="reviewer-name">${review.name}</span>
                                <div class="review-rating">${this.createStars(review.rating)}</div>
                            </div>
                            <span class="review-date">${this.formatDate(review.date)}</span>
                        </div>
                        <div class="review-content">
                            <p>${review.comment}</p>
                        </div>
                        <div class="review-actions">
                            <button class="helpful-btn">
                                <i class="far fa-thumbs-up"></i>
                                مفيد (${review.helpful || 0})
                            </button>
                        </div>
                    </div>
                `).join('') : '<p class="no-reviews">لا توجد تقييمات بعد. كن أول من يقيم هذا المنتج!</p>'}
            </div>
            
            <div class="add-review-section">
                <h3>أضف تقييمك</h3>
                <form class="review-form">
                    <div class="form-group">
                        <label>التقييم:</label>
                        <div class="star-rating-input">
                            ${[1,2,3,4,5].map(star => `
                                <input type="radio" name="rating" value="${star}" id="star${star}">
                                <label for="star${star}"><i class="fas fa-star"></i></label>
                            `).join('')}
                        </div>
                    </div>
                    <div class="form-group">
                        <label>الاسم:</label>
                        <input type="text" name="name" required>
                    </div>
                    <div class="form-group">
                        <label>التعليق:</label>
                        <textarea name="comment" rows="4" required></textarea>
                    </div>
                    <button type="submit" class="btn-primary">إرسال التقييم</button>
                </form>
            </div>
        `;
    }

    renderShippingInfo(container) {
        container.innerHTML = `
            <div class="shipping-info">
                <div class="shipping-option">
                    <div class="option-header">
                        <i class="fas fa-truck"></i>
                        <h3>الشحن العادي</h3>
                        <span class="price">مجاني</span>
                    </div>
                    <p>يصل خلال 3-5 أيام عمل للطلبات أكثر من 200 ريال</p>
                </div>
                
                <div class="shipping-option">
                    <div class="option-header">
                        <i class="fas fa-bolt"></i>
                        <h3>الشحن السريع</h3>
                        <span class="price">25 ريال</span>
                    </div>
                    <p>يصل خلال 1-2 يوم عمل</p>
                </div>
                
                <div class="shipping-option">
                    <div class="option-header">
                        <i class="fas fa-motorcycle"></i>
                        <h3>التوصيل في نفس اليوم</h3>
                        <span class="price">50 ريال</span>
                    </div>
                    <p>متوفر في المدن الرئيسية فقط</p>
                </div>
            </div>
            
            <div class="return-policy">
                <h3><i class="fas fa-undo"></i> سياسة الإرجاع</h3>
                <ul>
                    <li>إمكانية الإرجاع خلال 30 يوم من تاريخ الشراء</li>
                    <li>المنتج يجب أن يكون في حالته الأصلية</li>
                    <li>الإرجاع مجاني للمنتجات المعيبة</li>
                    <li>رسوم إرجاع 15 ريال للمنتجات السليمة</li>
                </ul>
            </div>
        `;
    }

    bindEvents() {
        // أحداث معرض الصور
        document.addEventListener('click', (e) => {
            if (e.target.closest('.thumbnail')) {
                const index = parseInt(e.target.closest('.thumbnail').dataset.index);
                this.changeImage(index);
            }
            
            if (e.target.closest('.zoom-btn')) {
                this.openImageZoom();
            }
        });

        // أحداث التحكم في الكمية
        document.addEventListener('click', (e) => {
            if (e.target.closest('.quantity-btn.plus')) {
                this.changeQuantity(1);
            }
            
            if (e.target.closest('.quantity-btn.minus')) {
                this.changeQuantity(-1);
            }
        });

        // حدث تغيير الكمية مباشرة
        document.addEventListener('input', (e) => {
            if (e.target.classList.contains('quantity-input')) {
                const newQuantity = parseInt(e.target.value);
                if (newQuantity >= 1 && newQuantity <= 10) {
                    this.quantity = newQuantity;
                    this.updateQuantityButtons();
                }
            }
        });

        // أحداث الأزرار الرئيسية
        document.addEventListener('click', (e) => {
            if (e.target.closest('.add-to-cart-btn')) {
                this.addToCart();
            }
            
            if (e.target.closest('.buy-now-btn')) {
                this.buyNow();
            }
            
            if (e.target.closest('.wishlist-btn')) {
                this.toggleWishlist();
            }
            
            if (e.target.closest('.share-btn')) {
                this.shareProduct();
            }
        });

        // أحداث التبويبات
        document.addEventListener('click', (e) => {
            if (e.target.closest('.tab-btn')) {
                const tabId = e.target.closest('.tab-btn').dataset.tab;
                this.switchTab(tabId);
            }
        });

        // أحداث النموذج
        document.addEventListener('submit', (e) => {
            if (e.target.classList.contains('review-form')) {
                e.preventDefault();
                this.submitReview(e.target);
            }
        });
    }

    initImageGallery() {
        // تهيئة تأثيرات معرض الصور
        this.addImageHoverEffect();
    }

    addImageHoverEffect() {
        document.addEventListener('mousemove', (e) => {
            const imageContainer = e.target.closest('.image-container');
            if (imageContainer) {
                const rect = imageContainer.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                
                const emoji = imageContainer.querySelector('.product-emoji.main');
                if (emoji) {
                    emoji.style.transformOrigin = `${x}% ${y}%`;
                }
            }
        });
    }

    changeImage(index) {
        this.selectedImage = index;
        
        // تحديث الصورة الرئيسية
        const mainImage = document.querySelector('.product-emoji.main');
        const thumbnails = document.querySelectorAll('.thumbnail');
        const images = this.generateProductImages(this.currentProduct);
        
        if (mainImage) {
            mainImage.textContent = images[index];
            mainImage.style.animation = 'none';
            setTimeout(() => {
                mainImage.style.animation = 'fadeIn 0.3s ease';
            }, 10);
        }
        
        // تحديث الصور المصغرة
        thumbnails.forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
    }

    changeQuantity(change) {
        const newQuantity = this.quantity + change;
        if (newQuantity >= 1 && newQuantity <= 10) {
            this.quantity = newQuantity;
            
            const quantityInput = document.querySelector('.quantity-input');
            if (quantityInput) {
                quantityInput.value = this.quantity;
            }
            
            this.updateQuantityButtons();
        }
    }

    updateQuantityButtons() {
        const minusBtn = document.querySelector('.quantity-btn.minus');
        const plusBtn = document.querySelector('.quantity-btn.plus');
        
        if (minusBtn) {
            minusBtn.disabled = this.quantity <= 1;
        }
        
        if (plusBtn) {
            plusBtn.disabled = this.quantity >= 10;
        }
    }

    addToCart() {
        if (!this.currentProduct || !this.currentProduct.inStock) {
            this.showToast('المنتج غير متوفر', 'error');
            return;
        }

        const button = document.querySelector('.add-to-cart-btn');
        button.classList.add('loading');
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإضافة...';

        setTimeout(() => {
            // إضافة المنتج للسلة
            if (window.cartManager) {
                window.cartManager.addToCart(this.currentProduct.id, this.quantity);
            } else if (window.addToCart) {
                for (let i = 0; i < this.quantity; i++) {
                    window.addToCart(this.currentProduct.id);
                }
            }

            button.classList.remove('loading');
            button.innerHTML = '<i class="fas fa-check"></i> تم الإضافة بنجاح';
            
            setTimeout(() => {
                button.innerHTML = '<i class="fas fa-cart-plus"></i> أضف إلى السلة';
            }, 2000);

            this.showToast(`تم إضافة ${this.quantity} من ${this.currentProduct.name} إلى السلة`, 'success');
        }, 500);
    }

    buyNow() {
        if (!this.currentProduct || !this.currentProduct.inStock) {
            this.showToast('المنتج غير متوفر', 'error');
            return;
        }

        // إضافة للسلة والانتقال للدفع
        this.addToCart();
        
        setTimeout(() => {
            if (window.cartManager && window.cartManager.openCheckout) {
                window.cartManager.openCheckout();
            } else {
                window.location.href = 'checkout.html';
            }
        }, 1000);
    }

    toggleWishlist() {
        const button = document.querySelector('.wishlist-btn');
        const icon = button.querySelector('i');
        
        if (icon.classList.contains('far')) {
            icon.classList.remove('far');
            icon.classList.add('fas');
            button.classList.add('active');
            this.showToast('تم إضافة المنتج للمفضلة', 'success');
        } else {
            icon.classList.remove('fas');
            icon.classList.add('far');
            button.classList.remove('active');
            this.showToast('تم إزالة المنتج من المفضلة', 'info');
        }
    }

    shareProduct() {
        if (navigator.share) {
            navigator.share({
                title: this.currentProduct.name,
                text: this.currentProduct.description,
                url: window.location.href
            });
        } else {
            // نسخ الرابط للحافظة
            navigator.clipboard.writeText(window.location.href).then(() => {
                this.showToast('تم نسخ رابط المنتج', 'success');
            });
        }
    }

    switchTab(tabId) {
        // إزالة التفعيل من جميع التبويبات
        document.querySelectorAll('.tab-btn, .tab-content').forEach(el => {
            el.classList.remove('active');
        });
        
        // تفعيل التبويب المحدد
        const tabBtn = document.querySelector(`[data-tab="${tabId}"]`);
        const tabContent = document.getElementById(tabId);
        
        if (tabBtn && tabContent) {
            tabBtn.classList.add('active');
            tabContent.classList.add('active');
        }
    }

    submitReview(form) {
        const formData = new FormData(form);
        const reviewData = {
            rating: parseInt(formData.get('rating')),
            name: formData.get('name'),
            comment: formData.get('comment'),
            date: new Date(),
            helpful: 0
        };

        if (!reviewData.rating) {
            this.showToast('يرجى اختيار تقييم', 'error');
            return;
        }

        // إضافة التقييم
        this.reviews.push(reviewData);
        
        // إعادة رندر التقييمات
        const reviewsTab = document.querySelector('#reviews');
        if (reviewsTab) {
            this.renderReviews(reviewsTab);
        }

        this.showToast('تم إرسال التقييم بنجاح', 'success');
    }

    loadReviews() {
        // محاكاة تحميل التقييمات
        this.reviews = [
            {
                name: 'أحمد محمد',
                rating: 5,
                comment: 'منتج ممتاز وجودة عالية، أنصح به بشدة!',
                date: new Date('2024-01-15'),
                helpful: 12
            },
            {
                name: 'فاطمة أحمد',
                rating: 4,
                comment: 'جيد جداً لكن التوصيل كان متأخر قليلاً',
                date: new Date('2024-01-10'),
                helpful: 8
            },
            {
                name: 'محمد سالم',
                rating: 5,
                comment: 'تماماً كما هو موصوف، شكراً لكم',
                date: new Date('2024-01-05'),
                helpful: 15
            }
        ];
    }

    loadRelatedProducts() {
        const products = window.sampleProducts || [];
        this.relatedProducts = products
            .filter(p => p.id !== this.currentProduct.id && p.category === this.currentProduct.category)
            .slice(0, 4);
        
        this.renderRelatedProducts();
    }

    renderRelatedProducts() {
        const relatedSection = document.querySelector('.related-products .products-grid');
        if (!relatedSection) return;

        relatedSection.innerHTML = this.relatedProducts.map(product => `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">
                    <span class="product-emoji" style="font-size: 3rem;">${product.image}</span>
                </div>
                <div class="product-info">
                    <h3 class="product-title">${product.name}</h3>
                    <div class="product-rating">
                        <div class="stars">${this.createStars(product.rating)}</div>
                    </div>
                    <div class="product-price">
                        <span class="current-price">${product.price} ريال</span>
                    </div>
                    <button class="btn-primary view-product" data-product-id="${product.id}">
                        عرض المنتج
                    </button>
                </div>
            </div>
        `).join('');

        // إضافة مستمعي الأحداث للمنتجات المشابهة
        relatedSection.addEventListener('click', (e) => {
            if (e.target.closest('.view-product')) {
                const productId = e.target.closest('.view-product').dataset.productId;
                localStorage.setItem('selectedProductId', productId);
                window.location.reload();
            }
        });
    }

    updateBreadcrumb() {
        const breadcrumb = document.querySelector('.breadcrumb');
        if (breadcrumb && this.currentProduct) {
            const categoryName = this.getCategoryName(this.currentProduct.category);
            breadcrumb.innerHTML = `
                <a href="index.html">الرئيسية</a>
                <i class="fas fa-chevron-left"></i>
                <a href="products.html">المنتجات</a>
                <i class="fas fa-chevron-left"></i>
                <a href="products.html?category=${this.currentProduct.category}">${categoryName}</a>
                <i class="fas fa-chevron-left"></i>
                <span>${this.currentProduct.name}</span>
            `;
        }
    }

    updateMetaTags(product) {
        // تحديث meta description
        const metaDescription = document.querySelector('meta[name="description"]');
        if (metaDescription) {
            metaDescription.content = product.description;
        }

        // تحديث Open Graph tags
        const ogTitle = document.querySelector('meta[property="og:title"]');
        const ogDescription = document.querySelector('meta[property="og:description"]');
        
        if (ogTitle) ogTitle.content = product.name;
        if (ogDescription) ogDescription.content = product.description;
    }

    openImageZoom() {
        const images = this.generateProductImages(this.currentProduct);
        const currentImage = images[this.selectedImage];
        
        // إنشاء modal للتكبير
        const modal = document.createElement('div');
        modal.className = 'image-zoom-modal';
        modal.innerHTML = `
            <div class="zoom-overlay">
                <div class="zoom-container">
                    <button class="close-zoom">
                        <i class="fas fa-times"></i>
                    </button>
                    <span class="zoomed-emoji" style="font-size: 20rem;">${currentImage}</span>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // إضافة حدث الإغلاق
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.closest('.close-zoom')) {
                document.body.removeChild(modal);
            }
        });
    }

    initZoom() {
        // إضافة أنماط CSS للتكبير
        const zoomStyles = `
            .image-zoom-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.9);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                animation: fadeIn 0.3s ease;
            }
            
            .zoom-container {
                position: relative;
                text-align: center;
            }
            
            .close-zoom {
                position: absolute;
                top: -50px;
                right: -50px;
                background: rgba(255, 255, 255, 0.2);
                border: none;
                color: white;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                cursor: pointer;
                font-size: 1.2rem;
            }
            
            .zoomed-emoji {
                animation: zoomIn 0.3s ease;
            }
            
            @keyframes zoomIn {
                from {
                    transform: scale(0.8);
                    opacity: 0;
                }
                to {
                    transform: scale(1);
                    opacity: 1;
                }
            }
        `;
        
        const styleSheet = document.createElement('style');
        styleSheet.textContent = zoomStyles;
        document.head.appendChild(styleSheet);
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `
            <div class="error-content">
                <i class="fas fa-exclamation-triangle"></i>
                <h2>خطأ</h2>
                <p>${message}</p>
                <a href="products.html" class="btn-primary">تصفح المنتجات</a>
            </div>
        `;
        
        document.body.innerHTML = '';
        document.body.appendChild(errorDiv);
    }

    // وظائف مساعدة مشتركة
    createStars(rating) {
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

    getCategoryName(category) {
        const categories = {
            'electronics': 'إلكترونيات',
            'clothing': 'ملابس',
            'home': 'منزل وحديقة',
            'sports': 'رياضة'
        };
        return categories[category] || category;
    }

    isNewProduct(product) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return product.createdAt && new Date(product.createdAt) > thirtyDaysAgo;
    }

    formatDate(date) {
        return new Date(date).toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    showToast(message, type = 'info') {
        if (window.showToast) {
            window.showToast(message, type);
        }
    }
}

// تهيئة مدير تفاصيل المنتج
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.product-details')) {
        window.productDetailsManager = new ProductDetailsManager();
    }
});
