(function () {
    const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';

    async function initOfferManager() {
        try {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/shop_settings?select=offer_active,offer_end_time&limit=1`, {
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
                }
            });

            const result = await response.json();
            if (!result || result.length === 0) return;

            const settings = result;

            // ব্যানার এবং টাইমার লোড হওয়া পর্যন্ত অপেক্ষা করা
            const checkInterval = setInterval(() => {
                const banner = document.getElementById('promo-offer-card');
                const timerEl = document.getElementById('offer-countdown-timer');

                if (banner) {
                    // যদি offer_active বন্ধ (false) থাকে, তবে পুরো ব্যানারটি হাইড করে দেবে
                    if (!settings.offer_active) {
                        banner.style.setProperty('display', 'none', 'important');
                        clearInterval(checkInterval);
                        return;
                    }

                    // চালু থাকলে ব্যানার দেখাবে এবং টাইমার আপডেট করবে
                    banner.style.setProperty('display', 'flex', 'important');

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
        // প্রতি ১০০ মিলিসেকেন্ডে আপডেট করবে যাতে মূল কোডের টাইমার একে ওভাররাইড করতে না পারে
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
