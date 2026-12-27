        // ==========================================
        // INISIALISASI LENIS, GSAP & MOTION
        // ==========================================
        let lenisInstance = null;

        function initSmoothScrollAndAnimations() {
            // 1. Setup Lenis Smooth Scroll + sinkronisasi ke GSAP ScrollTrigger
            if (typeof Lenis !== 'undefined') {
                lenisInstance = new Lenis({
                    duration: 1.15,
                    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                    smoothWheel: true,
                    touchMultiplier: 1.5
                });

                if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
                    gsap.registerPlugin(ScrollTrigger);
                    lenisInstance.on('scroll', ScrollTrigger.update);
                    gsap.ticker.add((time) => {
                        lenisInstance.raf(time * 1000);
                    });
                    gsap.ticker.lagSmoothing(0);
                } else {
                    function raf(time) {
                        lenisInstance.raf(time);
                        requestAnimationFrame(raf);
                    }
                    requestAnimationFrame(raf);
                }
            }

            // 2. Setup GSAP Entrance, Ambient Breathing & Parallax
            if (typeof gsap !== 'undefined') {
                animateViewEntrance('#view-home');

                // Ambient slow zoom pada pemandangan Jepang
                gsap.to('#japan-scenery', {
                    scale: 1.06,
                    y: -4,
                    duration: 14,
                    ease: 'sine.inOut',
                    repeat: -1,
                    yoyo: true
                });

                // ScrollTrigger Parallax pada hero arch saat di-scroll dengan Lenis
                if (typeof ScrollTrigger !== 'undefined') {
                    gsap.to('#japan-scenery', {
                        yPercent: 12,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: '#hero-arch-container',
                            start: 'top top',
                            end: 'bottom top',
                            scrub: 0.6
                        }
                    });
                }

                // Floating Nav spring entrance
                gsap.from('#floating-nav', {
                    y: 40,
                    opacity: 0,
                    duration: 0.85,
                    delay: 0.25,
                    ease: 'back.out(1.5)'
                });
            }

            // 3. Setup Motion (Motion One) untuk Micro-Interactions tombol ganti suasana
            attachMotionInteractions();
        }

        function animateViewEntrance(viewSelector) {
            if (typeof gsap === 'undefined') return;
            const targets = document.querySelectorAll(`${viewSelector} .gsap-reveal`);
            gsap.killTweensOf(targets);
            gsap.fromTo(targets,
                { y: 20, opacity: 0, scale: 0.985 },
                {
                    y: 0,
                    opacity: 1,
                    scale: 1,
                    duration: 0.7,
                    stagger: 0.08,
                    ease: 'power3.out',
                    clearProps: 'transform'
                }
            );
        }

        function runMotion(target, keyframes, options = {}) {
            if (typeof Motion === 'undefined' || typeof Motion.animate !== 'function') return;
            try {
                const { useSpring, stiffness = 380, damping = 24, duration = 0.25 } = options;
                const animOpts = (useSpring && typeof Motion.spring === 'function')
                    ? { type: Motion.spring, stiffness, damping }
                    : { duration };
                return Motion.animate(target, keyframes, animOpts);
            } catch (_) {
                // Fallback ke durasi standar jika spring signature berbeda
                try {
                    return Motion.animate(target, keyframes, { duration: options.duration || 0.22 });
                } catch (__) {}
            }
        }

        function attachMotionInteractions() {
            if (typeof Motion === 'undefined' || typeof Motion.animate !== 'function') return;

            // Spring hover & tap pada seluruh .tool-card
            document.querySelectorAll('.tool-card').forEach((card) => {
                if (card.dataset.motionBound) return;
                card.dataset.motionBound = 'true';

                card.addEventListener('pointerenter', () => {
                    runMotion(card, { y: -4, scale: 1.015 }, { useSpring: true, stiffness: 380, damping: 24 });
                });

                card.addEventListener('pointerleave', () => {
                    runMotion(card, { y: 0, scale: 1 }, { useSpring: true, stiffness: 320, damping: 26 });
                });

                card.addEventListener('pointerdown', () => {
                    runMotion(card, { scale: 0.97 }, { duration: 0.12 });
                });

                card.addEventListener('pointerup', () => {
                    runMotion(card, { scale: 1.015 }, { useSpring: true, stiffness: 400, damping: 22 });
                });
            });

            // Spring tap pada tombol ganti suasana & nav buttons
            document.querySelectorAll('#scene-switch-btn, .nav-btn').forEach((btn) => {
                if (btn.dataset.motionBound) return;
                btn.dataset.motionBound = 'true';

                btn.addEventListener('pointerdown', () => {
                    runMotion(btn, { scale: 0.92 }, { duration: 0.1 });
                });

                btn.addEventListener('pointerup', () => {
                    runMotion(btn, { scale: 1 }, { useSpring: true, stiffness: 450, damping: 20 });
                });

                btn.addEventListener('pointerleave', () => {
                    runMotion(btn, { scale: 1 }, { duration: 0.18 });
                });
            });
        }

