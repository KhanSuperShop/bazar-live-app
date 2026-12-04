(function () {
    const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co'; 
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';

    let activeCouponData = null;

    // ১. ডাটাবেজে অর্ডার সেভ হওয়ার সময় আসল বিল পরিবর্তন করা
    const originalFetch = window.fetch;
    window.fetch = async function (...args) {
        const [url, options] = args;
        if (activeCouponData && typeof url === 'string' && url.includes('/rest/v1/orders') && options && options.method === 'POST' && options.body) {
            try {
                const bodyObj = JSON.parse(options.body);
                const applyToOrder = (obj) => {
                    if ('total_amount' in obj) obj.total_amount = activeCouponData.finalPayable;
                    if ('total' in obj) obj.total = activeCouponData.finalPayable;
                    if ('grand_total' in obj) obj.grand_total = activeCouponData.finalPayable;
                    if ('amount' in obj) obj.amount = activeCouponData.finalPayable;
                };
                if (Array.isArray(bodyObj)) bodyObj.forEach(applyToOrder);
                else applyToOrder(bodyObj);

                options.body = JSON.stringify(bodyObj);
            } catch (e) {}
        }
        return originalFetch.apply(this, args);
    };

    const waitCart = setInterval(async () => {
        // বাংলা ও ইংরেজি উভয় হেডিং চেক করা হলো
        const cartHeading = Array.from(document.querySelectorAll('h2, h3, div')).find(el =>
            el.children.length <= 1 && (el.textContent.includes('বাজারের থলি (Cart)') || el.textContent.includes('Shopping Cart'))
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

        try {
            const activeRes = await originalFetch(`${SUPABASE_URL}/rest/v1/coupons?is_active=eq.true&select=*&order=id.desc`, {
                headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
            });
            const activeCoupons = await activeRes.json();

            if (Array.isArray(activeCoupons) && activeCoupons.length > 0) {
                availListEl.innerHTML = activeCoupons.map(c => {
                    const discLabel = c.discount_type === 'percent' ? `${c.discount_value}% ছাড়` : `৳${c.discount_value} ছাড়`;
                    return `<span class="clickable-coupon-tag" data-code="${c.code}" style="background: #ede9fe; color: #6d28d9; border: 1px solid #c4b5fd; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; cursor: pointer;">
                        🏷️ ${c.code} (${discLabel}, সর্বনিম্ন ৳${c.min_order})
                    </span>`;
                }).join('');

                availListEl.querySelectorAll('.clickable-coupon-tag').forEach(tag => {
                    tag.addEventListener('click', () => {
                        inputEl.value = tag.dataset.code;
                        applyBtn.click();
                    });
                });
            }
        } catch (e) {}
        applyBtn.addEventListener('click', async () => {
            const code = inputEl.value.trim().toUpperCase();
            if (!code) return;

            const cartBox = cartHeading.parentElement;
            // বাংলা (সর্বমোট:) ও ইংরেজি (Total:) উভয়ই চেক করা হলো
            const totalEl = document.getElementById('total-price') || Array.from(cartBox.querySelectorAll('div, p, h3, h4, span')).find(el =>
                el.children.length <= 2 && (el.textContent.includes('সর্বমোট:') || el.textContent.includes('Total:'))
            );
            
            let currentTotal = 0;
            if (totalEl) {
                const bnToEn = totalEl.textContent.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
                const match = bnToEn.match(/(\d+)/);
                if (match) currentTotal = Number(match[1]);
            }

            if (currentTotal <= 0) {
                feedbackEl.style.color = '#dc2626';
                feedbackEl.textContent = '❌ আগে থলিতে (Cart) পণ্য যোগ করুন!';
                return;
            }

            feedbackEl.style.color = '#64748b';
            feedbackEl.textContent = 'যাচাই করা হচ্ছে...';

            const res = await originalFetch(`${SUPABASE_URL}/rest/v1/coupons?code=eq.${code}&is_active=eq.true&limit=1`, {
                headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
            });
            const data = await res.json();

            if (!Array.isArray(data) || data.length === 0) {
                activeCouponData = null;
                feedbackEl.style.color = '#dc2626';
                feedbackEl.textContent = '❌ ভুল বা মেয়াদোত্তীর্ণ কুপন কোড!';
                return;
            }

            const cp = data[0];
            if (currentTotal < Number(cp.min_order)) {
                activeCouponData = null;
                feedbackEl.style.color = '#dc2626';
                feedbackEl.textContent = `❌ এই কুপনের জন্য সর্বনিম্ন ৳${cp.min_order} টাকার বাজার করতে হবে!`;
                return;
            }

            const discountAmount = cp.discount_type === 'percent'
                ? Math.round((currentTotal * Number(cp.discount_value)) / 100)
                : Number(cp.discount_value);

            const finalPayable = Math.max(0, currentTotal - discountAmount);
            activeCouponData = { code: cp.code, discount: discountAmount, finalPayable, originalTotal: currentTotal };

            feedbackEl.style.color = '#16a34a';
            feedbackEl.innerHTML = `✅ কুপন সফল! ছাড়: ৳${discountAmount} | <span style="color:#dc2626; font-size:13px;">নতুন পরিশোধযোগ্য: ৳${finalPayable}</span>`;
        });

        // ২. ইনভয়েস পপ-আপ ও সবুজ বক্সের বিল আপডেট করা (বাংলা ও ইংরেজি উভয় মোডে)
        setInterval(() => {
            if (!activeCouponData) return;

            const payableEl = Array.from(document.querySelectorAll('div, p, b, strong, span')).find(el =>
                el.children.length <= 2 &&
                el.offsetHeight > 0 && el.offsetHeight < 60 &&
                (el.textContent.trim().startsWith('সর্বমোট পরিশোধযোগ্য:') || el.textContent.trim().startsWith('Total Payable:')) &&
                !el.dataset.couponUpdated
            );
            if (payableEl) {
                payableEl.dataset.couponUpdated = 'true';
                payableEl.innerHTML = `সর্বমোট পরিশোধযোগ্য: <del style="color:#64748b;">৳${activeCouponData.originalTotal}</del> <b style="color:#dc2626;">৳${activeCouponData.finalPayable} টাকা</b>`;
            }

            const invoiceBillEl = Array.from(document.querySelectorAll('div, p, h3, h4, b, strong, span')).find(el =>
                el.children.length <= 3 &&
                el.offsetHeight > 0 && el.offsetHeight < 70 &&
                (el.textContent.trim().startsWith('সর্বমোট বিল:') || el.textContent.trim().startsWith('Total Bill:')) &&
                !el.dataset.invoiceCouponDone
            );
            if (invoiceBillEl) {
                invoiceBillEl.dataset.invoiceCouponDone = 'true';
                invoiceBillEl.innerHTML = `সর্বমোট বিল: <del style="color:#64748b;">৳${activeCouponData.originalTotal}</del> <b style="color:#dc2626;">৳${activeCouponData.finalPayable} টাকা</b>`;
            }
        }, 400);

    }, 500);
})();
