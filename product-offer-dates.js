(function () {
    const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';

    async function showProductDates() {
        try {
            const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*`, {
                headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
            });
            const items = await res.json();
            if (!Array.isArray(items) || items.length === 0) return;

            setInterval(() => {
                const now = Date.now();
                items.forEach(p => {
                    if (!p.offer_end_date) return;
                    if (new Date(p.offer_end_date).getTime() <= now) return;

                    const prodName = (p.name || p.title || p.product_name || '').trim();
                    if (!prodName) return;

                    const dateStr = new Date(p.offer_end_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

                    // সরাসরি পণ্যের নাম লেখা আছে এমন এলিমেন্ট খুঁজে বের করা
                    Array.from(document.querySelectorAll('h2, h3, h4, strong, div')).forEach(el => {
                        if (el.children.length === 0 && el.textContent.trim() === prodName) {
                            const parent = el.parentElement;
                            if (!parent || parent.querySelector('.p-date-tag')) return;

                            const tag = document.createElement('div');
                            tag.className = 'p-date-tag';
                            tag.style.cssText = 'background:#fef2f2; color:#dc2626; border:1px solid #fecaca; font-size:12px; font-weight:bold; padding:3px 8px; border-radius:5px; margin:5px 0; display:inline-block;';
                            tag.textContent = `⏳ অফার শেষ: ${dateStr}`;
                            el.insertAdjacentElement('afterend', tag);
                        }
                    });
                });
            }, 800);
        } catch (err) {
            console.error("Product date error:", err);
        }
    }

    showProductDates();
})();
