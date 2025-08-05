// ========== مدير الأنيميشن المتقدم ==========
class AnimationManager {
    constructor() {
        this.observers = [];
        this.animations = new Map();
        this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.init();
    }

    init() {
        this.setupIntersectionObserver();
        this.setupScrollAnimations();
        this.setupMouseAnimations();
        this.setupPageTransitions();
        this.initParallaxEffects();
    }

    setupIntersectionObserver() {
        const observerOptions = {
            threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                this.handleIntersection(entry);
            });
        }, observerOptions);

        // مراقبة العناصر المختلفة
        document.querySelectorAll(`
            .animate-on-scroll,
            .fade-in-up,
            .fade-in-down,
            .fade-in-left,
            .fade-in-right,
            .scale-in,
            .rotate-in,
            .slide-in-left,
            .slide-in-right,
            .bounce-in,
            .flip-in
        `).forEach(el => {
            observer.observe(el);
        });

        this.observers.push(observer);
    }

    handleIntersection(entry) {
        if (this.isReducedMotion) return;

        const element = entry.target;
        const animationType = this.getAnimationType(element);

        if (entry.isIntersecting && entry.intersectionRatio > 0.1) {
            this.triggerAnimation(element, animationType);
        }
    }

    getAnimationType(element) {
        const classes = element.classList;
        
        if (classes.contains('fade-in-up')) return 'fadeInUp';
        if (classes.contains('fade-in-down')) return 'fadeInDown';
        if (classes.contains('fade-in-left')) return 'fadeInLeft';
        if (classes.contains('fade-in-right')) return 'fadeInRight';
        if (classes.contains('scale-in')) return 'scaleIn';
        if (classes.contains('rotate-in')) return 'rotateIn';
        if (classes.contains('slide-in-left')) return 'slideInLeft';
        if (classes.contains('slide-in-right')) return 'slideInRight';
        if (classes.contains('bounce-in')) return 'bounceIn';
        if (classes.contains('flip-in')) return 'flipIn';
        
        return 'fadeInUp'; // الافتراضي
    }

    triggerAnimation(element, type) {
        if (element.classList.contains('animated')) return;

        element.classList.add('animated', `animate-${type}`);
        
        // إزالة الفئة بعد انتهاء الأنيميشن
        const animationDuration = this.getAnimationDuration(element);
        setTimeout(() => {
            element.classList.remove(`animate-${type}`);
        }, animationDuration);
    }

    getAnimationDuration(element) {
        const computedStyle = window.getComputedStyle(element);
        const duration = computedStyle.animationDuration;
        return parseFloat(duration) * 1000;
    }

    setupScrollAnimations() {
        let ticking = false;

        const updateScrollAnimations = () => {
            const scrollY = window.scrollY;
            document.documentElement.style.setProperty('--scroll-y', `${scrollY}px`);
            
            // أنيميشن المرور (Parallax)
            this.updateParallaxElements(scrollY);
            
            // تأثيرات التمرير المخصصة
            this.updateCustomScrollEffects(scrollY);
            
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking && !this.isReducedMotion) {
                requestAnimationFrame(updateScrollAnimations);
                ticking = true;
            }
        });
    }

    updateParallaxElements(scrollY) {
        const parallaxElements = document.querySelectorAll('.parallax');
        
        parallaxElements.forEach(element => {
            const speed = element.dataset.speed || 0.5;
            const yPos = -(scrollY * speed);
            element.style.transform = `translate3d(0, ${yPos}px, 0)`;
        });
    }

    updateCustomScrollEffects(scrollY) {
        // تأثير تغيير حجم العناصر عند التمرير
        const scaleElements = document.querySelectorAll('.scroll-scale');
        scaleElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const scale = Math.max(0.8, 1 - (Math.abs(rect.top) / window.innerHeight) * 0.3);
            element.style.transform = `scale(${scale})`;
        });

        // تأثير تغيير الشفافية عند التمرير
        const fadeElements = document.querySelectorAll('.scroll-fade');
        fadeElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const opacity = Math.max(0, 1 - (Math.abs(rect.top) / window.innerHeight));
            element.style.opacity = opacity;
        });
    }

    setupMouseAnimations() {
        // تأثير تتبع الماوس
        this.initMouseFollower();
        
        // تأثير المغناطيس
        this.initMagneticElements();
        
        // تأثير الإمالة
        this.initTiltElements();
    }

    initMouseFollower() {
        const cursor = document.createElement('div');
        cursor.className = 'custom-cursor';
        cursor.innerHTML = '<div class="cursor-inner"></div>';
        document.body.appendChild(cursor);

        let mouseX = 0, mouseY = 0;
        let cursorX = 0, cursorY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        const animateCursor = () => {
            cursorX += (mouseX - cursorX) * 0.1;
            cursorY += (mouseY - cursorY) * 0.1;
            
            cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
            requestAnimationFrame(animateCursor);
        };

        animateCursor();

        // تأثيرات خاصة عند التمرير على العناصر
        document.querySelectorAll('a, button, .interactive').forEach(element => {
            element.addEventListener('mouseenter', () => {
                cursor.classList.add('cursor-hover');
            });
            
            element.addEventListener('mouseleave', () => {
                cursor.classList.remove('cursor-hover');
            });
        });
    }

    initMagneticElements() {
        const magneticElements = document.querySelectorAll('.magnetic');
        
        magneticElements.forEach(element => {
            element.addEventListener('mousemove', (e) => {
                const rect = element.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                const moveX = x * 0.3;
                const moveY = y * 0.3;
                
                element.style.transform = `translate(${moveX}px, ${moveY}px)`;
            });
            
            element.addEventListener('mouseleave', () => {
                element.style.transform = 'translate(0px, 0px)';
            });
        });
    }

    initTiltElements() {
        const tiltElements = document.querySelectorAll('.tilt');
        
        tiltElements.forEach(element => {
            element.addEventListener('mousemove', (e) => {
                const rect = element.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                
                const deltaX = (e.clientX - centerX) / (rect.width / 2);
                const deltaY = (e.clientY - centerY) / (rect.height / 2);
                
                const rotateX = deltaY * 10;
                const rotateY = deltaX * -10;
                
                element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });
            
            element.addEventListener('mouseleave', () => {
                element.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
            });
        });
    }

    setupPageTransitions() {
        // تأثيرات انتقال الصفحات
        this.initPageTransitionEffects();
    }

    initPageTransitionEffects() {
        const links = document.querySelectorAll('a[href]:not([href^="#"]):not([href^="mailto"]):not([href^="tel"])');
        
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                if (link.hostname !== window.location.hostname) return;
                
                e.preventDefault();
                const href = link.href;
                
                // تأثير الخروج
                document.body.classList.add('page-transition-out');
                
                setTimeout(() => {
                    window.location.href = href;
                }, 500);
            });
        });
        
        // تأثير الدخول عند تحميل الصفحة
        window.addEventListener('load', () => {
            document.body.classList.add('page-transition-in');
        });
    }

    initParallaxEffects() {
        // تأثير المرور ثلاثي الأبعاد
        const parallax3D = document.querySelectorAll('.parallax-3d');
        
        parallax3D.forEach(element => {
            const layers = element.querySelectorAll('.parallax-layer');
            
            element.addEventListener('mousemove', (e) => {
                const rect = element.getBoundingClientRect();
                const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
                const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
                
                layers.forEach((layer, index) => {
                    const speed = (index + 1) * 0.1;
                    const moveX = x * speed * 50;
                    const moveY = y * speed * 50;
                    
                    layer.style.transform = `translate(${moveX}px, ${moveY}px)`;
                });
            });
            
            element.addEventListener('mouseleave', () => {
                layers.forEach(layer => {
                    layer.style.transform = 'translate(0px, 0px)';
                });
            });
        });
    }
}

// ========== مدير أنيميشن النصوص ==========
class TextAnimationManager {
    constructor() {
        this.init();
    }

    init() {
        this.initSplitTextAnimations();
        this.initCounterAnimations();
        this.initTypingAnimations();
        this.initTextRevealAnimations();
    }

    initSplitTextAnimations() {
        const splitTextElements = document.querySelectorAll('.split-text');
        
        splitTextElements.forEach(element => {
            const text = element.textContent;
            const chars = text.split('');
            
            element.innerHTML = chars.map((char, index) => 
                `<span class="char" style="animation-delay: ${index * 0.05}s">${char === ' ' ? '&nbsp;' : char}</span>`
            ).join('');
            
            // تشغيل الأنيميشن عند الرؤية
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate');
                        observer.unobserve(entry.target);
                    }
                });
            });
            
            observer.observe(element);
        });
    }

    initCounterAnimations() {
        const counters = document.querySelectorAll('.animate-counter');
        
        const animateCounter = (element) => {
            const target = parseFloat(element.dataset.target);
            const duration = parseInt(element.dataset.duration) || 2000;
            const increment = target / (duration / 16);
            let current = 0;
            
            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    element.textContent = Math.floor(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    element.textContent = target;
                }
            };
            
            updateCounter();
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        });
        
        counters.forEach(counter => observer.observe(counter));
    }

    initTypingAnimations() {
        const typingElements = document.querySelectorAll('.typing-animation');
        
        typingElements.forEach(element => {
            const text = element.dataset.text || element.textContent;
            const speed = parseInt(element.dataset.speed) || 100;
            
            element.textContent = '';
            
            const typeText = () => {
                let i = 0;
                const timer = setInterval(() => {
                    element.textContent += text.charAt(i);
                    i++;
                    if (i >= text.length) {
                        clearInterval(timer);
                    }
                }, speed);
            };
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setTimeout(typeText, 500);
                        observer.unobserve(entry.target);
                    }
                });
            });
            
            observer.observe(element);
        });
    }

    initTextRevealAnimations() {
        const revealElements = document.querySelectorAll('.text-reveal');
        
        revealElements.forEach(element => {
            const words = element.textContent.split(' ');
            
            element.innerHTML = words.map((word, index) => 
                `<span class="word" style="animation-delay: ${index * 0.1}s">${word}</span>`
            ).join(' ');
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate');
                        observer.unobserve(entry.target);
                    }
                });
            });
            
            observer.observe(element);
        });
    }
}

// ========== مدير التأثيرات الجسيمية ==========
class ParticleEffectsManager {
    constructor() {
        this.particles = [];
        this.init();
    }

    init() {
        this.initClickParticles();
        this.initHoverParticles();
        this.initBackgroundParticles();
    }

    initClickParticles() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('particle-click')) {
                this.createClickParticles(e.clientX, e.clientY);
            }
        });
    }

    createClickParticles(x, y) {
        const particleCount = 10;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'click-particle';
            
            const angle = (i / particleCount) * Math.PI * 2;
            const velocity = 100 + Math.random() * 50;
            const vx = Math.cos(angle) * velocity;
            const vy = Math.sin(angle) * velocity;
            
            particle.style.cssText = `
                position: fixed;
                left: ${x}px;
                top: ${y}px;
                width: 4px;
                height: 4px;
                background: var(--primary-color);
                border-radius: 50%;
                pointer-events: none;
                z-index: 9999;
            `;
            
            document.body.appendChild(particle);
            
            let life = 1;
            const animate = () => {
                life -= 0.02;
                if (life <= 0) {
                    particle.remove();
                    return;
                }
                
                const currentX = parseFloat(particle.style.left);
                const currentY = parseFloat(particle.style.top);
                
                particle.style.left = `${currentX + vx * 0.016}px`;
                particle.style.top = `${currentY + vy * 0.016}px`;
                particle.style.opacity = life;
                particle.style.transform = `scale(${life})`;
                
                requestAnimationFrame(animate);
            };
            
            animate();
        }
    }

    initHoverParticles() {
        const hoverElements = document.querySelectorAll('.particle-hover');
        
        hoverElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                this.createHoverParticles(element);
            });
        });
    }

    createHoverParticles(element) {
        const rect = element.getBoundingClientRect();
        const particleCount = 5;
        
        for (let i = 0; i < particleCount; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'hover-particle';
                
                const x = rect.left + Math.random() * rect.width;
                const y = rect.top + Math.random() * rect.height;
                
                particle.style.cssText = `
                    position: fixed;
                    left: ${x}px;
                    top: ${y}px;
                    width: 3px;
                    height: 3px;
                    background: var(--accent-color);
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 9999;
                    animation: particleFloat 2s ease-out forwards;
                `;
                
                document.body.appendChild(particle);
                
                setTimeout(() => particle.remove(), 2000);
            }, i * 100);
        }
    }

    initBackgroundParticles() {
        const particleContainer = document.createElement('div');
        particleContainer.className = 'background-particles';
        particleContainer.innerHTML = Array.from({length: 50}, () => 
            '<div class="bg-particle"></div>'
        ).join('');
        
        document.body.appendChild(particleContainer);
        
        // تحريك الجسيمات
        const particles = particleContainer.querySelectorAll('.bg-particle');
        particles.forEach(particle => {
            this.animateBackgroundParticle(particle);
        });
    }

    animateBackgroundParticle(particle) {
        const resetParticle = () => {
            particle.style.left = `${Math.random() * 100}vw`;
            particle.style.top = `${Math.random() * 100}vh`;
            particle.style.animationDuration = `${10 + Math.random() * 20}s`;
            particle.style.opacity = Math.random() * 0.5;
        };
        
        resetParticle();
        
        particle.addEventListener('animationend', resetParticle);
    }
}

// ========== تهيئة المدراء ==========
document.addEventListener('DOMContentLoaded', () => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        new AnimationManager();
        new TextAnimationManager();
        new ParticleEffectsManager();
    }
});

// إضافة الأنماط المطلوبة للتأثيرات
const animationStyles = `
    .custom-cursor {
        position: fixed;
        width: 20px;
        height: 20px;
        border: 2px solid var(--primary-color);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        transition: transform 0.1s ease;
    }
    
    .cursor-inner {
        width: 8px;
        height: 8px;
        background: var(--primary-color);
        border-radius: 50%;
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
    }
    
    .cursor-hover {
        transform: scale(1.5);
        background: rgba(255, 107, 53, 0.1);
    }
    
    .split-text .char {
        display: inline-block;
        opacity: 0;
        transform: translateY(20px);
        animation: charReveal 0.6s ease forwards;
    }
    
    @keyframes charReveal {
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .text-reveal .word {
        display: inline-block;
        opacity: 0;
        transform: translateY(100%);
        animation: wordReveal 0.8s ease forwards;
    }
    
    @keyframes wordReveal {
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes particleFloat {
        to {
            transform: translateY(-100px);
            opacity: 0;
        }
    }
    
    .background-particles {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
    }
    
    .bg-particle {
        position: absolute;
        width: 2px;
        height: 2px;
        background: var(--primary-color);
        border-radius: 50%;
        animation: floatUp linear infinite;
    }
    
    @keyframes floatUp {
        from {
            transform: translateY(100vh) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 1;
        }
        90% {
            opacity: 1;
        }
        to {
            transform: translateY(-100px) rotate(360deg);
            opacity: 0;
        }
    }
    
    .page-transition-out {
        animation: pageExitAnimation 0.5s ease forwards;
    }
    
    .page-transition-in {
        animation: pageEnterAnimation 0.5s ease forwards;
    }
    
    @keyframes pageExitAnimation {
        to {
            opacity: 0;
            transform: scale(0.9);
        }
    }
    
    @keyframes pageEnterAnimation {
        from {
            opacity: 0;
            transform: scale(1.1);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }
`;

// إضافة الأنماط للصفحة
const styleSheet = document.createElement('style');
styleSheet.textContent = animationStyles;
document.head.appendChild(styleSheet);
