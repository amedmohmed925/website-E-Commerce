// ========== مدير صفحة المنتجات ==========
class ProductsManager {
    constructor() {
        this.products = window.sampleProducts || [];
        this.filteredProducts = [...this.products];
        this.currentPage = 1;
        this.productsPerPage = 12;
        this.currentFilters = {
            search: '',
            category: '',
            priceRange: '',
            sort: 'name'
        };
        this.init();
    }

    init() {
        this.loadProducts();
        this.initFilters();
        this.bindEvents();
        this.initInfiniteScroll();
    }

    loadProducts() {
        this.applyFilters();
        this.renderProducts();
        this.renderPagination();
    }

    initFilters() {
        // تطبيق الفلاتر من الـ URL
        const urlParams = new URLSearchParams(window.location.search);
        
        if (urlParams.get('search')) {
            this.currentFilters.search = urlParams.get('search');
            const searchInput = document.getElementById('searchInput');
            if (searchInput) searchInput.value = this.currentFilters.search;
        }
        
        if (urlParams.get('category')) {
            this.currentFilters.category = urlParams.get('category');
            const categoryFilter = document.getElementById('categoryFilter');
            if (categoryFilter) categoryFilter.value = this.currentFilters.category;
        }
    }

    bindEvents() {
        // البحث
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');
        
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce((e) => {
                this.currentFilters.search = e.target.value;
                this.currentPage = 1;
                this.loadProducts();
                this.updateURL();
            }, 300));
            
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.currentFilters.search = e.target.value;
                    this.currentPage = 1;
                    this.loadProducts();
                    this.updateURL();
                }
            });
        }
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                if (searchInput) {
                    this.currentFilters.search = searchInput.value;
                    this.currentPage = 1;
                    this.loadProducts();
                    this.updateURL();
                }
            });
        }

        // فلاتر الفئات والأسعار والترتيب
        const filters = ['categoryFilter', 'priceFilter', 'sortFilter'];
        filters.forEach(filterId => {
            const filterElement = document.getElementById(filterId);
            if (filterElement) {
                filterElement.addEventListener('change', (e) => {
                    const filterType = filterId.replace('Filter', '');
                    this.currentFilters[filterType === 'sort' ? 'sort' : filterType === 'category' ? 'category' : 'priceRange'] = e.target.value;
                    this.currentPage = 1;
                    this.loadProducts();
                    this.updateURL();
                });
            }
        });

        // أحداث المنتجات
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart') || e.target.closest('.add-to-cart')) {
                e.preventDefault();
                const button = e.target.classList.contains('add-to-cart') ? e.target : e.target.closest('.add-to-cart');
                const productId = parseInt(button.dataset.productId);
                this.addToCart(productId, button);
            }
            
            if (e.target.classList.contains('view-details') || e.target.closest('.view-details')) {
                e.preventDefault();
                const button = e.target.classList.contains('view-details') ? e.target : e.target.closest('.view-details');
                const productId = parseInt(button.dataset.productId);
                this.viewProductDetails(productId);
            }
        });
    }

    initInfiniteScroll() {
        const loadMoreBtn = document.createElement('button');
        loadMoreBtn.className = 'btn btn-outline load-more-btn';
        loadMoreBtn.innerHTML = '<i class="fas fa-plus"></i> عرض المزيد';
        loadMoreBtn.style.display = 'none';
        
        const productsSection = document.querySelector('.products-section .container');
        if (productsSection) {
            productsSection.appendChild(loadMoreBtn);
            
            loadMoreBtn.addEventListener('click', () => {
                this.currentPage++;
                this.loadMoreProducts();
            });
        }

        // تمرير لانهائي تلقائي
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && this.hasMoreProducts()) {
                this.currentPage++;
                this.loadMoreProducts();
            }
        }, { threshold: 0.1 });

        if (loadMoreBtn) {
            observer.observe(loadMoreBtn);
        }
    }

    applyFilters() {
        this.filteredProducts = this.products.filter(product => {
            // فلتر البحث
            if (this.currentFilters.search) {
                const searchTerm = this.currentFilters.search.toLowerCase();
                if (!product.name.toLowerCase().includes(searchTerm) &&
                    !product.description.toLowerCase().includes(searchTerm)) {
                    return false;
                }
            }

            // فلتر الفئة
            if (this.currentFilters.category && product.category !== this.currentFilters.category) {
                return false;
            }

            // فلتر السعر
            if (this.currentFilters.priceRange) {
                const [min, max] = this.currentFilters.priceRange.includes('+') ?
                    [parseInt(this.currentFilters.priceRange), Infinity] :
                    this.currentFilters.priceRange.split('-').map(Number);
                
                if (product.price < min || product.price > max) {
                    return false;
                }
            }

            return true;
        });

        // تطبيق الترتيب
        this.sortProducts();
    }

    sortProducts() {
        switch (this.currentFilters.sort) {
            case 'price-low':
                this.filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                this.filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                this.filteredProducts.sort((a, b) => b.rating - a.rating);
                break;
            case 'name':
            default:
                this.filteredProducts.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
                break;
        }
    }

    renderProducts() {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;

        this.showLoading();

        // محاكاة تأخير التحميل
        setTimeout(() => {
            const startIndex = (this.currentPage - 1) * this.productsPerPage;
            const endIndex = startIndex + this.productsPerPage;
            const productsToShow = this.filteredProducts.slice(0, endIndex);

            if (productsToShow.length === 0) {
                productsGrid.innerHTML = this.renderNoProducts();
            } else {
                productsGrid.innerHTML = productsToShow.map(product => 
                    this.createProductCard(product)
                ).join('');
            }

            this.hideLoading();
            this.updateLoadMoreButton();
            this.animateProducts();
        }, 300);
    }

    loadMoreProducts() {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;

        const startIndex = (this.currentPage - 1) * this.productsPerPage;
        const endIndex = startIndex + this.productsPerPage;
        const newProducts = this.filteredProducts.slice(startIndex, endIndex);

        newProducts.forEach(product => {
            const productCard = document.createElement('div');
            productCard.innerHTML = this.createProductCard(product);
            productCard.classList.add('animate-new-product');
            productsGrid.appendChild(productCard.firstElementChild);
        });

        this.updateLoadMoreButton();
    }

    createProductCard(product) {
        const discount = product.originalPrice ? 
            Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
        
        const isNew = this.isNewProduct(product);
        const isSale = discount > 0;
        
        return `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">
                    <span class="product-emoji" style="font-size: 3rem;">${product.image}</span>
                    <div class="product-badges">
                        ${isNew ? '<span class="badge badge-new">جديد</span>' : ''}
                        ${isSale ? `<span class="badge badge-sale">-${discount}%</span>` : ''}
                        ${!product.inStock ? '<span class="badge badge-out-of-stock">نفد المخزون</span>' : ''}
                    </div>
                    <div class="product-overlay">
                        <button class="quick-view-btn" data-product-id="${product.id}" title="عرض سريع">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="wishlist-btn" data-product-id="${product.id}" title="أضف للمفضلة">
                            <i class="far fa-heart"></i>
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-category">${this.getCategoryName(product.category)}</div>
                    <h3 class="product-title">${product.name}</h3>
                    <div class="product-rating">
                        <div class="stars">${this.createStars(product.rating)}</div>
                        <span class="rating-text">(${product.rating})</span>
                    </div>
                    <div class="product-price">
                        <span class="current-price">${product.price} ريال</span>
                        ${product.originalPrice ? `<span class="original-price">${product.originalPrice} ريال</span>` : ''}
                    </div>
                    <div class="product-actions">
                        <button class="add-to-cart btn-primary ${!product.inStock ? 'disabled' : ''}" 
                                data-product-id="${product.id}" 
                                ${!product.inStock ? 'disabled' : ''}>
                            <i class="fas fa-cart-plus"></i>
                            ${product.inStock ? 'أضف للسلة' : 'نفد المخزون'}
                        </button>
                        <button class="view-details btn-secondary" data-product-id="${product.id}">
                            <i class="fas fa-info-circle"></i>
                            التفاصيل
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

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

    renderNoProducts() {
        return `
            <div class="no-products">
                <div class="no-products-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h3>لم يتم العثور على منتجات</h3>
                <p>جرب تعديل البحث أو الفلاتر للعثور على ما تريد</p>
                <button class="btn btn-primary" onclick="this.clearFilters()">
                    <i class="fas fa-refresh"></i>
                    مسح الفلاتر
                </button>
            </div>
        `;
    }

    renderPagination() {
        const paginationContainer = document.getElementById('pagination');
        if (!paginationContainer) return;

        const totalPages = Math.ceil(this.filteredProducts.length / this.productsPerPage);
        
        if (totalPages <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }

        let paginationHTML = '';
        
        // زر السابق
        if (this.currentPage > 1) {
            paginationHTML += `<button class="pagination-btn" data-page="${this.currentPage - 1}">
                <i class="fas fa-chevron-right"></i>
            </button>`;
        }

        // أرقام الصفحات
        const maxVisiblePages = 5;
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage < maxVisiblePages - 1) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        if (startPage > 1) {
            paginationHTML += `<button class="pagination-btn" data-page="1">1</button>`;
            if (startPage > 2) {
                paginationHTML += `<span class="pagination-dots">...</span>`;
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `<button class="pagination-btn ${i === this.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                paginationHTML += `<span class="pagination-dots">...</span>`;
            }
            paginationHTML += `<button class="pagination-btn" data-page="${totalPages}">${totalPages}</button>`;
        }

        // زر التالي
        if (this.currentPage < totalPages) {
            paginationHTML += `<button class="pagination-btn" data-page="${this.currentPage + 1}">
                <i class="fas fa-chevron-left"></i>
            </button>`;
        }

        paginationContainer.innerHTML = paginationHTML;

        // إضافة مستمعي الأحداث
        paginationContainer.querySelectorAll('.pagination-btn[data-page]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentPage = parseInt(btn.dataset.page);
                this.renderProducts();
                this.renderPagination();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });
    }

    updateLoadMoreButton() {
        const loadMoreBtn = document.querySelector('.load-more-btn');
        if (loadMoreBtn) {
            if (this.hasMoreProducts()) {
                loadMoreBtn.style.display = 'block';
            } else {
                loadMoreBtn.style.display = 'none';
            }
        }
    }

    hasMoreProducts() {
        return (this.currentPage * this.productsPerPage) < this.filteredProducts.length;
    }

    isNewProduct(product) {
        // منتج جديد إذا كان عمره أقل من 30 يوم
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return product.createdAt && new Date(product.createdAt) > thirtyDaysAgo;
    }

    addToCart(productId, button) {
        const product = this.products.find(p => p.id === productId);
        if (!product || !product.inStock) {
            this.showToast('المنتج غير متوفر', 'error');
            return;
        }

        // تأثير بصري على الزر
        button.classList.add('loading');
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإضافة...';

        setTimeout(() => {
            if (window.cartManager) {
                window.cartManager.addToCart(productId);
            } else if (window.addToCart) {
                window.addToCart(productId);
            }

            button.classList.remove('loading');
            button.innerHTML = '<i class="fas fa-check"></i> تم الإضافة';
            
            setTimeout(() => {
                button.innerHTML = '<i class="fas fa-cart-plus"></i> أضف للسلة';
            }, 2000);
        }, 500);
    }

    viewProductDetails(productId) {
        localStorage.setItem('selectedProductId', productId);
        window.location.href = 'product-details.html';
    }

    clearFilters() {
        this.currentFilters = {
            search: '',
            category: '',
            priceRange: '',
            sort: 'name'
        };
        this.currentPage = 1;

        // مسح قيم الفلاتر في الواجهة
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const priceFilter = document.getElementById('priceFilter');
        const sortFilter = document.getElementById('sortFilter');

        if (searchInput) searchInput.value = '';
        if (categoryFilter) categoryFilter.value = '';
        if (priceFilter) priceFilter.value = '';
        if (sortFilter) sortFilter.value = 'name';

        this.loadProducts();
        this.updateURL();
    }

    updateURL() {
        const params = new URLSearchParams();
        
        if (this.currentFilters.search) params.set('search', this.currentFilters.search);
        if (this.currentFilters.category) params.set('category', this.currentFilters.category);
        if (this.currentFilters.priceRange) params.set('price', this.currentFilters.priceRange);
        if (this.currentFilters.sort !== 'name') params.set('sort', this.currentFilters.sort);

        const newURL = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
        window.history.replaceState({}, '', newURL);
    }

    showLoading() {
        const loadingSpinner = document.getElementById('loadingSpinner');
        if (loadingSpinner) {
            loadingSpinner.style.display = 'block';
        }
    }

    hideLoading() {
        const loadingSpinner = document.getElementById('loadingSpinner');
        if (loadingSpinner) {
            loadingSpinner.style.display = 'none';
        }
    }

    animateProducts() {
        const productCards = document.querySelectorAll('.product-card');
        productCards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
            card.classList.add('animate-card');
        });
    }

    showToast(message, type) {
        if (window.showToast) {
            window.showToast(message, type);
        }
    }

    debounce(func, wait) {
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

    // تصدير البيانات للتحليل
    getFilterStats() {
        return {
            totalProducts: this.products.length,
            filteredProducts: this.filteredProducts.length,
            currentFilters: { ...this.currentFilters },
            currentPage: this.currentPage
        };
    }
}

// تهيئة مدير المنتجات
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('productsGrid')) {
        window.productsManager = new ProductsManager();
    }
});

// أنماط CSS إضافية للمنتجات
const productsStyles = `
    .product-card {
        position: relative;
        overflow: hidden;
    }
    
    .product-image {
        position: relative;
        overflow: hidden;
    }
    
    .product-badges {
        position: absolute;
        top: 10px;
        right: 10px;
        display: flex;
        flex-direction: column;
        gap: 5px;
        z-index: 2;
    }
    
    .badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 0.75rem;
        font-weight: 600;
        text-align: center;
    }
    
    .badge-new {
        background: var(--accent-color);
        color: white;
    }
    
    .badge-sale {
        background: #dc3545;
        color: white;
    }
    
    .badge-out-of-stock {
        background: var(--text-muted);
        color: white;
    }
    
    .product-overlay {
        position: absolute;
        top: 10px;
        left: 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .product-card:hover .product-overlay {
        opacity: 1;
    }
    
    .quick-view-btn,
    .wishlist-btn {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: none;
        background: rgba(255, 255, 255, 0.9);
        color: var(--text-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
    }
    
    .quick-view-btn:hover,
    .wishlist-btn:hover {
        background: var(--primary-color);
        color: white;
        transform: scale(1.1);
    }
    
    .wishlist-btn.active {
        background: var(--primary-color);
        color: white;
    }
    
    .wishlist-btn.active i {
        font-weight: 900;
    }
    
    .product-actions {
        display: flex;
        gap: 8px;
    }
    
    .product-actions .btn-primary {
        flex: 2;
        font-size: 0.9rem;
        padding: 8px 12px;
    }
    
    .product-actions .btn-secondary {
        flex: 1;
        font-size: 0.9rem;
        padding: 8px 12px;
        background: var(--bg-tertiary);
        color: var(--text-primary);
        border: 1px solid var(--border-color);
    }
    
    .product-actions .btn-secondary:hover {
        background: var(--primary-color);
        color: white;
        border-color: var(--primary-color);
    }
    
    .add-to-cart.loading {
        pointer-events: none;
        opacity: 0.7;
    }
    
    .add-to-cart.disabled {
        background: var(--text-muted) !important;
        cursor: not-allowed;
        opacity: 0.6;
    }
    
    .no-products {
        text-align: center;
        padding: 4rem 2rem;
        color: var(--text-muted);
        grid-column: 1 / -1;
    }
    
    .no-products-icon {
        font-size: 4rem;
        margin-bottom: 1rem;
        opacity: 0.5;
    }
    
    .no-products h3 {
        margin-bottom: 1rem;
        color: var(--text-primary);
    }
    
    .no-products p {
        margin-bottom: 2rem;
        line-height: 1.6;
    }
    
    .pagination {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 8px;
        margin-top: 3rem;
        flex-wrap: wrap;
    }
    
    .pagination-btn {
        padding: 10px 15px;
        background: var(--bg-secondary);
        border: 1px solid var(--border-color);
        color: var(--text-primary);
        border-radius: var(--border-radius);
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 0.9rem;
        min-width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .pagination-btn:hover {
        background: var(--primary-color);
        color: white;
        border-color: var(--primary-color);
        transform: translateY(-2px);
    }
    
    .pagination-btn.active {
        background: var(--primary-color);
        color: white;
        border-color: var(--primary-color);
    }
    
    .pagination-dots {
        color: var(--text-muted);
        padding: 0 5px;
    }
    
    .load-more-btn {
        margin: 2rem auto;
        display: block;
        padding: 12px 24px;
    }
    
    .animate-new-product {
        animation: slideInUp 0.5s ease;
    }
    
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .rating-text {
        font-size: 0.85rem;
        color: var(--text-muted);
        margin-right: 5px;
    }
    
    @media (max-width: 768px) {
        .product-overlay {
            opacity: 1;
            position: static;
            flex-direction: row;
            justify-content: center;
            margin-top: 10px;
        }
        
        .quick-view-btn,
        .wishlist-btn {
            width: 32px;
            height: 32px;
        }
        
        .pagination-btn {
            padding: 8px 12px;
            min-width: 40px;
            height: 40px;
            font-size: 0.8rem;
        }
        
        .product-actions {
            flex-direction: column;
        }
        
        .product-actions .btn-secondary {
            flex: none;
        }
    }
`;

// إضافة الأنماط
const productsStyleSheet = document.createElement('style');
productsStyleSheet.textContent = productsStyles;
document.head.appendChild(productsStyleSheet);
