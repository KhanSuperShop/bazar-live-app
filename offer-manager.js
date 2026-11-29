(function () {
   const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';

    async function initBanner() {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/shop_settings?select=offer_active,offer_end_time,promo_badge_text,promo_banner_text,promo_sub_text&limit=1`, {
            headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
        });
        const result = await res.json();
        if (!Array.isArray(result) || result.length === 0) return;
        const s = result.shift();

        const check = setInterval(() => {
            const banner = document.getElementById('promo-offer-card');
            const timerEl = document.getElementById('offer-countdown-timer');
            if (!banner) return;

            if (!s.offer_active) {
                banner.style.setProperty('display', 'none', 'important');
                clearInterval(check);
                return;
            }
            banner.style.setProperty('display', 'flex', 'important');

            if (s.promo_badge_text) {
                const badge = Array.from(banner.querySelectorAll('span, div')).find(el => el.children.length === 0 && (el.textContent.includes('স্পেশাল') || el.textContent.includes('⚡')));
                if (badge) badge.textContent = s.promo_badge_text;
            }
            if (s.promo_banner_text) {
                const title = banner.querySelector('h2, h3, strong') || banner.children.item(0);
                if (title && !title.contains(timerEl)) title.textContent = s.promo_banner_text;
            }
            const sub = Array.from(banner.querySelectorAll('p, div, span')).find(el => el.children.length === 0 && el.textContent.includes('সীমিত সময়ের জন্য'));
            if (sub && s.promo_sub_text !== null) sub.textContent = s.promo_sub_text;

            if (timerEl && s.offer_end_time) {
                clearInterval(check);
                startTimer(banner, timerEl, new Date(s.offer_end_time).getTime());
            }
        }, 300);
    }

    function startTimer(banner, timerEl, endTime) {
        const endStr = new Date(endTime).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        setInterval(() => {
            const dist = endTime - Date.now();
            if (dist <= 0) { banner.style.setProperty('display', 'none', 'important'); return; }
            const hrs = Math.floor(dist / 3600000);
            const mins = Math.floor((dist % 3600000) / 60000);
            const secs = Math.floor((dist % 60000) / 1000);
            timerEl.innerHTML = `${String(hrs).padStart(2, '0')}h : ${String(mins).padStart(2, '0')}m : ${String(secs).padStart(2, '0')}s<div style="font-size:11px;font-weight:normal;margin-top:4px;">শেষ: ${endStr}</div>`;
        }, 200);
    }

    initBanner();
})();
