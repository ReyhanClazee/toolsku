        // 4. Toast Notification Helper (Menggunakan Motion Spring Physics)
        let toastTimeout;
        function showToast(messageText, duration = 2200) {
            const toast = document.getElementById('toast-box');
            const msg = document.getElementById('toast-message');
            msg.textContent = messageText;

            if (typeof Motion !== 'undefined' && typeof Motion.animate === 'function') {
                toast.style.opacity = '0';
                toast.style.transform = 'translate(-50%, -16px) scale(0.95)';
                runMotion(
                    toast,
                    { opacity: 1, y: 0, scale: 1 },
                    { useSpring: true, stiffness: 420, damping: 26 }
                );
            } else {
                toast.style.opacity = '1';
                toast.style.transform = 'translate(-50%, 0)';
            }

            clearTimeout(toastTimeout);
            toastTimeout = setTimeout(() => {
                if (typeof Motion !== 'undefined' && typeof Motion.animate === 'function') {
                    runMotion(
                        toast,
                        { opacity: 0, y: -14, scale: 0.96 },
                        { duration: 0.22 }
                    );
                } else {
                    toast.style.opacity = '0';
                }
            }, duration);
        }

        // openTool() ada di js/tool-detail.js.

        // 5. Bottom Navigation Logic (Dengan Lenis Smooth Scroll & GSAP View Transition)
        function setActiveNavButton(activeId) {
            const navIds = ['nav-search', 'nav-home', 'nav-info'];
            navIds.forEach(id => {
                const btn = document.getElementById(id);
                if (!btn) return;
                if (id === activeId) {
                    btn.className = 'nav-btn flex-1 py-2.5 px-4 rounded-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-slate-900 text-white shadow-sm transition-all duration-200';
                } else {
                    btn.className = 'nav-btn flex-1 py-2.5 px-3 rounded-full flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-all duration-200';
                }
            });
        }

        function switchTab(tab) {
            const homeView = document.getElementById('view-home');
            const searchView = document.getElementById('view-search');
            const infoView = document.getElementById('view-info');
            const toolView = document.getElementById('view-tool');

            [homeView, searchView, infoView, toolView].forEach(el => el && el.classList.add('hidden'));

            if (tab === 'search') {
                setActiveNavButton('nav-search');
                // Kosongkan kolom cari tiap tab dibuka: cegah autofill
                // email/identitas dan pencarian lama yang membingungkan.
                const searchInput = document.getElementById('page-search-input');
                if (searchInput && searchInput.value) {
                    searchInput.value = '';
                    if (typeof filterSearchPage === 'function') filterSearchPage();
                }
                searchView.classList.remove('hidden');
                animateViewEntrance('#view-search');
            } else if (tab === 'info') {
                setActiveNavButton('nav-info');
                infoView.classList.remove('hidden');
                animateViewEntrance('#view-info');
            } else {
                setActiveNavButton('nav-home');
                homeView.classList.remove('hidden');
                animateViewEntrance('#view-home');
            }

            if (lenisInstance) {
                lenisInstance.scrollTo(0, { duration: 0.75 });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }

        function selectFeedbackType(btn, category) {
            const hiddenInput = document.getElementById('feedback-category');
            if (hiddenInput) hiddenInput.value = category;

            document.querySelectorAll('.fb-type-btn').forEach(b => {
                b.className = 'fb-type-btn py-1.5 px-2 rounded-xl text-[11px] font-medium bg-slate-100 text-slate-600 hover:bg-slate-200/70 transition';
            });
            btn.className = 'fb-type-btn py-1.5 px-2 rounded-xl text-[11px] font-semibold bg-slate-900 text-white transition';
        }

