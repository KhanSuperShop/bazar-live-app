(function () {
    const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co'; 
    const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';
    function initUnifiedOrderTracker() {
        // ১. হেডারে থাকা "আমার অর্ডার" বাটনটি খুঁজে বের করা
        const existingBtn = Array.from(document.querySelectorAll('button, a')).find(el =>
            el.innerText && el.innerText.includes('আমার অর্ডার')
        );

        if (!existingBtn) return;

        // বাটনটির নাম পরিবর্তন করে সুন্দর নাম দেওয়া
        existingBtn.innerHTML = '📦 আমার অর্ডার ও ট্র্যাকিং';

        // ২. ট্র্যাকিং পপ-আপ মোডাল তৈরি
        const modal = document.createElement('div');
        modal.style.cssText = 'display: none; position: fixed; inset: 0; z-index: 9999; background: rgba(0,0,0,0.65); align-items: center; justify-content: center; padding: 15px; font-family: Arial, sans-serif;';
        modal.innerHTML = `
            <div style="background: #ffffff; width: 100%; max-width: 440px; border-radius: 12px; padding: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.3); position: relative; max-height: 85vh; overflow-y: auto; text-align: left;">
                <button id="close-track-modal" style="position: absolute; top: 12px; right: 14px; background: #f1f5f9; border: none; width: 32px; height: 32px; border-radius: 50%; font-weight: bold; cursor: pointer; font-size: 16px;">✕</button>
                <h3 style="margin: 0 0 6px 0; color: #0f172a; font-size: 18px;">📦 আমার অর্ডার ও লাইভ ট্র্যাকিং</h3>
                <p style="margin: 0 0 14px 0; font-size: 13px; color: #64748b;">অর্ডার করার সময় যে মোবাইল নাম্বারটি দিয়েছিলেন তা লিখুন:</p>
                
                <div style="display: flex; gap: 8px; margin-bottom: 15px;">
                    <input type="tel" id="track-phone-input" placeholder="যেমন: 017XXXXXXXX" style="flex: 1; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 15px; outline: none; color: #0f172a;">
                    <button id="search-order-btn" style="background: #16a34a; color: #fff; border: none; padding: 0 18px; border-radius: 8px; font-weight: bold; cursor: pointer;">খুঁজুন</button>
                </div>

                <div id="track-results-box"></div>
            </div>
        `;
        document.body.appendChild(modal);

        // ৩. আগের "আমার অর্ডার" বাটনের পুরোনো ক্লিক ইভেন্ট বন্ধ করে নতুন ট্র্যাকিং পপ-আপ ওপেন করা
        existingBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            modal.style.display = 'flex';
            document.getElementById('track-phone-input').focus();
        }, true);

        const closeBtn = document.getElementById('close-track-modal');
        const phoneInput = document.getElementById('track-phone-input');
        const searchBtn = document.getElementById('search-order-btn');
        const resultsBox = document.getElementById('track-results-box');

        closeBtn.addEventListener('click', () => modal.style.display = 'none');
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });

        function formatStatus(status) {
            const s = (status || 'pending').toLowerCase();
            if (s.includes('pending') || s.includes('অপেক্ষ')) return '<span style="background:#fef3c7; color:#b45309; padding:3px 8px; border-radius:5px; font-size:12px; font-weight:bold;">⏳ অপেক্ষমাণ (Pending)</span>';
            if (s.includes('confirm') || s.includes('accept') || s.includes('নিশ্চিত')) return '<span style="background:#dbeafe; color:#1d4ed8; padding:3px 8px; border-radius:5px; font-size:12px; font-weight:bold;">✅ নিশ্চিত হয়েছে</span>';
            if (s.includes('way') || s.includes('ship') || s.includes('পথে')) return '<span style="background:#e0e7ff; color:#4338ca; padding:3px 8px; border-radius:5px; font-size:12px; font-weight:bold;">🚚 ডেলিভারির পথে</span>';
            if (s.includes('deliver') || s.includes('complete') || s.includes('সম্পন্ন')) return '<span style="background:#dcfce7; color:#15803d; padding:3px 8px; border-radius:5px; font-size:12px; font-weight:bold;">🎉 ডেলিভারি সম্পন্ন</span>';
            if (s.includes('cancel') || s.includes('বাতিল')) return '<span style="background:#fee2e2; color:#b91c1c; padding:3px 8px; border-radius:5px; font-size:12px; font-weight:bold;">❌ বাতিল হয়েছে</span>';
            return `<span style="background:#f1f5f9; color:#334155; padding:3px 8px; border-radius:5px; font-size:12px; font-weight:bold;">${status}</span>`;
        }

        async function searchOrders() {
            const phone = phoneInput.value.trim();
            if (phone.length < 5) {
                resultsBox.innerHTML = '<div style="color:#dc2626; font-size:13px;">দয়া করে সঠিক মোবাইল নাম্বার দিন।</div>';
                return;
            }

            resultsBox.innerHTML = '<div style="color:#64748b; font-size:13px; text-align:center; padding:10px;">অর্ডার খোঁজা হচ্ছে...</div>';

            try {
                const res = await fetch(`${SUPABASE_URL}/rest/v1/orders?select=*&order=created_at.desc`, {
                    headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
                });
                const allOrders = await res.json();

                if (!Array.isArray(allOrders)) {
                    resultsBox.innerHTML = '<div style="color:#dc2626; font-size:13px;">তথ্য লোড করতে সমস্যা হয়েছে (RLS Policy চেক করুন)।</div>';
                    return;
                }

                // অর্ডারের যেকোনো কলামে মোবাইল নাম্বারটি থাকলে খুঁজে বের করবে
                const myOrders = allOrders.filter(o => JSON.stringify(o).includes(phone));

                if (myOrders.length === 0) {
                    resultsBox.innerHTML = '<div style="background:#fef2f2; color:#dc2626; padding:12px; border-radius:8px; font-size:13px; text-align:center;">এই নাম্বারে কোনো অর্ডার পাওয়া যায়নি।</div>';
                    return;
                }

                resultsBox.innerHTML = myOrders.slice(0, 6).map(o => {
                    const date = o.created_at ? new Date(o.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
                    const total = o.total_amount || o.total || o.grand_total || o.amount || 0;
                    const orderId = String(o.id || '').slice(0, 8);

                    return `
                        <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 10px; background: #f8fafc;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                                <span style="font-size: 12px; font-weight: bold; color: #475569;">অর্ডার #${orderId}</span>
                                ${formatStatus(o.status)}
                            </div>
                            <div style="font-size: 13px; color: #1e293b; margin-bottom: 4px;">
                                <b>মোট বিল:</b> ৳${total}
                            </div>
                            <div style="font-size: 11px; color: #64748b;">
                                📅 সময়: ${date}
                            </div>
                        </div>
                    `;
                }).join('');

            } catch (err) {
                resultsBox.innerHTML = '<div style="color:#dc2626; font-size:13px;">নেটওয়ার্ক সমস্যা! আবার চেষ্টা করুন।</div>';
            }
        }

        searchBtn.addEventListener('click', searchOrders);
        phoneInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') searchOrders(); });
    }

    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', initUnifiedOrderTracker) : initUnifiedOrderTracker();
})();
