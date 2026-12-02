const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================
   1. EFEITO SPOTLIGHT NOS BENTO CARDS
   ========================================== */
function initSpotlightCards() {
    const cards = document.querySelectorAll('.spotlight-card');
    cards.forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}

/* ==========================================
   2. NAVEGAÇÃO, MENU MOBILE & SCROLLSPY
   ========================================== */
function initNavigation() {
    const header = document.getElementById('header');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    const links = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('main section[id]');

    const updateHeaderState = () => {
        if (window.scrollY > 24) {
            header?.classList.add('scrolled');
        } else {
            header?.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', updateHeaderState, { passive: true });
    updateHeaderState();

    const closeMenu = () => {
        if (!navLinks || !hamburger) return;
        navLinks.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        const icon = hamburger.querySelector('i');
        if (icon) {
            icon.classList.remove('fa-xmark');
            icon.classList.add('fa-bars');
        }
    };

    hamburger?.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = navLinks.classList.toggle('active');
        hamburger.setAttribute('aria-expanded', String(isOpen));
        const icon = hamburger.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-bars', !isOpen);
            icon.classList.toggle('fa-xmark', isOpen);
        }
    });

    links.forEach((link) => link.addEventListener('click', closeMenu));

    document.addEventListener('click', (e) => {
        if (navLinks?.classList.contains('active') && !navLinks.contains(e.target) && !hamburger?.contains(e.target)) {
            closeMenu();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
    });

    // Destaque automático da seção visível
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.getAttribute('id');
                        links.forEach((link) => {
                            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                        });
                    }
                });
            },
            { rootMargin: '-35% 0px -55% 0px' }
        );

        sections.forEach((section) => observer.observe(section));
    }
}

/* ==========================================
   3. FILTRO INTERATIVO DE PROJETOS
   ========================================== */
function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectGrid = document.querySelector('.projects-bento');
    const projectCards = document.querySelectorAll('.project-card');

    if (!filterButtons.length || !projectGrid) return;

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;

            filterButtons.forEach((b) => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-selected', String(isActive));
            });

            projectGrid.classList.toggle('is-filtered', filter !== 'todos');

            const visibleCards = [];
            projectCards.forEach((card) => {
                const match = filter === 'todos' || card.dataset.category === filter;
                card.classList.toggle('is-hidden', !match);
                if (match) visibleCards.push(card);
            });

            if (!prefersReducedMotion && window.gsap && visibleCards.length) {
                window.gsap.fromTo(
                    visibleCards,
                    { opacity: 0, y: 14 },
                    { opacity: 1, y: 0, duration: 0.35, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' }
                );
            }

            if (window.ScrollTrigger) {
                window.ScrollTrigger.refresh();
            }
        });
    });
}

/* ==========================================
   4. ANIMAÇÕES GSAP (MODO SEGURO)
   ========================================== */
function initAnimations() {
    if (prefersReducedMotion || typeof window.gsap === 'undefined') return;

    const { gsap, ScrollTrigger } = window;
    if (ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
    }

    gsap.from('.reveal', {
        opacity: 0,
        y: 22,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform'
    });

    if (ScrollTrigger) {
        gsap.utils.toArray('.reveal-up').forEach((el) => {
            gsap.from(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 88%',
                    once: true
                },
                opacity: 0,
                y: 28,
                duration: 0.7,
                ease: 'power2.out',
                clearProps: 'transform'
            });
        });
    }
}

/* ==========================================
   5. BACKGROUND SUTIL DE PARTÍCULAS (CANVAS 2D)
   ========================================== */
function initAmbientCanvas() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];

    const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.min(Math.floor((width * height) / 28000), 48);
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.22,
            vy: (Math.random() - 0.5) * 0.22,
            r: Math.random() * 1.4 + 0.6,
            alpha: Math.random() * 0.45 + 0.15
        }));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const draw = () => {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(148, 163, 184, ${p.alpha})`;
            ctx.fill();

            for (let j = i + 1; j < particles.length; j++) {
                const q = particles[j];
                const dx = p.x - q.x;
                const dy = p.y - q.y;
                const dist = Math.hypot(dx, dy);

                if (dist < 130) {
                    const lineAlpha = (1 - dist / 130) * 0.08;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.strokeStyle = `rgba(56, 189, 248, ${lineAlpha})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
}

/* ==========================================
   6. INTEGRAÇÃO COM SUPABASE (FORMULÁRIO)
   ========================================== */
function initContactForm() {
    const formContato = document.getElementById('form-contato');
    const btnEnviar = document.getElementById('btn-enviar');
    const feedback = document.getElementById('form-feedback');

    if (!formContato || !btnEnviar) return;

    const supabaseUrl = 'https://ytyqxtmihnejpfljyyam.supabase.co';
    const supabaseKey = 'sb_publishable_h0ACKlGV7zZeEz2bo0FirA_GCr0SdZ9';
    let supabaseClientPromise = null;

    const getSupabase = () => {
        if (!supabaseClientPromise) {
            supabaseClientPromise = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(
                ({ createClient }) => createClient(supabaseUrl, supabaseKey)
            );
        }
        return supabaseClientPromise;
    };

    const showFeedback = (message, type) => {
        if (!feedback) return;
        feedback.textContent = message;
        feedback.className = `form-feedback ${type === 'success' ? 'is-success' : 'is-error'}`;
        feedback.hidden = false;
    };

    formContato.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nome = document.getElementById('nome')?.value.trim() || '';
        const email = document.getElementById('email')?.value.trim() || '';
        const mensagem = document.getElementById('mensagem')?.value.trim() || '';

        if (!nome || !email || !mensagem) {
            showFeedback('Por favor, preencha todos os campos antes de enviar.', 'error');
            return;
        }

        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (!emailValido) {
            showFeedback('Informe um endereço de e-mail válido.', 'error');
            return;
        }

        if (feedback) feedback.hidden = true;
        const originalBtnHTML = btnEnviar.innerHTML;
        btnEnviar.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i><span>Enviando...</span>';
        btnEnviar.disabled = true;

        try {
            const supabase = await getSupabase();
            const { error } = await supabase
                .from('mensagens_portfolio')
                .insert([{ nome, email, mensagem }]);

            if (error) throw error;

            showFeedback('Mensagem enviada com sucesso! Obrigado pelo contato — retornarei em breve.', 'success');
            formContato.reset();
        } catch (error) {
            console.error('Erro ao enviar mensagem:', error?.message || error);
            showFeedback('Não foi possível enviar agora. Você também pode chamar no WhatsApp ou copiar meu e-mail ao lado.', 'error');
        } finally {
            btnEnviar.innerHTML = originalBtnHTML;
            btnEnviar.disabled = false;
        }
    });
}

/* ==========================================
   7. CÓPIA RÁPIDA DE E-MAIL
   ========================================== */
function initCopyEmail() {
    const btnCopy = document.getElementById('btn-copy-email');
    const hint = document.getElementById('copy-email-hint');
    const icon = document.getElementById('copy-email-icon');
    if (!btnCopy || !hint) return;

    let resetTimer = null;

    btnCopy.addEventListener('click', async () => {
        const email = btnCopy.dataset.email || 'renanbersotempresa@gmail.com';
        try {
            await navigator.clipboard.writeText(email);
            btnCopy.classList.add('is-copied');
            hint.textContent = 'E-mail copiado para a área de transferência!';
            if (icon) icon.className = 'fas fa-check channel-arrow';

            clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
                btnCopy.classList.remove('is-copied');
                hint.textContent = 'Clique para copiar o e-mail';
                if (icon) icon.className = 'far fa-copy channel-arrow';
            }, 2600);
        } catch {
            window.location.href = `mailto:${email}`;
        }
    });
}

/* Inicialização */
initSpotlightCards();
initNavigation();
initProjectFilters();
initAnimations();
initAmbientCanvas();
initContactForm();
initCopyEmail();
