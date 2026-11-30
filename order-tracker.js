(function () {
    const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co'; 
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';
    const waitBtn = setInterval(() => {
        const existingBtn = Array.from(document.querySelectorAll('button, a')).find(el =>
            el.innerText && el.innerText.includes('আমার অর্ডার')
        );
        if (!existingBtn) return;

        clearInterval(waitBtn);
        existingBtn.innerHTML = '📦 আমার অর্ডার ও ট্র্যাকিং';

        // পপ-আপ ওপেন হলে সেটির ভেতরে মোবাইল নাম্বার দিয়ে সার্চ করার অপশন যুক্ত করা
        existingBtn.addEventListener('click', () => {
            setTimeout(() => {
                const modalTitle = Array.from(document.querySelectorAll('h2, h3, div')).find(el =>
                    el.innerText && el.innerText.includes('আপনার পূর্ববর্তী অর্ডারসমূহ') && el.offsetHeight < 80
                );
                if (!modalTitle || document.getElementById('custom-phone-tracker-box')) return;

                const searchWrap = document.createElement('div');
                searchWrap.id = 'custom-phone-tracker-box';
                searchWrap.style.cssText = 'margin: 10px 0 14px 0; padding: 10px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; text-align: left;';
                searchWrap.innerHTML = `
                    <div style="font-size: 12px; font-weight: bold; color: #334155; margin-bottom: 6px;">🔍 মোবাইল নাম্বার দিয়ে যেকোনো অর্ডার ট্র্যাক করুন:</div>
                    <div style="display: flex; gap: 6px;">
                        <input type="tel" id="inline-track-phone" placeholder="মোবাইল নাম্বার লিখুন..." style="flex: 1; padding: 7px 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; color: #0f172a;">
                        <button id="inline-track-btn" style="background: #16a34a; color: #fff; border: none; padding: 0 14px; border-radius: 6px; font-weight: bold; font-size: 13px; cursor: pointer;">খুঁজুন</button>
                    </div>
                    <div id="inline-track-res" style="margin-top: 8px;"></div>
                `;
                modalTitle.insertAdjacentElement('afterend', searchWrap);

                const pInput = document.getElementById('inline-track-phone');
                const sBtn = document.getElementById('inline-track-btn');
                const rBox = document.getElementById('inline-track-res');

                sBtn.addEventListener('click', async () => {
                    const phone = pInput.value.trim();
                    if (phone.length < 5) {
                        rBox.innerHTML = '<span style="color:#dc2626; font-size:12px;">সঠিক মোবাইল নাম্বার দিন।</span>';
                        return;
                    }
                    rBox.innerHTML = '<span style="color:#64748b; font-size:12px;">খোঁজা হচ্ছে...</span>';

                    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders?select=*&order=created_at.desc`, {
                        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
                    });
                    const orders = await res.json();
                    const matched = Array.isArray(orders) ? orders.filter(o => JSON.stringify(o).includes(phone)) : [];

                    if (matched.length === 0) {
                        rBox.innerHTML = '<div style="color:#dc2626; font-size:12px; margin-top:4px;">এই নাম্বারে কোনো অর্ডার পাওয়া যায়নি।</div>';
                        return;
                    }

                    rBox.innerHTML = matched.slice(0, 5).map(o => `
                        <div style="background:#fff; border:1px solid #e2e8f0; border-radius:6px; padding:8px; margin-top:6px; font-size:12px;">
                            <div style="display:flex; justify-content:space-between; font-weight:bold;">
                                <span>অর্ডার #${String(o.id).slice(0, 8)}</span>
                                <span style="color:#2563eb;">${o.status || 'অপেক্ষমাণ'}</span>
                            </div>
                            <div style="color:#dc2626; font-weight:bold; margin-top:3px;">মোট বিল: ৳${o.total_amount || o.total || 0} টাকা</div>
                        </div>
                    `).join('');
                });
            }, 150);
        });
    }, 300);
})();
