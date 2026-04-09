// Wait for DOM to load
document.addEventListener("DOMContentLoaded", () => {
    
    // Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger);

    // --- Lenis Smooth Scrolling ---
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Sync GSAP with Lenis
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // --- Custom Cursor ---
    const cursor = document.querySelector('.cursor');
    const cursorFollower = document.querySelector('.cursor-follower');
    
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;
    
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        gsap.to(cursor, { x: mouseX, y: mouseY, duration: 0, ease: 'none' });
    });

    // Smooth follow for the larger circle
    gsap.ticker.add(() => {
        followerX += (mouseX - followerX) * 0.15;
        followerY += (mouseY - followerY) * 0.15;
        gsap.set(cursorFollower, { x: followerX, y: followerY });
    });

    // Expand cursor on interactive elements
    const iteractives = document.querySelectorAll('a, button, .tilt-card');
    iteractives.forEach(el => {
        el.addEventListener('mouseenter', () => cursorFollower.classList.add('active'));
        el.addEventListener('mouseleave', () => cursorFollower.classList.remove('active'));
    });

    // --- Magnetic Buttons ---
    const magneticBtns = document.querySelectorAll('.btn');
    magneticBtns.forEach(btn => {
        btn.addEventListener("mousemove", (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            gsap.to(btn, { x: x * 0.4, y: y * 0.4, duration: 0.3, ease: 'power2.out' });
        });
        btn.addEventListener("mouseleave", () => {
            gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.3)' });
        });
    });

    // --- Age Gate Logic ---
    const body = document.body;
    const ageGate = document.getElementById("age-gate");
    const btnYes = document.getElementById("btn-yes");
    const btnNo = document.getElementById("btn-no");
    const ageError = document.getElementById("age-error");

    // Lock body scroll initially
    body.classList.add("locked");

    btnYes.addEventListener("click", () => {
        // Unlock and run entrance animations
        body.classList.remove("locked");
        ageGate.style.opacity = '0';
        setTimeout(() => {
            ageGate.style.display = 'none';
            initHeroAnimation();
        }, 800);
    });

    btnNo.addEventListener("click", () => {
        ageError.style.opacity = '1';
    });


    // --- Navbar Scroll Effect ---
    const navbar = document.getElementById("navbar");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    });

    // --- GSAP Hero Animations ---
    function initHeroAnimation() {
        // Animate hero content fade and float up
        gsap.to(".hero-content", {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "power3.out"
        });

        // Setup parallax for hero background
        gsap.to(".hero-bg", {
            yPercent: 20,
            ease: "none",
            scrollTrigger: {
                trigger: ".hero-section",
                start: "top top",
                end: "bottom top",
                scrub: true
            }
        });
    }

    // --- GSAP Heritage Section ---
    const heritageTl = gsap.timeline({
        scrollTrigger: {
            trigger: ".heritage-section",
            start: "top 70%",
            end: "bottom 80%",
            toggleActions: "play none none reverse"
        }
    });

    heritageTl.fromTo(".heritage-text", 
        { opacity: 0, x: -50 }, 
        { opacity: 1, x: 0, duration: 1, ease: "power2.out" }
    )
    .fromTo(".heritage-image", 
        { opacity: 0, x: 50 }, 
        { opacity: 1, x: 0, duration: 1, ease: "power2.out" }, 
        "-=0.7"
    );

    // Inner parallax setting for heritage image
    gsap.to(".heritage-image img", {
        yPercent: 15,
        ease: "none",
        scrollTrigger: {
            trigger: ".heritage-section",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }
    });

    // --- Product Cards Hover (Tilt Effect) ---
    const cards = document.querySelectorAll(".tilt-card");
    cards.forEach(card => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -10; // Max rotation 10deg
            const rotateY = ((x - centerX) / centerX) * 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        card.addEventListener("mouseleave", () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
        });
    });

    // --- GSAP Sustainability Stats ---
    ScrollTrigger.create({
        trigger: ".sustainability-section",
        start: "top 60%",
        onEnter: () => {
            // Fade in cards sequentially
            gsap.to(".stat-item", {
                opacity: 1,
                y: 0,
                duration: 0.8,
                stagger: 0.2,
                ease: "back.out(1.7)"
            });

            // Animate counters
            const numbers = document.querySelectorAll('.stat-number');
            numbers.forEach(num => {
                const target = parseInt(num.getAttribute('data-target'));
                if(target > 0) {
                    gsap.to(num, {
                        innerHTML: target,
                        duration: 2,
                        snap: { innerHTML: 1 },
                        ease: "power2.out"
                    });
                }
            });
        },
        once: true // ensure numbers only count up once
    });

    // --- GSAP Product List Items ---
    const productItems = document.querySelectorAll('.product-list-item');
    productItems.forEach((item, index) => {
        gsap.to(item, {
            scrollTrigger: {
                trigger: item,
                start: "top 85%",
                toggleActions: "play none none reverse"
            },
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            delay: index % 2 === 0 ? 0 : 0.2 // stagger alternate items
        });
    });

    // --- GSAP Career Section ---
    gsap.to(".career-content", {
        scrollTrigger: {
            trigger: ".career-section",
            start: "top 75%",
            toggleActions: "play none none reverse"
        },
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: "power3.out"
    });
});
