// ========== مدير عربة التسوق ==========
class CartManager {
    constructor() {
        this.cart = this.loadCart();
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateUI();
    }

    bindEvents() {
        // أزرار إضافة للسلة
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart') || e.target.closest('.add-to-cart')) {
                e.preventDefault();
                const button = e.target.classList.contains('add-to-cart') ? e.target : e.target.closest('.add-to-cart');
                const productId = parseInt(button.dataset.productId);
                this.addToCart(productId);
            }
        });

        // فتح وإغلاق عربة التسوق
        const cartBtn = document.getElementById('cartBtn');
        const cartModal = document.getElementById('cartModal');
        const closeCart = document.getElementById('closeCart');

        if (cartBtn) {
            cartBtn.addEventListener('click', () => this.openCart());
        }

        if (closeCart) {
            closeCart.addEventListener('click', () => this.closeCart());
        }

        if (cartModal) {
            cartModal.addEventListener('click', (e) => {
                if (e.target === cartModal) {
                    this.closeCart();
                }
            });
        }

        // زر إتمام الشراء
        const checkoutBtn = document.querySelector('.checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.checkout());
        }

        // مراقبة تغييرات التخزين المحلي
        window.addEventListener('storage', (e) => {
            if (e.key === 'cart') {
                this.cart = this.loadCart();
                this.updateUI();
            }
        });
    }

    loadCart() {
        try {
            const cartData = localStorage.getItem('cart');
            return cartData ? JSON.parse(cartData) : [];
        } catch (error) {
            console.error('خطأ في تحميل عربة التسوق:', error);
            return [];
        }
    }

    saveCart() {
        try {
            localStorage.setItem('cart', JSON.stringify(this.cart));
            
            // إرسال حدث مخصص لتحديث واجهة المستخدم
            window.dispatchEvent(new CustomEvent('cartUpdated', {
                detail: { cart: this.cart }
            }));
        } catch (error) {
            console.error('خطأ في حفظ عربة التسوق:', error);
            this.showError('حدث خطأ في حفظ عربة التسوق');
        }
    }

    addToCart(productId, quantity = 1, options = {}) {
        const product = this.findProduct(productId);
        if (!product) {
            this.showError('المنتج غير متوفر');
            return false;
        }

        if (!product.inStock) {
            this.showError('المنتج غير متوفر في المخزون');
            return false;
        }

        const existingItem = this.cart.find(item => 
            item.id === productId && 
            JSON.stringify(item.options) === JSON.stringify(options)
        );

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                ...product,
                quantity,
                options,
                addedAt: new Date().toISOString()
            });
        }

        this.saveCart();
        this.updateUI();
        this.showSuccess(`تم إضافة ${product.name} إلى السلة`);
        this.animateCartIcon();
        
        return true;
    }

    removeFromCart(productId, options = {}) {
        const initialLength = this.cart.length;
        this.cart = this.cart.filter(item => 
            !(item.id === productId && JSON.stringify(item.options) === JSON.stringify(options))
        );

        if (this.cart.length < initialLength) {
            this.saveCart();
            this.updateUI();
            this.showSuccess('تم حذف المنتج من السلة');
            return true;
        }
        
        return false;
    }

    updateQuantity(productId, newQuantity, options = {}) {
        const item = this.cart.find(item => 
            item.id === productId && 
            JSON.stringify(item.options) === JSON.stringify(options)
        );

        if (!item) return false;

        if (newQuantity <= 0) {
            return this.removeFromCart(productId, options);
        }

        if (newQuantity > 10) {
            this.showError('الحد الأقصى للكمية هو 10 قطع');
            return false;
        }

        item.quantity = newQuantity;
        this.saveCart();
        this.updateUI();
        
        return true;
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateUI();
        this.showSuccess('تم تفريغ السلة');
    }

    getCartTotal() {
        return this.cart.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);
    }

    getCartItemCount() {
        return this.cart.reduce((count, item) => count + item.quantity, 0);
    }

    findProduct(productId) {
        return window.sampleProducts ? window.sampleProducts.find(p => p.id === productId) : null;
    }

    updateUI() {
        this.updateCartCount();
        this.updateCartItems();
        this.updateCartTotal();
    }

    updateCartCount() {
        const cartCountElements = document.querySelectorAll('.cart-count');
        const count = this.getCartItemCount();
        
        cartCountElements.forEach(element => {
            element.textContent = count;
            element.style.display = count > 0 ? 'block' : 'none';
        });
    }

    updateCartItems() {
        const cartItemsContainer = document.getElementById('cartItems');
        if (!cartItemsContainer) return;

        if (this.cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                    <p>عربة التسوق فارغة</p>
                    <a href="products.html" class="btn btn-primary" style="margin-top: 1rem;">
                        <i class="fas fa-shopping-bag"></i>
                        تسوق الآن
                    </a>
                </div>
            `;
            return;
        }

        cartItemsContainer.innerHTML = this.cart.map(item => this.createCartItemHTML(item)).join('');
        this.bindCartItemEvents();
    }

    createCartItemHTML(item) {
        const optionsText = Object.entries(item.options || {})
            .map(([key, value]) => `${key}: ${value}`)
            .join(', ');

        return `
            <div class="cart-item" data-product-id="${item.id}">
                <div class="cart-item-image">
                    <span style="font-size: 2rem;">${item.image}</span>
                </div>
                <div class="cart-item-info">
                    <h4 class="cart-item-title">${item.name}</h4>
                    ${optionsText ? `<p class="cart-item-options">${optionsText}</p>` : ''}
                    <div class="cart-item-price">
                        <span class="price">${item.price} ريال</span>
                        ${item.originalPrice ? `<span class="original-price">${item.originalPrice} ريال</span>` : ''}
                    </div>
                    <div class="cart-item-controls">
                        <div class="quantity-controls">
                            <button class="quantity-btn decrease" data-action="decrease">
                                <i class="fas fa-minus"></i>
                            </button>
                            <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="10">
                            <button class="quantity-btn increase" data-action="increase">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                        <button class="remove-item" data-action="remove" title="حذف من السلة">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                    <div class="cart-item-total">
                        المجموع: <strong>${item.price * item.quantity} ريال</strong>
                    </div>
                </div>
            </div>
        `;
    }

    bindCartItemEvents() {
        const cartItemsContainer = document.getElementById('cartItems');
        if (!cartItemsContainer) return;

        cartItemsContainer.addEventListener('click', (e) => {
            const cartItem = e.target.closest('.cart-item');
            if (!cartItem) return;

            const productId = parseInt(cartItem.dataset.productId);
            const action = e.target.dataset.action || 
                          e.target.closest('[data-action]')?.dataset.action;

            if (!action) return;

            switch (action) {
                case 'increase':
                    const currentQuantity = parseInt(cartItem.querySelector('.quantity-input').value);
                    this.updateQuantity(productId, currentQuantity + 1);
                    break;
                
                case 'decrease':
                    const currentQty = parseInt(cartItem.querySelector('.quantity-input').value);
                    this.updateQuantity(productId, currentQty - 1);
                    break;
                
                case 'remove':
                    if (confirm('هل تريد حذف هذا المنتج من السلة؟')) {
                        this.removeFromCart(productId);
                    }
                    break;
            }
        });

        // تحديث الكمية عند تغيير الإدخال
        cartItemsContainer.addEventListener('change', (e) => {
            if (e.target.classList.contains('quantity-input')) {
                const cartItem = e.target.closest('.cart-item');
                const productId = parseInt(cartItem.dataset.productId);
                const newQuantity = parseInt(e.target.value);
                
                if (newQuantity > 0 && newQuantity <= 10) {
                    this.updateQuantity(productId, newQuantity);
                } else {
                    e.target.value = Math.max(1, Math.min(10, newQuantity));
                }
            }
        });
    }

    updateCartTotal() {
        const cartTotalElement = document.getElementById('cartTotal');
        if (cartTotalElement) {
            const total = this.getCartTotal();
            cartTotalElement.textContent = `${total} ريال`;
        }

        // تحديث معلومات إضافية في التذييل
        const cartFooter = document.querySelector('.cart-footer');
        if (cartFooter && this.cart.length > 0) {
            const existingSummary = cartFooter.querySelector('.cart-summary');
            if (existingSummary) {
                existingSummary.remove();
            }

            const itemCount = this.getCartItemCount();
            const total = this.getCartTotal();
            
            const summaryHTML = `
                <div class="cart-summary">
                    <div class="summary-row">
                        <span>عدد المنتجات:</span>
                        <span>${itemCount}</span>
                    </div>
                    <div class="summary-row">
                        <span>المجموع الفرعي:</span>
                        <span>${total} ريال</span>
                    </div>
                    <div class="summary-row">
                        <span>الشحن:</span>
                        <span>${total > 200 ? 'مجاني' : '20 ريال'}</span>
                    </div>
                    <div class="summary-total">
                        <span>المجموع الإجمالي:</span>
                        <span><strong>${total + (total > 200 ? 0 : 20)} ريال</strong></span>
                    </div>
                </div>
            `;
            
            cartFooter.insertAdjacentHTML('afterbegin', summaryHTML);
        }
    }

    openCart() {
        const cartModal = document.getElementById('cartModal');
        if (cartModal) {
            cartModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // تتبع فتح السلة للتحليلات
            this.trackEvent('cart_opened', {
                items_count: this.getCartItemCount(),
                total_value: this.getCartTotal()
            });
        }
    }

    closeCart() {
        const cartModal = document.getElementById('cartModal');
        if (cartModal) {
            cartModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    animateCartIcon() {
        const cartBtn = document.getElementById('cartBtn');
        if (cartBtn) {
            cartBtn.classList.add('cart-bounce');
            setTimeout(() => {
                cartBtn.classList.remove('cart-bounce');
            }, 600);
        }
    }

    checkout() {
        if (this.cart.length === 0) {
            this.showError('السلة فارغة');
            return;
        }

        // محاكاة عملية الدفع
        this.showLoading('جاري معالجة الطلب...');
        
        setTimeout(() => {
            const orderNumber = this.generateOrderNumber();
            
            // حفظ الطلب
            this.saveOrder(orderNumber);
            
            // تفريغ السلة
            this.clearCart();
            
            // إغلاق نافذة السلة
            this.closeCart();
            
            // إظهار رسالة نجاح
            this.showOrderSuccess(orderNumber);
            
            // تتبع عملية الشراء للتحليلات
            this.trackEvent('purchase', {
                order_number: orderNumber,
                total_value: this.getCartTotal(),
                items_count: this.getCartItemCount()
            });
            
            this.hideLoading();
        }, 2000);
    }

    generateOrderNumber() {
        return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    saveOrder(orderNumber) {
        const order = {
            orderNumber,
            items: [...this.cart],
            total: this.getCartTotal(),
            date: new Date().toISOString(),
            status: 'pending'
        };

        try {
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            orders.push(order);
            localStorage.setItem('orders', JSON.stringify(orders));
        } catch (error) {
            console.error('خطأ في حفظ الطلب:', error);
        }
    }

    showSuccess(message) {
        this.showToast(message, 'success');
    }

    showError(message) {
        this.showToast(message, 'error');
    }

    showToast(message, type = 'info') {
        // استخدام نظام التوست من الملف الرئيسي
        if (window.showToast) {
            window.showToast(message, type);
        } else {
            // بديل بسيط
            alert(message);
        }
    }

    showLoading(message) {
        const loadingHTML = `
            <div class="loading-overlay" id="loadingOverlay">
                <div class="loading-content">
                    <div class="spinner"></div>
                    <p>${message}</p>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', loadingHTML);
    }

    hideLoading() {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.remove();
        }
    }

    showOrderSuccess(orderNumber) {
        const successHTML = `
            <div class="order-success-modal active" id="orderSuccessModal">
                <div class="success-content">
                    <div class="success-icon">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h3>تم تأكيد طلبك بنجاح!</h3>
                    <p>رقم الطلب: <strong>${orderNumber}</strong></p>
                    <p>سيتم التواصل معك قريباً لتأكيد التفاصيل</p>
                    <div class="success-actions">
                        <button class="btn btn-primary" onclick="this.closest('.order-success-modal').remove()">
                            حسناً
                        </button>
                        <a href="products.html" class="btn btn-secondary">
                            متابعة التسوق
                        </a>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', successHTML);
        
        // إزالة النافذة تلقائياً بعد 10 ثواني
        setTimeout(() => {
            const modal = document.getElementById('orderSuccessModal');
            if (modal) {
                modal.remove();
            }
        }, 10000);
    }

    trackEvent(eventName, data) {
        // محاكاة تتبع الأحداث للتحليلات
        console.log('Track Event:', eventName, data);
        
        // يمكن هنا إضافة كود Google Analytics أو أي أداة تحليلات أخرى
        // gtag('event', eventName, data);
    }

    // وظائف مساعدة للحصول على إحصائيات السلة
    getCartStats() {
        return {
            itemCount: this.getCartItemCount(),
            totalValue: this.getCartTotal(),
            averageItemPrice: this.cart.length > 0 ? this.getCartTotal() / this.getCartItemCount() : 0,
            categories: [...new Set(this.cart.map(item => item.category))]
        };
    }

    // تصدير بيانات السلة
    exportCart() {
        const cartData = {
            items: this.cart,
            total: this.getCartTotal(),
            exported_at: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(cartData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `cart_${Date.now()}.json`;
        link.click();
    }

    // استيراد بيانات السلة
    importCart(jsonData) {
        try {
            const cartData = JSON.parse(jsonData);
            if (cartData.items && Array.isArray(cartData.items)) {
                this.cart = cartData.items;
                this.saveCart();
                this.updateUI();
                this.showSuccess('تم استيراد السلة بنجاح');
                return true;
            }
        } catch (error) {
            this.showError('خطأ في استيراد بيانات السلة');
            return false;
        }
    }
}

// تهيئة مدير عربة التسوق
let cartManager;

document.addEventListener('DOMContentLoaded', () => {
    cartManager = new CartManager();
    
    // إتاحة المدير للاستخدام العام
    window.cartManager = cartManager;
    window.addToCart = (productId, quantity, options) => cartManager.addToCart(productId, quantity, options);
    window.removeFromCart = (productId, options) => cartManager.removeFromCart(productId, options);
    window.updateCartQuantity = (productId, quantity, options) => cartManager.updateQuantity(productId, quantity, options);
});

// أنماط CSS للعناصر الجديدة
const cartStyles = `
    .cart-bounce {
        animation: cartBounce 0.6s ease;
    }
    
    @keyframes cartBounce {
        0%, 20%, 50%, 80%, 100% {
            transform: scale(1);
        }
        40% {
            transform: scale(1.1);
        }
        60% {
            transform: scale(1.05);
        }
    }
    
    .cart-item {
        display: flex;
        gap: 1rem;
        padding: 1rem;
        border-bottom: 1px solid var(--border-color);
        animation: slideInRight 0.3s ease;
    }
    
    .cart-item:last-child {
        border-bottom: none;
    }
    
    .cart-item-image {
        flex-shrink: 0;
        width: 60px;
        height: 60px;
        background: var(--bg-tertiary);
        border-radius: var(--border-radius);
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .cart-item-info {
        flex: 1;
        min-width: 0;
    }
    
    .cart-item-title {
        font-size: 0.95rem;
        margin-bottom: 0.25rem;
        color: var(--text-primary);
    }
    
    .cart-item-options {
        font-size: 0.8rem;
        color: var(--text-muted);
        margin-bottom: 0.5rem;
    }
    
    .cart-item-price {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
    }
    
    .cart-item-price .price {
        font-weight: 600;
        color: var(--primary-color);
    }
    
    .cart-item-price .original-price {
        font-size: 0.8rem;
        text-decoration: line-through;
        color: var(--text-muted);
    }
    
    .cart-item-controls {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
    }
    
    .quantity-controls {
        display: flex;
        align-items: center;
        border: 1px solid var(--border-color);
        border-radius: 4px;
        overflow: hidden;
    }
    
    .quantity-btn {
        background: var(--bg-tertiary);
        border: none;
        color: var(--text-primary);
        width: 30px;
        height: 30px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background-color 0.2s;
    }
    
    .quantity-btn:hover {
        background: var(--primary-color);
        color: white;
    }
    
    .quantity-input {
        width: 50px;
        height: 30px;
        border: none;
        background: var(--bg-primary);
        color: var(--text-primary);
        text-align: center;
        font-size: 0.9rem;
    }
    
    .remove-item {
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 0.25rem;
        border-radius: 4px;
        transition: all 0.2s;
    }
    
    .remove-item:hover {
        color: #dc3545;
        background: rgba(220, 53, 69, 0.1);
    }
    
    .cart-item-total {
        font-size: 0.9rem;
        color: var(--text-secondary);
        margin-top: 0.5rem;
    }
    
    .cart-summary {
        background: var(--bg-tertiary);
        padding: 1rem;
        border-radius: var(--border-radius);
        margin-bottom: 1rem;
    }
    
    .summary-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.5rem;
        font-size: 0.9rem;
    }
    
    .summary-total {
        display: flex;
        justify-content: space-between;
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 1px solid var(--border-color);
        font-size: 1rem;
    }
    
    .empty-cart {
        text-align: center;
        padding: 3rem 1rem;
        color: var(--text-muted);
    }
    
    .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
    }
    
    .loading-content {
        text-align: center;
        color: white;
    }
    
    .spinner {
        width: 40px;
        height: 40px;
        border: 4px solid rgba(255, 255, 255, 0.3);
        border-top: 4px solid white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 0 auto 1rem;
    }
    
    .order-success-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
    }
    
    .order-success-modal .success-content {
        background: var(--bg-secondary);
        padding: 3rem;
        border-radius: var(--border-radius);
        text-align: center;
        max-width: 500px;
        width: 90%;
        border: 1px solid var(--border-color);
    }
    
    .success-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        margin-top: 2rem;
    }
    
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(20px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
`;

// إضافة الأنماط
const cartStyleSheet = document.createElement('style');
cartStyleSheet.textContent = cartStyles;
document.head.appendChild(cartStyleSheet);
