/* ============================================
   SDG 14 – Life Below Water
   Interactive Script
   ============================================ */

(function () {
    'use strict';

    // ========== PARTICLES ==========
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: -1000, y: -1000 };

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2.5 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.speedY = -(Math.random() * 0.4 + 0.1);
            this.opacity = Math.random() * 0.5 + 0.1;
            this.pulse = Math.random() * Math.PI * 2;
            this.pulseSpeed = Math.random() * 0.02 + 0.005;
            const colors = [[0, 180, 216], [72, 202, 228], [144, 224, 239], [0, 119, 182]];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.pulse += this.pulseSpeed;
            const dist = Math.hypot(this.x - mouse.x, this.y - mouse.y);
            if (dist < 150) {
                const angle = Math.atan2(this.y - mouse.y, this.x - mouse.x);
                this.x += Math.cos(angle) * 0.5;
                this.y += Math.sin(angle) * 0.5;
            }
            if (this.y < -10 || this.x < -10 || this.x > canvas.width + 10) {
                this.reset();
                this.y = canvas.height + 10;
            }
        }
        draw() {
            const o = this.opacity * (0.5 + 0.5 * Math.sin(this.pulse));
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color[0]},${this.color[1]},${this.color[2]},${o})`;
            ctx.fill();
        }
    }

    const count = Math.min(Math.floor(window.innerWidth * 0.08), 100);
    particles = Array.from({ length: count }, () => new Particle());

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ========== BUBBLE TRAIL ==========
    const bubbleCanvas = document.getElementById('bubble-canvas');
    const bubbleCtx = bubbleCanvas.getContext('2d');
    let bubbles = [];

    function resizeBubbleCanvas() {
        bubbleCanvas.width = window.innerWidth;
        bubbleCanvas.height = window.innerHeight;
    }
    resizeBubbleCanvas();
    window.addEventListener('resize', resizeBubbleCanvas);

    class Bubble {
        constructor(x, y) {
            this.x = x + (Math.random() - 0.5) * 20;
            this.y = y + (Math.random() - 0.5) * 10;
            this.size = Math.random() * 8 + 3;
            this.speedY = -(Math.random() * 1.5 + 0.5);
            this.speedX = (Math.random() - 0.5) * 0.6;
            this.life = 1;
            this.decay = Math.random() * 0.015 + 0.008;
            this.wobble = Math.random() * Math.PI * 2;
            this.wobbleSpeed = Math.random() * 0.08 + 0.03;
        }
        update() {
            this.wobble += this.wobbleSpeed;
            this.x += this.speedX + Math.sin(this.wobble) * 0.5;
            this.y += this.speedY;
            this.life -= this.decay;
            this.size *= 0.998;
        }
        draw(c) {
            if (this.life <= 0) return;
            c.beginPath();
            c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            // Outer glow
            c.strokeStyle = `rgba(144, 224, 239, ${this.life * 0.5})`;
            c.lineWidth = 1;
            c.stroke();
            // Inner fill
            c.fillStyle = `rgba(0, 180, 216, ${this.life * 0.12})`;
            c.fill();
            // Highlight
            c.beginPath();
            c.arc(this.x - this.size * 0.25, this.y - this.size * 0.25, this.size * 0.25, 0, Math.PI * 2);
            c.fillStyle = `rgba(202, 240, 248, ${this.life * 0.6})`;
            c.fill();
        }
    }

    let lastBubbleTime = 0;
    document.addEventListener('mousemove', (e) => {
        const now = Date.now();
        if (now - lastBubbleTime > 40) {
            const numBubbles = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < numBubbles; i++) {
                bubbles.push(new Bubble(e.clientX, e.clientY));
            }
            lastBubbleTime = now;
        }
    });

    function animateBubbles() {
        bubbleCtx.clearRect(0, 0, bubbleCanvas.width, bubbleCanvas.height);
        bubbles = bubbles.filter(b => b.life > 0);
        bubbles.forEach(b => { b.update(); b.draw(bubbleCtx); });
        requestAnimationFrame(animateBubbles);
    }
    animateBubbles();

    // ========== MARINE LIFE (DEPTH-BASED FISH SILHOUETTES) ==========
    const marineCanvas = document.getElementById('marine-life-canvas');
    const marineCtx = marineCanvas.getContext('2d');
    let marineCreatures = [];

    function resizeMarineCanvas() {
        marineCanvas.width = window.innerWidth;
        marineCanvas.height = window.innerHeight;
    }
    resizeMarineCanvas();
    window.addEventListener('resize', resizeMarineCanvas);

    // SVG path data for different marine creatures (drawn as simple shapes)
    const creatureTypes = [
        {
            name: 'small-fish',
            depthMin: 0, depthMax: 0.25,
            sizeRange: [18, 30],
            draw: function (c, s, dir) {
                // Simple tropical fish
                c.beginPath();
                c.moveTo(s * dir, 0);
                c.quadraticCurveTo(s * 0.4 * dir, -s * 0.35, -s * 0.3 * dir, -s * 0.15);
                c.lineTo(-s * 0.8 * dir, -s * 0.35);
                c.lineTo(-s * 0.6 * dir, 0);
                c.lineTo(-s * 0.8 * dir, s * 0.35);
                c.lineTo(-s * 0.3 * dir, s * 0.15);
                c.quadraticCurveTo(s * 0.4 * dir, s * 0.35, s * dir, 0);
                c.closePath();
                c.fill();
                // eye
                c.beginPath();
                c.arc(s * 0.5 * dir, -s * 0.05, s * 0.06, 0, Math.PI * 2);
                c.fillStyle = 'rgba(202,240,248,0.8)';
                c.fill();
            }
        },
        {
            name: 'jellyfish',
            depthMin: 0.15, depthMax: 0.5,
            sizeRange: [20, 40],
            draw: function (c, s) {
                // Bell
                c.beginPath();
                c.arc(0, 0, s * 0.5, Math.PI, 0);
                c.quadraticCurveTo(s * 0.5, s * 0.2, 0, s * 0.15);
                c.quadraticCurveTo(-s * 0.5, s * 0.2, -s * 0.5, 0);
                c.fill();
                // Tentacles
                c.lineWidth = 1;
                c.strokeStyle = c.fillStyle;
                for (let i = -2; i <= 2; i++) {
                    c.beginPath();
                    c.moveTo(i * s * 0.12, s * 0.15);
                    const wobble = Math.sin(Date.now() * 0.002 + i) * s * 0.1;
                    c.quadraticCurveTo(i * s * 0.12 + wobble, s * 0.5, i * s * 0.15 + wobble, s * 0.8);
                    c.stroke();
                }
            }
        },
        {
            name: 'sea-turtle',
            depthMin: 0.1, depthMax: 0.4,
            sizeRange: [30, 50],
            draw: function (c, s, dir) {
                // Shell
                c.beginPath();
                c.ellipse(0, 0, s * 0.5, s * 0.35, 0, 0, Math.PI * 2);
                c.fill();
                // Head
                c.beginPath();
                c.ellipse(s * 0.55 * dir, 0, s * 0.15, s * 0.1, 0, 0, Math.PI * 2);
                c.fill();
                // Flippers
                c.beginPath();
                c.ellipse(s * 0.2 * dir, -s * 0.35, s * 0.3, s * 0.08, dir > 0 ? -0.4 : 0.4, 0, Math.PI * 2);
                c.fill();
                c.beginPath();
                c.ellipse(s * 0.2 * dir, s * 0.35, s * 0.3, s * 0.08, dir > 0 ? 0.4 : -0.4, 0, Math.PI * 2);
                c.fill();
            }
        },
        {
            name: 'whale',
            depthMin: 0.35, depthMax: 0.7,
            sizeRange: [60, 100],
            draw: function (c, s, dir) {
                // Body
                c.beginPath();
                c.moveTo(s * dir, 0);
                c.quadraticCurveTo(s * 0.5 * dir, -s * 0.25, -s * 0.3 * dir, -s * 0.12);
                c.lineTo(-s * 0.7 * dir, -s * 0.3);
                c.quadraticCurveTo(-s * 0.5 * dir, -s * 0.05, -s * 0.5 * dir, 0);
                c.lineTo(-s * 0.7 * dir, s * 0.25);
                c.quadraticCurveTo(-s * 0.3 * dir, s * 0.12, s * dir, 0);
                c.closePath();
                c.fill();
                // Eye
                c.beginPath();
                c.arc(s * 0.4 * dir, -s * 0.05, s * 0.03, 0, Math.PI * 2);
                c.fillStyle = 'rgba(202,240,248,0.6)';
                c.fill();
            }
        },
        {
            name: 'manta-ray',
            depthMin: 0.4, depthMax: 0.75,
            sizeRange: [50, 90],
            draw: function (c, s, dir) {
                // Wings
                c.beginPath();
                c.moveTo(s * 0.6 * dir, 0);
                c.quadraticCurveTo(0, -s * 0.5, -s * 0.4 * dir, -s * 0.05);
                c.quadraticCurveTo(-s * 0.5 * dir, 0, -s * 0.4 * dir, s * 0.05);
                c.quadraticCurveTo(0, s * 0.5, s * 0.6 * dir, 0);
                c.closePath();
                c.fill();
                // Tail
                c.beginPath();
                c.moveTo(-s * 0.4 * dir, 0);
                c.lineTo(-s * 0.9 * dir, s * 0.05);
                c.lineWidth = 1.5;
                c.stroke();
            }
        },
        {
            name: 'anglerfish',
            depthMin: 0.7, depthMax: 1.0,
            sizeRange: [22, 38],
            draw: function (c, s, dir) {
                // Body (round deep-sea fish)
                c.beginPath();
                c.ellipse(0, 0, s * 0.45, s * 0.35, 0, 0, Math.PI * 2);
                c.fill();
                // Mouth
                c.beginPath();
                c.moveTo(s * 0.4 * dir, s * 0.1);
                c.lineTo(s * 0.55 * dir, 0);
                c.lineTo(s * 0.4 * dir, -s * 0.1);
                c.strokeStyle = c.fillStyle;
                c.lineWidth = 1.5;
                c.stroke();
                // Lure
                c.beginPath();
                c.moveTo(0, -s * 0.35);
                c.quadraticCurveTo(s * 0.1 * dir, -s * 0.6, s * 0.2 * dir, -s * 0.55);
                c.stroke();
                // Lure glow
                c.beginPath();
                c.arc(s * 0.2 * dir, -s * 0.55, s * 0.06, 0, Math.PI * 2);
                c.fillStyle = `rgba(0, 255, 200, 0.8)`;
                c.fill();
            }
        },
        {
            name: 'seahorse',
            depthMin: 0.2, depthMax: 0.5,
            sizeRange: [18, 28],
            draw: function (c, s, dir) {
                // Head
                c.beginPath();
                c.arc(0, -s * 0.3, s * 0.15, 0, Math.PI * 2);
                c.fill();
                // Snout
                c.beginPath();
                c.moveTo(s * 0.15 * dir, -s * 0.32);
                c.lineTo(s * 0.3 * dir, -s * 0.35);
                c.lineWidth = 2;
                c.strokeStyle = c.fillStyle;
                c.stroke();
                // Body curve
                c.beginPath();
                c.moveTo(0, -s * 0.15);
                c.quadraticCurveTo(s * 0.15 * dir, s * 0.1, 0, s * 0.3);
                c.quadraticCurveTo(-s * 0.1 * dir, s * 0.5, s * 0.05 * dir, s * 0.55);
                c.lineWidth = s * 0.12;
                c.lineCap = 'round';
                c.stroke();
            }
        },
        {
            name: 'shark',
            depthMin: 0.3, depthMax: 0.65,
            sizeRange: [45, 80],
            draw: function (c, s, dir) {
                // Body
                c.beginPath();
                c.moveTo(s * 0.7 * dir, 0);
                c.quadraticCurveTo(s * 0.3 * dir, -s * 0.2, -s * 0.3 * dir, -s * 0.05);
                c.lineTo(-s * 0.7 * dir, 0);
                c.lineTo(-s * 0.3 * dir, s * 0.05);
                c.quadraticCurveTo(s * 0.3 * dir, s * 0.15, s * 0.7 * dir, 0);
                c.closePath();
                c.fill();
                // Dorsal fin
                c.beginPath();
                c.moveTo(s * 0.1 * dir, -s * 0.05);
                c.lineTo(0, -s * 0.3);
                c.lineTo(-s * 0.15 * dir, -s * 0.05);
                c.closePath();
                c.fill();
                // Tail fin
                c.beginPath();
                c.moveTo(-s * 0.6 * dir, 0);
                c.lineTo(-s * 0.8 * dir, -s * 0.2);
                c.lineTo(-s * 0.7 * dir, 0);
                c.lineTo(-s * 0.8 * dir, s * 0.15);
                c.closePath();
                c.fill();
            }
        }
    ];

    class MarineCreature {
        constructor() {
            const scrollDepth = this.getScrollDepth();
            const eligible = creatureTypes.filter(t => scrollDepth >= t.depthMin && scrollDepth <= t.depthMax);
            this.type = eligible.length > 0
                ? eligible[Math.floor(Math.random() * eligible.length)]
                : creatureTypes[Math.floor(Math.random() * creatureTypes.length)];

            this.direction = Math.random() > 0.5 ? 1 : -1;
            this.size = this.type.sizeRange[0] + Math.random() * (this.type.sizeRange[1] - this.type.sizeRange[0]);
            this.speed = (Math.random() * 0.6 + 0.2) * this.direction;
            this.x = this.direction > 0 ? -this.size * 2 : marineCanvas.width + this.size * 2;
            this.y = Math.random() * marineCanvas.height;
            this.wobble = Math.random() * Math.PI * 2;
            this.wobbleAmp = Math.random() * 15 + 5;
            this.wobbleSpeed = Math.random() * 0.02 + 0.01;
            const depth = this.getScrollDepth();
            this.opacity = 0.08 + depth * 0.12;
            const hue = 190 + Math.random() * 30;
            const sat = 60 + Math.random() * 30;
            const light = 50 + (1 - depth) * 30;
            this.color = `hsla(${hue}, ${sat}%, ${light}%, ${this.opacity})`;
        }
        getScrollDepth() {
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            return maxScroll > 0 ? window.scrollY / maxScroll : 0;
        }
        update() {
            this.x += this.speed;
            this.wobble += this.wobbleSpeed;
            this.baseY = this.baseY || this.y;
            this.y = this.baseY + Math.sin(this.wobble) * this.wobbleAmp;
        }
        draw(c) {
            c.save();
            c.translate(this.x, this.y);
            c.fillStyle = this.color;
            c.strokeStyle = this.color;
            this.type.draw(c, this.size, this.direction);
            c.restore();
        }
        isOffScreen() {
            if (this.direction > 0) return this.x > marineCanvas.width + this.size * 3;
            return this.x < -this.size * 3;
        }
    }

    let spawnTimer = 0;
    const maxCreatures = 12;

    function getSpawnInterval() {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const depth = maxScroll > 0 ? window.scrollY / maxScroll : 0;
        // Spawn more frequently as user scrolls deeper
        return Math.max(800, 3000 - depth * 2000);
    }

    function animateMarine() {
        marineCtx.clearRect(0, 0, marineCanvas.width, marineCanvas.height);

        const now = Date.now();
        if (now - spawnTimer > getSpawnInterval() && marineCreatures.length < maxCreatures) {
            marineCreatures.push(new MarineCreature());
            spawnTimer = now;
        }

        marineCreatures = marineCreatures.filter(c => !c.isOffScreen());
        marineCreatures.forEach(c => { c.update(); c.draw(marineCtx); });

        requestAnimationFrame(animateMarine);
    }
    animateMarine();

    // ========== CURSOR GLOW ==========
    const glow = document.getElementById('cursor-glow');
    document.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
    });

    // ========== NAVBAR SCROLL ==========
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }, { passive: true });

    // ========== SCROLL REVEAL ==========
    const animElements = document.querySelectorAll('[data-animate]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => { entry.target.classList.add('visible'); }, i * 80);
                observer.unobserve(entry.target);
            }
        });
    }, { root: null, rootMargin: '0px 0px -80px 0px', threshold: 0.15 });
    animElements.forEach(el => observer.observe(el));

    // ========== ANIMATED COUNTERS ==========
    const counters = document.querySelectorAll('.counter');
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    counters.forEach(c => counterObserver.observe(c));

    function animateCounter(el) {
        const target = parseInt(el.dataset.target, 10);
        const duration = 2000;
        const start = performance.now();
        function tick(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            el.textContent = Math.floor(eased * target);
            if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    // ========== STAT BAR FILLS ==========
    const statCards = document.querySelectorAll('.stat-card');
    const barObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                const fill = entry.target.querySelector('.stat-bar-fill');
                if (fill) {
                    const w = fill.dataset.width || 50;
                    fill.style.setProperty('--bar-width', w + '%');
                    fill.style.width = w + '%';
                }
                barObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });
    statCards.forEach(c => barObserver.observe(c));

    // ========== INTERACTIVE CHECKLIST ==========
    const checkItems = document.querySelectorAll('.checklist-item');
    const progressCircle = document.getElementById('progress-circle');
    const progressPct = document.getElementById('progress-pct');
    const progressMsg = document.getElementById('progress-msg');
    const totalItems = checkItems.length;
    const circumference = 2 * Math.PI * 60;

    const messages = [
        'Check items above to make your pledge for the ocean.',
        'Great start! Every action counts.',
        'You\'re making a difference! Keep going.',
        'Almost there — you\'re an ocean champion!',
        '🎉 You\'re committed to saving our oceans! Share this pledge!'
    ];

    function updateProgress() {
        let checked = 0;
        checkItems.forEach(item => {
            const input = item.querySelector('.check-input');
            if (input.checked) { checked++; item.classList.add('checked'); }
            else { item.classList.remove('checked'); }
        });
        const pct = Math.round((checked / totalItems) * 100);
        const offset = circumference - (circumference * pct / 100);
        progressCircle.style.strokeDashoffset = offset;
        progressPct.textContent = pct;
        progressMsg.textContent = messages[checked];
        progressMsg.style.color = pct === 100 ? 'var(--blue-3)' : '';
    }

    checkItems.forEach(item => {
        item.querySelector('.check-input').addEventListener('change', updateProgress);
    });

    // ========== PARALLAX HERO ==========
    const heroContent = document.querySelector('.hero-content');
    window.addEventListener('scroll', () => {
        const scroll = window.scrollY;
        if (scroll < window.innerHeight) {
            heroContent.style.transform = `translateY(${scroll * 0.3}px)`;
            heroContent.style.opacity = 1 - scroll / (window.innerHeight * 0.8);
        }
    }, { passive: true });

    // ========== SMOOTH NAV SCROLL ==========
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    // ========== ANIMATED CLOSING TEXT ==========
    const closingStatement = document.querySelector('.closing-statement');
    if (closingStatement) {
        const spans = closingStatement.querySelectorAll('span');
        const closingObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    spans.forEach((span, i) => {
                        span.style.opacity = '0';
                        span.style.transform = 'translateY(30px)';
                        span.style.transition = `opacity 0.8s ${i * 0.2}s var(--ease-out-expo), transform 0.8s ${i * 0.2}s var(--ease-out-expo)`;
                        setTimeout(() => {
                            span.style.opacity = '1';
                            span.style.transform = 'translateY(0)';
                        }, 50);
                    });
                    closingObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        closingObserver.observe(closingStatement);
    }

})();
