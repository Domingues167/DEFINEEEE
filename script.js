// ============================================================
//  DEFINE INSTITUCIONAL — script.js
// ============================================================

document.addEventListener('DOMContentLoaded', function () {

    // ---- Header sticky ----
    const header = document.getElementById('site-header');
    window.addEventListener('scroll', function () {
        header.classList.toggle('scrolled', window.scrollY > 10);
    });

    // ---- Menu Mobile ----
    const burgerBtn   = document.getElementById('burger-btn');
    const mobileMenu  = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    function closeMobileMenu() {
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
    }

    burgerBtn.addEventListener('click', function () {
        const isOpen = mobileMenu.classList.toggle('open');
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileMenu.addEventListener('click', function (e) {
        if (e.target === mobileMenu) closeMobileMenu();
    });

    mobileLinks.forEach(function (link) {
        link.addEventListener('click', closeMobileMenu);
    });

    // ---- Active nav link via IntersectionObserver ----
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    const sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                navLinks.forEach(function (l) { l.classList.remove('active'); });
                const active = document.querySelector('.nav-link[href="#' + entry.target.id + '"]');
                if (active) active.classList.add('active');
            }
        });
    }, { rootMargin: '-40% 0px -55% 0px' });

    sections.forEach(function (s) { sectionObserver.observe(s); });

    // ---- CARROSSEL DE SOLUÇÕES (Marquee Infinito) ----
    const track = document.getElementById('carousel-track');

    if (track) {
        const cards = track.querySelectorAll('.sol-card');
        let visibleCount = getVisibleCount();
        let currentTranslate = 0;
        const speed = 1.0; // Velocidade da rolagem (pixels por frame)
        let animationId;
        const gap = 22; // igual ao CSS

        function getVisibleCount() {
            if (window.innerWidth <= 768) return 1;
            if (window.innerWidth <= 1100) return 2;
            return 4;
        }

        function getCardWidth() {
            if (!cards[0]) return 0;
            const outer = track.parentElement.offsetWidth;
            return (outer - gap * (visibleCount - 1)) / visibleCount;
        }

        function updateCardWidths() {
            visibleCount = getVisibleCount();
            const cardW = getCardWidth();
            cards.forEach(card => {
                card.style.flex = `0 0 ${cardW}px`;
            });
        }

        let isHovered = false;

        function animate() {
            if (isHovered) return; // Pausa a rolagem
            
            const cardW = getCardWidth();
            const originalCount = cards.length / 2;
            const resetPoint = (cardW + gap) * originalCount;

            currentTranslate -= speed;

            // Quando passar todo o bloco original (5 cards), reseta o scroll para criar o loop
            if (Math.abs(currentTranslate) >= resetPoint) {
                currentTranslate += resetPoint;
            }

            track.style.transform = `translateX(${currentTranslate}px)`;
            animationId = requestAnimationFrame(animate);
        }

        // Evitar que imagens tentem ser arrastadas nativamente
        cards.forEach(card => {
            card.addEventListener('dragstart', (e) => e.preventDefault());
            card.addEventListener('click', (e) => e.preventDefault()); // Apenas visualização
        });

        window.addEventListener('resize', () => {
            updateCardWidths();
            currentTranslate = 0; // Reseta posição ao redimensionar para evitar quebras
        });
        
        updateCardWidths();
        animate();
        
        // Pausar animação ao passar o mouse por cima (para conseguir ler com calma)
        track.addEventListener('mouseenter', () => { isHovered = true; });
        track.addEventListener('mouseleave', () => { 
            isHovered = false; 
            animate(); 
        });
        
        // Suporte a touch no mobile para pausar
        track.addEventListener('touchstart', () => { isHovered = true; }, { passive: true });
        track.addEventListener('touchend', () => { 
            isHovered = false; 
            animate(); 
        });
    }

    // ---- Animações de entrada (fade-up) ----
    const animEls = document.querySelectorAll(
        '.sol-card, .diff-card, .catalog-card, ' +
        '.about-img-col, .about-text-col, ' +
        '.section-header, .hero-text, .hero-image'
    );

    const fadeObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('anim-visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    animEls.forEach(function (el) {
        el.classList.add('anim-hidden');
        fadeObserver.observe(el);
    });

    // ---- Smooth scroll para âncoras ----
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            const href   = this.getAttribute('href');
            const target = document.querySelector(href);
            if (target && href !== '#') {
                e.preventDefault();
                const offset = header.offsetHeight + 10;
                const top    = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top: top, behavior: 'smooth' });
            }
        });
    });

    // ---- MODAL DE DOWNLOAD ----
    const downloadBtns = document.querySelectorAll('.btn-catalog');
    const modal = document.getElementById('download-modal');
    if (modal) {
        const closeBtn = document.getElementById('modal-close');
        const form = document.getElementById('download-form');
        const successDiv = document.getElementById('download-success');
        const manualLink = document.getElementById('manual-download-link');

        let currentCatalog = '';

        downloadBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                currentCatalog = btn.getAttribute('data-catalog') || 'geral';

                if (localStorage.getItem('formPreenchido') === 'true') {
                    const fileUrl = `assets/catalogo-${currentCatalog}.pdf`;
                    const a = document.createElement('a');
                    a.href = fileUrl;
                    a.download = `Catalogo_Define_${currentCatalog}.pdf`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    return;
                }

                modal.classList.add('active');
                form.style.display = 'block';
                successDiv.style.display = 'none';
                form.reset();
            });
        });

        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.remove('active');
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            // Aqui você capturaria os dados: nome, cargo, empresa, email, insta
            // e os enviaria para uma API, Banco de Dados, ou e-mail.
            
            // Marca como preenchido
            localStorage.setItem('formPreenchido', 'true');

            // Simula o sucesso e exibe a mensagem de liberação
            form.style.display = 'none';
            successDiv.style.display = 'block';
            
            // Define o link do arquivo para download
            // Se for "moda", tentará baixar o arquivo específico
            let fileUrl = `assets/catalogo-${currentCatalog}.pdf`;
            let downloadName = `Catalogo_Define_${currentCatalog}.pdf`;

            if (currentCatalog === 'moda') {
                fileUrl = 'assets/Book PUNA Define.mp4';
                downloadName = 'Book PUNA Define.mp4';
            }

            manualLink.setAttribute('href', fileUrl);
            
            // Força o download automaticamente após 1.5 segundo
            setTimeout(() => {
                const a = document.createElement('a');
                a.href = fileUrl;
                a.download = downloadName;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }, 1500);
        });
    }

    // ---- VIDEO CAROUSEL ----
    const processVideo = document.getElementById('process-video');
    const nextVideoBtn = document.getElementById('next-video-btn');
    const videos = [
        "assets/SaveInta.com_AQMwNX6jcxHCEqIm7Yde1I4ih8jMPWJ24L531SUBP6VW9sAKhesKY0n8bKC3yfNPd_-xSCMyLUZaPIrUJxuNTMQZivOF6SbrJZZed6I.mp4",
        "assets/video2.mp4"
    ];
    let currentVideoIdx = 0;

    if (processVideo && nextVideoBtn) {
        nextVideoBtn.addEventListener('click', () => {
            if (nextVideoBtn.disabled) return;
            nextVideoBtn.disabled = true;

            const wrapper = processVideo.closest('.video-wrapper');
            const carousel = processVideo.closest('.video-carousel');
            
            // Create a clone to fly away
            const clone = wrapper.cloneNode(true);
            clone.classList.add('peeling-page');
            
            // Position exactly over the original
            clone.style.position = 'absolute';
            clone.style.top = wrapper.offsetTop + 'px';
            clone.style.left = wrapper.offsetLeft + 'px';
            clone.style.width = wrapper.offsetWidth + 'px';
            clone.style.height = wrapper.offsetHeight + 'px';
            clone.style.zIndex = '5';
            clone.style.margin = '0';
            
            // Keep clone playing so it doesn't flicker black
            const cloneVideo = clone.querySelector('video');
            cloneVideo.currentTime = processVideo.currentTime;
            cloneVideo.play();
            
            carousel.appendChild(clone);
            
            // Immediately change underlying video
            currentVideoIdx = (currentVideoIdx + 1) % videos.length;
            processVideo.src = videos[currentVideoIdx];
            processVideo.play();
            
            // Animate clone away
            requestAnimationFrame(() => {
                clone.style.animation = 'peelAway 0.8s cubic-bezier(0.55, 0.085, 0.68, 0.53) forwards';
            });
            
            // Cleanup
            setTimeout(() => {
                clone.remove();
                nextVideoBtn.disabled = false;
            }, 800);
        });
    }

    // ---- PROCESS STEPS ACCORDION LOGIC ----
    const processSteps = document.querySelectorAll('.process-step');
    processSteps.forEach(step => {
        step.addEventListener('click', () => {
            // Remove active class from all
            processSteps.forEach(otherStep => {
                otherStep.classList.remove('active');
            });
            // Add active class to clicked step
            step.classList.add('active');
        });
    });

    // ---- HERO VIDEO PLAYLIST ----
    const heroVideo = document.querySelector('.hero-bg-video');
    if (heroVideo) {
        // Remove loop so the 'ended' event can fire
        heroVideo.removeAttribute('loop');
        
        const heroVideos = [
            'assets/Heringimagem.mp4',
            'assets/C7114.MP4',
            'assets/FLor nami_1 (1).MP4'
        ];
        let currentHeroVideoIdx = 0;
        
        function playNextHeroVideo() {
            currentHeroVideoIdx = (currentHeroVideoIdx + 1) % heroVideos.length;
            heroVideo.src = heroVideos[currentHeroVideoIdx];
            heroVideo.play();
        }
        
        heroVideo.addEventListener('ended', playNextHeroVideo);
        
        const heroNextBtn = document.getElementById('hero-next-btn');
        if (heroNextBtn) {
            heroNextBtn.addEventListener('click', playNextHeroVideo);
        }
    }

});
