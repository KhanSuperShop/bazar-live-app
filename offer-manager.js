(function () {
    const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';
    
    async function initOfferManager() {
        console.log("Offer Manager চালু হয়েছে..."); // এটি কনসোলে দেখা গেলে বুঝবেন ফাইলটি কাজ করছে

        const allElements = document.querySelectorAll('div, section');
        let offerBanner = null;

        allElements.forEach(el => {
            if (el.innerText && el.innerText.includes('মাসব্যাপী ধামাকা অফার') && el.offsetHeight < 300) {
                offerBanner = el;
            }
        });

        if (!offerBanner) {
            console.log("অফার ব্যানার খুঁজে পাওয়া যায়নি!");
            return;
        }

        try {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/shop_settings?select=offer_active,offer_end_time&limit=1`, {
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
                }
            });

            const result = await response.json();
            console.log("Supabase ডাটা:", result);

            if (!result || result.length === 0) return;

            const settings = result[0]; // এখানে [0] যুক্ত করা হয়েছে

            // যদি offer_active বন্ধ (false) থাকে, তবে ব্যানার হাইড হবে
            if (!settings.offer_active) {
                offerBanner.style.setProperty('display', 'none', 'important');
                return;
            }

            // চালু থাকলে নতুন টাইমার সেট হবে
            offerBanner.style.display = '';
            if (settings.offer_end_time) {
                overrideTimer(offerBanner, new Date(settings.offer_end_time).getTime());
            }
        } catch (err) {
            console.error("Offer Manager Error:", err);
        }
    }

    function overrideTimer(banner, endTime) {
        const timerBox = Array.from(banner.querySelectorAll('div, span, p')).find(el =>
            el.innerText && el.innerText.includes('অফার শেষ হতে বাকি')
        );

        if (!timerBox) return;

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

            timerBox.innerHTML = `⏳ অফার শেষ হতে বাকি:<br><strong style="font-size: 1.2em;">${String(hours).padStart(2, '0')}h : ${String(minutes).padStart(2, '0')}m : ${String(seconds).padStart(2, '0')}s</strong>`;
        }, 500);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initOfferManager);
    } else {
        initOfferManager();
    }
})();
