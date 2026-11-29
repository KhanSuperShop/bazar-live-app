(function () {
    const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';
   
    async function initOfferManager() {
        try {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/shop_settings?select=offer_active,offer_end_time,offer_text&limit=1`, {
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
                }
            });

            const result = await response.json();
            if (!Array.isArray(result) || result.length === 0) return;

            const settings = result.shift();

            const checkInterval = setInterval(() => {
                const banner = document.getElementById('promo-offer-card');
                const timerEl = document.getElementById('offer-countdown-timer');

                if (banner) {
                    if (!settings.offer_active) {
                        banner.style.setProperty('display', 'none', 'important');
                        clearInterval(checkInterval);
                        return;
                    }

                    banner.style.setProperty('display', 'flex', 'important');

                    // ব্যানারের লেখা আপডেট করা (যদি অ্যাডমিন প্যানেল থেকে লেখা দেওয়া থাকে)
                    if (settings.offer_text) {
                        const titleEl = banner.querySelector('h2, h3, strong, .offer-title') || banner.children.item(0);
                        if (titleEl && !titleEl.contains(timerEl)) {
                            titleEl.textContent = settings.offer_text;
                        }
                    }

                    if (timerEl && settings.offer_end_time) {
                        clearInterval(checkInterval);
                        startCustomCountdown(banner, timerEl, new Date(settings.offer_end_time).getTime());
                    }
                }
            }, 300);

        } catch (err) {
            console.error("Offer Manager Error:", err);
        }
    }

    function startCustomCountdown(banner, timerEl, endTime) {
        setInterval(() => {
            const now = new Date().getTime();
            const distance = endTime - now;

            if (distance <= 0) {
                banner.style.setProperty('display', 'none', 'important');
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)) + (days * 24);
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            timerEl.textContent = `${String(hours).padStart(2, '0')}h : ${String(minutes).padStart(2, '0')}m : ${String(seconds).padStart(2, '0')}s`;
        }, 100);
    }

    initOfferManager();
})();
