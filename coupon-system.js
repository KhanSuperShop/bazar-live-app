(function () {
    const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co'; 
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';

    const waitCart = setInterval(async () => {
        const cartHeading = Array.from(document.querySelectorAll('h2, h3, div')).find(el =>
            el.children.length <= 1 && el.textContent.includes('বাজারের থলি (Cart)')
        );
        if (!cartHeading || document.getElementById('custom-coupon-box')) return;

        clearInterval(waitCart);

        const couponBox = document.createElement('div');
        couponBox.id = 'custom-coupon-box';
        couponBox.style.cssText = 'margin: 10px 0; padding: 10px; background: #f5f3ff; border: 1px dashed #8b5cf6; border-radius: 8px;';
        couponBox.innerHTML = `
            <div style="font-size: 12px; font-weight: bold; color: #5b21b6; margin-bottom: 6px;">🎟️ প্রোমো কোড / কুপন আছে?</div>
            <div id="available-coupons-list" style="display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px;"></div>
            <div style="display: flex; gap: 6px;">
                <input type="text" id="user-coupon-input" placeholder="কুপন কোড লিখুন..." style="flex: 1; padding: 7px 10px; border: 1px solid #c4b5fd; border-radius: 6px; font-size: 13px; text-transform: uppercase; color: #1e293b; min-width: 0;">
                <button type="button" id="apply-coupon-btn" style="background: #7c3aed; color: #fff; border: none; padding: 0 12px; border-radius: 6px; font-weight: bold; font-size: 13px; cursor: pointer;">Apply</button>
            </div>
            <div id="coupon-feedback" style="font-size: 12px; margin-top: 6px; font-weight: bold;"></div>
        `;

        cartHeading.insertAdjacentElement('afterend', couponBox);

        const inputEl = document.getElementById('user-coupon-input');
        const applyBtn = document.getElementById('apply-coupon-btn');
        const feedbackEl = document.getElementById('coupon-feedback');
        const availListEl = document.getElementById('available-coupons-list');

        // ১. অ্যাডমিন প্যানেল থেকে চালু (Active) থাকা সব কুপন লোড করে কাস্টমারকে দেখানো
        try {
            const activeRes = await fetch(`${SUPABASE_URL}/rest/v1/coupons?is_active=eq.true&select=*&order=id.desc`, {
                headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
            });
            const activeCoupons = await activeRes.json();

            if (Array.isArray(activeCoupons) && activeCoupons.length > 0) {
                availListEl.innerHTML = activeCoupons.map(c => {
                    const discLabel = c.discount_type === 'percent' ? `${c.discount_value}% ছাড়` : `৳${c.discount_value} ছাড়`;
                    return `<span class="clickable-coupon-tag" data-code="${c.code}" title="ক্লিক করে ব্যবহার করুন" style="background: #ede9fe; color: #6d28d9; border: 1px solid #c4b5fd; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; cursor: pointer;">
                        🏷️ ${c.code} (${discLabel}, সর্বনিম্ন ৳${c.min_order})
                    </span>`;
                }).join('');

                // কাস্টমার ব্যাজে ক্লিক করলে কোডটি অটোমেটিক বক্সে বসে Apply হয়ে যাবে
                availListEl.querySelectorAll('.clickable-coupon-tag').forEach(tag => {
                    tag.addEventListener('click', () => {
                        inputEl.value = tag.dataset.code;
                        applyBtn.click();
                    });
                });
            }
        } catch (e) {
            console.error("Coupon list load error:", e);
        }

        // ২. Apply বাটনে ক্লিক করলে ছাড় হিসাব করা
        applyBtn.addEventListener('click', async () => {
            const code = inputEl.value.trim().toUpperCase();
            if (!code) return;

            const cartBox = cartHeading.parentElement;
            const totalEl = Array.from(cartBox.querySelectorAll('div, p, h3, h4, span')).find(el =>
                el.textContent.includes('সর্বমোট:')
            );
            const match = totalEl ? totalEl.textContent.match(/(\d+)/) : null;
            const currentTotal = match ? Number(match.shift()) : 0;

            if (currentTotal <= 0) {
                feedbackEl.style.color = '#dc2626';
                feedbackEl.textContent = '❌ আগে থলিতে (Cart) পণ্য যোগ করুন!';
                return;
            }

            feedbackEl.style.color = '#64748b';
            feedbackEl.textContent = 'যাচাই করা হচ্ছে...';

            const res = await fetch(`${SUPABASE_URL}/rest/v1/coupons?code=eq.${code}&is_active=eq.true&limit=1`, {
                headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
            });
            const data = await res.json();

            if (!Array.isArray(data) || data.length === 0) {
                feedbackEl.style.color = '#dc2626';
                feedbackEl.textContent = '❌ ভুল বা মেয়াদোত্তীর্ণ কুপন কোড!';
                return;
            }

            const cp = data.shift();
            if (currentTotal < Number(cp.min_order)) {
                feedbackEl.style.color = '#dc2626';
                feedbackEl.textContent = `❌ এই কুপনের জন্য সর্বনিম্ন ৳${cp.min_order} টাকার বাজার করতে হবে!`;
                return;
            }

            const discountAmount = cp.discount_type === 'percent'
                ? Math.round((currentTotal * Number(cp.discount_value)) / 100)
                : Number(cp.discount_value);

            const finalPayable = Math.max(0, currentTotal - discountAmount);

            feedbackEl.style.color = '#16a34a';
            feedbackEl.innerHTML = `✅ কুপন সফল! ছাড়: ৳${discountAmount} | <span style="color:#dc2626; font-size:13px;">ফাইনাল বিল: ৳${finalPayable}</span>`;

            const addressInput = Array.from(document.querySelectorAll('textarea, input')).find(el =>
                el.placeholder && (el.placeholder.includes('ঠিকানা') || el.placeholder.includes('গ্রাম'))
            );
            if (addressInput) {
                // আগের কোনো কুপন লেখা থাকলে তা আপডেট করা
                const cleanAddr = addressInput.value.replace(/\[কুপন:.*?\]/g, '').trim();
                addressInput.value = `${cleanAddr} [কুপন: ${cp.code}, ছাড়: ৳${discountAmount}, ফাইনাল বিল: ৳${finalPayable}]`.trim();
            }
        });
    }, 500);
})();
