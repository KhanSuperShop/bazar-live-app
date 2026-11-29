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

            const settings = result[0];

            // ব্যানার লোড হওয়া পর্যন্ত প্রতি আধা সেকেন্ড পরপর চেক করবে
            const findBannerInterval = setInterval(() => {
                const allElements = document.querySelectorAll('div, section');
                let offerBanner = null;

                allElements.forEach(el => {
                    if (el.innerText && el.innerText.includes('মাসব্যাপী ধামাকা অফার') && el.offsetHeight > 50 && el.offsetHeight < 400) {
                        offerBanner = el;
                    }
                });

                if (offerBanner) {
                    clearInterval(findBannerInterval); // ব্যানার পেয়ে গেলে খোঁজা বন্ধ করবে
                    console.log("ব্যানার পাওয়া গেছে!");

                    if (!settings.offer_active) {
                        offerBanner.style.setProperty('display', 'none', 'important');
                    } else {
                        offerBanner.style.setProperty('display', '', 'important');
                        if (settings.offer_end_time) {
                            overrideTimer(offerBanner, new Date(settings.offer_end_time).getTime());
                        }
                    }
                }
            }, 500);

        } catch (err) {
            console.error("Offer Manager Error:", err);
        }
    }

    function overrideTimer(banner, endTime) {
        setInterval(() => {
            const now = new Date().getTime();
            const distance = endTime - now;

            if (distance <= 0) {
                banner.style.setProperty('display', 'none', 'important');
                return;
            }

            // ব্যানারের ভেতরের টাইমার বক্সটি খুঁজে বের করা
            const timerBox = Array.from(banner.querySelectorAll('div, span, p')).reverse().find(el =>
                el.innerText && el.innerText.includes('অফার শেষ হতে বাকি')
            );

            if (!timerBox) return;

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)) + (days * 24);
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            timerBox.innerHTML = `⏳ অফার শেষ হতে বাকি:<br><strong style="font-size: 1.2em;">${String(hours).padStart(2, '0')}h : ${String(minutes).padStart(2, '0')}m : ${String(seconds).padStart(2, '0')}s</strong>`;
        }, 250);
    }

    initOfferManager();
})();
    function overrideTimer(banner, endTime) {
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

            const formattedTime = `${String(hours).padStart(2, '0')}h : ${String(minutes).padStart(2, '0')}m : ${String(seconds).padStart(2, '0')}s`;

            // যে এলিমেন্টে "00h : 00m : 00s" ফরম্যাটের লেখা আছে, সরাসরি সেটিকে খুঁজে আপডেট করবে
            const timeElement = Array.from(banner.querySelectorAll('*')).reverse().find(el =>
                el.children.length === 0 && /\d{2}h\s*:\s*\d{2}m\s*:\s*\d{2}s/.test(el.textContent)
            );

            if (timeElement) {
                timeElement.textContent = formattedTime;
            }
        }, 250);
    }
