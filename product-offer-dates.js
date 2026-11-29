(function () {
    const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';

    async function manageProductOffers() {
        try {
            const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*`, {
                headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
            });
            const items = await res.json();
            if (!Array.isArray(items) || items.length === 0) return;

            const expiredIds = new Set();

            setInterval(() => {
                const now = Date.now();

                items.forEach(async (p) => {
                    if (!p.offer_end_date) return;

                    const endTime = new Date(p.offer_end_date).getTime();
                    const prodName = (p.name || p.title || p.product_name || '').trim();

                    // ১. যদি অফারের মেয়াদ শেষ হয়ে যায় (Auto-Expire)
                    if (endTime <= now) {
                        if (!expiredIds.has(p.id)) {
                            expiredIds.add(p.id);

                            // আগের রেগুলার দাম খুঁজে বের করা
                            const regularPrice = p.old_price || p.regular_price || p.original_price || p.price;

                            // ডাটাবেজে অটোমেটিক রেগুলার দাম ফিরিয়ে আনা এবং ছাড় বন্ধ করা
                            const updatePayload = {
                                price: regularPrice,
                                offer_end_date: null
                            };
                            if ('old_price' in p) updatePayload.old_price = null;
                            if ('discount' in p) updatePayload.discount = 0;

                            await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${p.id}`, {
                                method: 'PATCH',
                                headers: {
                                    'apikey': SUPABASE_ANON_KEY,
                                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                                    'Content-Type': 'application/json',
                                    'Prefer': 'return=minimal'
                                },
                                body: JSON.stringify(updatePayload)
                            });

                            // সাথে সাথে পেজ রিফ্রেশ করে নতুন দাম দেখানো
                            location.reload();
                        }
                        return;
                    }

                    // ২. যদি অফার এখনো চালু থাকে, তবে কার্ডে শেষ তারিখ দেখানো
                    if (!prodName) return;
                    const dateStr = new Date(p.offer_end_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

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
            }, 1000);
        } catch (err) {
            console.error("Auto-Expire Offer Error:", err);
        }
    }

    manageProductOffers();
})();
