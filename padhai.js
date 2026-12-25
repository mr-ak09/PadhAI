// ======================================================
// PADHAI | SMOOTH SCROLL + REVEALS + WORKING DASHBOARD SLIDER
// ======================================================
document.addEventListener("DOMContentLoaded", () => {
    // Lenis smooth scrolling (native scrolling is used if Lenis is unavailable).
    let lenis = null;
    if (typeof Lenis !== "undefined") {
        lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.9 });
        if (typeof gsap !== "undefined") {
            lenis.on("scroll", () => {
                if (typeof ScrollTrigger !== "undefined") ScrollTrigger.update();
            });
            gsap.ticker.add((time) => lenis.raf(time * 1000));
            gsap.ticker.lagSmoothing(0);
        } else {
            const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
            requestAnimationFrame(raf);
        }
    }

    // Smooth anchor navigation and close the mobile menu after selection.
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            const id = link.getAttribute("href");
            if (!id || id === "#") return;
            const target = document.querySelector(id);
            if (!target) return;
            event.preventDefault();
            if (lenis) lenis.scrollTo(target, { offset: -76 });
            else target.scrollIntoView({ behavior: "smooth", block: "start" });
            const menu = document.getElementById("menu-toggle");
            if (menu) menu.checked = false;
        });
    });

    // GSAP entrance and scroll-reveal animations.
    if (typeof gsap !== "undefined") {
        if (typeof ScrollTrigger !== "undefined") gsap.registerPlugin(ScrollTrigger);
        const hero = gsap.timeline({ defaults: { ease: "power3.out" } });
        hero.from(".hero-badge", { y: 22, opacity: 0, duration: 0.6 })
            .from(".hero h1", { y: 38, opacity: 0, duration: 0.8 }, "-=0.25")
            .from(".hero-content > p", { y: 20, opacity: 0, duration: 0.6 }, "-=0.35")
            .from(".hero-buttons", { y: 18, opacity: 0, duration: 0.55 }, "-=0.3")
            .from(".hero-note", { y: 12, opacity: 0, duration: 0.45 }, "-=0.25")
            .from(".hero-visual", { x: 38, opacity: 0, duration: 0.8 }, "-=0.65");

        if (typeof ScrollTrigger !== "undefined") {
            gsap.utils.toArray(".stat-card, .feature-card, .step-card").forEach((card) => {
                gsap.from(card, { y: 38, opacity: 0, duration: 0.7, ease: "power3.out",
                    scrollTrigger: { trigger: card, start: "top 88%", toggleActions: "play none none reverse" } });
            });
            gsap.utils.toArray(".intro h2, .features h2, .how-it-works h2").forEach((heading) => {
                gsap.from(heading, { y: 28, opacity: 0, duration: 0.75,
                    scrollTrigger: { trigger: heading, start: "top 86%" } });
            });
            if (document.querySelector(".cta-content")) {
                gsap.from(".cta-content", { y: 35, opacity: 0, duration: 0.8,
                    scrollTrigger: { trigger: ".cta-section", start: "top 82%" } });
            }
        }
    }

    // Dashboard slider. Controls are queried from the slider container.
    const slider = document.querySelector(".dashboard-slider");
    if (!slider) return;

    const slides = Array.from(slider.querySelectorAll(".dashboard-slide"));
    const dots = Array.from(slider.querySelectorAll(".slider-dot"));
    const next = slider.querySelector(".next-slide");
    const prev = slider.querySelector(".prev-slide");
    if (!slides.length || !next || !prev) {
        console.error("PadhAI slider: slides or navigation buttons are missing inside .dashboard-slider.");
        return;
    }

    let current = Math.max(0, slides.findIndex((slide) => slide.classList.contains("active")));
    let timer = null;
    let touchStartX = 0;
    const interval = 5000;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function render(index) {
        current = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => {
            const active = i === current;
            slide.classList.toggle("active", active);
            slide.setAttribute("aria-hidden", active ? "false" : "true");
            if (active) slide.scrollTop = 0;
        });
        dots.forEach((dot, i) => {
            const active = i === current;
            dot.classList.toggle("active", active);
            dot.setAttribute("aria-current", active ? "true" : "false");
        });
    }

    function stopAutoSlide() {
        if (timer !== null) window.clearInterval(timer);
        timer = null;
    }
    function startAutoSlide() {
        stopAutoSlide();
        if (reducedMotion || document.hidden) return;
        timer = window.setInterval(() => render(current + 1), interval);
    }
    function goTo(index) {
        render(index);
        startAutoSlide();
    }

    next.addEventListener("click", (event) => { event.preventDefault(); goTo(current + 1); });
    prev.addEventListener("click", (event) => { event.preventDefault(); goTo(current - 1); });
    dots.forEach((dot, index) => dot.addEventListener("click", (event) => {
        event.preventDefault(); goTo(index);
    }));

    // Pause while the pointer/focus is inside the preview.
    slider.addEventListener("mouseenter", stopAutoSlide);
    slider.addEventListener("mouseleave", startAutoSlide);
    slider.addEventListener("focusin", stopAutoSlide);
    slider.addEventListener("focusout", (event) => {
        if (!slider.contains(event.relatedTarget)) startAutoSlide();
    });

    // Swipe navigation on touch screens.
    slider.addEventListener("touchstart", (event) => {
        touchStartX = event.changedTouches[0].clientX;
        stopAutoSlide();
    }, { passive: true });
    slider.addEventListener("touchend", (event) => {
        const delta = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 45) render(current + (delta < 0 ? 1 : -1));
        startAutoSlide();
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) stopAutoSlide();
        else startAutoSlide();
    });

    render(current);
    startAutoSlide();
    console.log("PadhAI dashboard slider initialized:", slides.length, "slides");
});
