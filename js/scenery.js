        // 2. Real-Time Date & Clock (Format Indonesia)
        function updateDateTime() {
            const now = new Date();
            
            // Format Tanggal: 27 Des 2026 atau 27 Desember 2026
            const dateOptions = { day: 'numeric', month: 'long', year: 'numeric' };
            const formattedDate = now.toLocaleDateString('id-ID', dateOptions);
            
            // Format Jam: HH:MM:SS
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            
            document.getElementById('live-date').textContent = formattedDate;
            document.getElementById('live-clock').textContent = `${hours}:${minutes}:${seconds}`;
        }

        // 3B. Suasana Jepang: Pilihan Latar & Efek Kelopak Sakura Melayang
        const japanScenes = [
            {
                label: 'Kereta Pesisir & Sakura',
                url: 'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?auto=format&fit=crop&w=1000&q=85'
            },
            {
                label: 'Senja Jalanan Kyoto',
                url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=85'
            },
            {
                label: 'Pagi Cerah Gunung Fuji',
                url: 'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?auto=format&fit=crop&w=1000&q=85'
            },
            {
                label: 'Sudut Kota Tokyo Tenang',
                url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1000&q=85'
            }
        ];

        let currentSceneIdx = 0;

        function spawnSakuraPetals() {
            const container = document.getElementById('sakura-layer');
            if (!container) return;
            container.innerHTML = '';

            const petalCount = 12;
            for (let i = 0; i < petalCount; i++) {
                const petal = document.createElement('span');
                petal.className = 'sakura-petal';
                const size = 6 + Math.random() * 6;
                petal.style.width = `${size}px`;
                petal.style.height = `${size * 0.72}px`;
                petal.style.left = `${5 + Math.random() * 92}%`;
                petal.style.animationDuration = `${7 + Math.random() * 7}s`;
                petal.style.animationDelay = `${-Math.random() * 10}s`;
                container.appendChild(petal);
            }
        }

        function cycleJapanScene() {
            const img = document.getElementById('japan-scenery');
            currentSceneIdx = (currentSceneIdx + 1) % japanScenes.length;

            if (typeof gsap !== 'undefined') {
                gsap.to(img, {
                    opacity: 0.25,
                    scale: 1.09,
                    duration: 0.24,
                    ease: 'power2.in',
                    onComplete: () => {
                        img.src = japanScenes[currentSceneIdx].url;
                        img.onload = () => {
                            gsap.to(img, { opacity: 1, scale: 1.02, duration: 0.45, ease: 'power2.out' });
                        };
                    }
                });
            } else {
                img.style.opacity = '0.35';
                setTimeout(() => {
                    img.src = japanScenes[currentSceneIdx].url;
                    img.onload = () => { img.style.opacity = '1'; };
                }, 220);
            }
            // Putar ikon tombol dengan Motion
            const iconEl = document.querySelector('#scene-switch-btn svg, #scene-switch-btn i');
            if (iconEl) {
                runMotion(iconEl, { rotate: 180 }, { duration: 0.4 });
            }

            showToast(`Suasana: ${japanScenes[currentSceneIdx].label}`);
        }

