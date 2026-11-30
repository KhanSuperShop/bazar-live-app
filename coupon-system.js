(function () {
    const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co'; 
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';

    let appliedCoupon = null;

    const waitCart = setInterval(() => {
        // কার্টের "সর্বমোট:" লেখাটি খুঁজে বের করা
        const totalEl = Array.from(document.querySelectorAll('div, p, h3, h4, span')).find(el =>
            el.children.length <= 2 && el.textContent.includes('সর্বমোট:')
        );
        if (!totalEl || document.getElementById('custom-coupon-box')) return;

        clearInterval(waitCart);

        const couponBox = document.createElement('div');
        couponBox.id = 'custom-coupon-box';
        couponBox.style.cssText = 'margin: 12px 0; padding: 10px; background: #f5f3ff; border: 1px dashed #8b5cf6; border-radius: 8px;';
        couponBox.innerHTML = `
            <div style="font-size: 12px; font-weight: bold; color: #5b21b6; margin-bottom: 6px;">🎟️ প্রোমো কোড / কুপন আছে?</div>
            <div style="display: flex; gap: 6px;">
                <input type="text" id="user-coupon-input" placeholder="কোড লিখুন (যেমন: KHAN50)" style="flex: 1; padding: 7px 10px; border: 1px solid #c4b5fd; border-radius: 6px; font-size: 13px; text-transform: uppercase; color: #1e293b;">
                <button type="button" id="apply-coupon-btn" style="background: #7c3aed; color: #fff; border: none; padding: 0 14px; border-radius: 6px; font-weight: bold; font-size: 13px; cursor: pointer;">Apply</button>
            </div>
            <div id="coupon-feedback" style="font-size: 12px; margin-top: 6px; font-weight: bold;"></div>
        `;

        totalEl.insertAdjacentElement('afterend', couponBox);

        const inputEl = document.getElementById('user-coupon-input');
        const applyBtn = document.getElementById('apply-coupon-btn');
        const feedbackEl = document.getElementById('coupon-feedback');

        applyBtn.addEventListener('click', async () => {
            const code = inputEl.value.trim().toUpperCase();
            if (!code) return;

            // বর্তমান কার্টের মোট টাকা বের করা
            const match = totalEl.textContent.match(/(\d+)/);
            const currentTotal = match ? Number(match[1]) : 0;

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
                appliedCoupon = null;
                feedbackEl.style.color = '#dc2626';
                feedbackEl.textContent = '❌ ভুল বা মেয়াদোত্তীর্ণ কুপন কোড!';
                return;
            }

            const cp = data.shift();
            if (currentTotal < Number(cp.min_order)) {
                appliedCoupon = null;
                feedbackEl.style.color = '#dc2626';
                feedbackEl.textContent = `❌ এই কুপনের জন্য সর্বনিম্ন ৳${cp.min_order} টাকার বাজার করতে হবে!`;
                return;
            }

            const discountAmount = cp.discount_type === 'percent'
                ? Math.round((currentTotal * Number(cp.discount_value)) / 100)
                : Number(cp.discount_value);

            const finalPayable = Math.max(0, currentTotal - discountAmount);
            appliedCoupon = { code: cp.code, discount: discountAmount, finalPayable };

            feedbackEl.style.color = '#16a34a';
            feedbackEl.innerHTML = `✅ কুপন সফল! ছাড়: ৳${discountAmount} | <span style="color:#dc2626; font-size:13px;">কুপনসহ পরিশোধযোগ্য: ৳${finalPayable}</span>`;

            // অর্ডার সাবমিট করার সময় ঠিকানা/নোট বক্সে কুপনের তথ্য যুক্ত করে দেওয়া যাতে অ্যাডমিন দেখতে পায়
            const addressInput = Array.from(document.querySelectorAll('textarea, input')).find(el =>
                el.placeholder && (el.placeholder.includes('ঠিকানা') || el.placeholder.includes('গ্রাম'))
            );
            if (addressInput && !addressInput.value.includes('[কুপন:')) {
                addressInput.value = `${addressInput.value} [কুপন: ${cp.code}, ছাড়: ৳${discountAmount}, ফাইনাল বিল: ৳${finalPayable}]`.trim();
            }
        });
    }, 500);
})();
