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

                    // পণ্যের নাম যে কলামেই থাকুক (name, title, বা product_name) তা খুঁজে নেবে
                    const prodName = p.name || p.title || p.product_name;
                    if (!prodName) return;

                    const dateStr = new Date(p.offer_end_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

                    Array.from(document.querySelectorAll('div')).forEach(card => {
                        if (card.offsetHeight > 120 && card.offsetHeight < 550 && card.innerText.includes(prodName) && !card.querySelector('.p-date-tag')) {
                            const tag = document.createElement('div');
                            tag.className = 'p-date-tag';
                            tag.style.cssText = 'background:#fef2f2; color:#dc2626; border:1px solid #fecaca; font-size:11px; font-weight:bold; padding:2px 6px; border-radius:4px; margin-top:4px; display:inline-block;';
                            tag.textContent = `⏳ অফার শেষ: ${dateStr}`;
                            const target = card.querySelector('h3, h4, p') || card.firstElementChild;
                            if (target) target.parentNode.insertBefore(tag, target.nextSibling);
                        }
                    });
                });
            }, 1000);
        } catch (err) {
            console.error("Product date error:", err);
        }
    }

    showProductDates();
})();
