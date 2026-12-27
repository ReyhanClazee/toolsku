        // Kirim saran pengguna (mendukung forward ke Telegram Bot jika dikonfigurasi)
        async function submitFeedback(e) {
            e.preventDefault();
            const category = document.getElementById('feedback-category').value;
            const nameInput = document.getElementById('feedback-name');
            const textInput = document.getElementById('feedback-text');
            const submitBtn = e.target.querySelector('button[type="submit"]');

            const senderName = (nameInput && nameInput.value.trim()) ? nameInput.value.trim() : 'Anonim';
            const messageBody = textInput.value.trim();
            if (!messageBody) return;

            if (submitBtn) submitBtn.disabled = true;

            try {
                const res = await fetch('/api/feedback', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        category,
                        sender: senderName,
                        message: messageBody
                    })
                });
                if (!res.ok) {
                    let errorMessage;
                    if ((res.headers.get('content-type') || '').includes('application/json')) {
                        try {
                            const result = await res.json();
                            errorMessage = result.error;
                        } catch {}
                    }
                    throw new Error(errorMessage || `Endpoint feedback gagal (HTTP ${res.status}).`);
                }
                showToast(`Terima kasih! ${category} diteruskan ke Telegram.`, 2800);

                e.target.reset();
                document.getElementById('feedback-category').value = 'Saran Fitur';
                const firstBtn = document.querySelector('.fb-type-btn');
                if (firstBtn) selectFeedbackType(firstBtn, 'Saran Fitur');
            } catch (err) {
                const errorMessage = err instanceof TypeError
                    ? 'Backend tidak terjangkau. Buka website lewat http://localhost:3000.'
                    : err && typeof err.message === 'string'
                        ? err.message
                        : 'Pengiriman feedback gagal.';
                showToast(errorMessage, 4200);
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        }

        // Init pada saat halaman dimuat
        window.addEventListener('DOMContentLoaded', () => {
            // Revisi 1: kolom cari selalu kosong saat halaman dibuka
            // (cegah autofill browser mengisi email/identitas).
            const searchInput = document.getElementById('page-search-input');
            if (searchInput) searchInput.value = '';
            renderTools();
            renderCategorySidebar();
            filterSearchPage();
            updateDateTime();
            spawnSakuraPetals();
            initSmoothScrollAndAnimations();
            setInterval(updateDateTime, 1000);
        });
