// =========================================================================
// ১. মূল সুপাবেস কানেকশন, প্রোডাক্ট লোড ও কার্ট সিস্টেম (index.js)
// =========================================================================
const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI'; 

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const container = document.getElementById('product-container');

let cart = [];
let totalPrice = 0;

async function LoadProducts() {
    if (!container) return;
    const { data: products, error } = await supabaseClient
        .from('products')
        .select('*');

    if (error) {
        container.innerHTML = `<p class="loading" style="color: red;">প্রোডাক্ট লোড করা যায়নি: ${error.message}</p>`;
        return;
    }

    if (!products || products.length === 0) {
        container.innerHTML = `<p class="loading">বর্তমানে কোনো প্রোডাক্ট নেই।</p>`;
        return;
    }

    container.innerHTML = "";
    products.forEach(product => {
        const safeTitle = (product.title || product.name || '').replace(/'/g, "\\'");
        const displayTitle = product.title || product.name || 'পণ্য';
        const imgUrl = product.image_url || 'https://placeholder.com';

        let productHtml = `
            <div class="product-card">
                <img src="${imgUrl}" alt="${displayTitle}">
                <h3>${displayTitle}</h3>
                <p>${product.description || '(কোনো বিবরণ নেই)'}</p>
                <div class="price">৳${product.price}</div>
                <button onclick="addToCart('${safeTitle}', ${product.price})">কার্টে যোগ করুন</button>
            </div>
        `;
        container.innerHTML += productHtml;
    });
}

window.addEventListener('DOMContentLoaded', LoadProducts);

window.addToCart = function(productTitle, price) {
    const existingItem = cart.find(item => item.title === productTitle);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ title: productTitle, price: Number(price), quantity: 1 });
    }
    updateCartUI();
};

window.increaseQuantity = function(productTitle) {
    const item = cart.find(item => item.title === productTitle);
    if (item) {
        item.quantity += 1;
        updateCartUI();
    }
};

window.decreaseQuantity = function(productTitle) {
    const item = cart.find(item => item.title === productTitle);
    if (item) {
        item.quantity -= 1;
        if (item.quantity <= 0) {
            removeFromCart(productTitle);
            return;
        }
        updateCartUI();
    }
};

window.removeFromCart = function(productTitle) {
    cart = cart.filter(item => item.title !== productTitle);
    updateCartUI();
};

function updateCartUI() {
    const cartStatus = document.getElementById('cart-status');
    const totalPriceSpan = document.getElementById('total-price');
    const topCartBadges = document.querySelectorAll('.cart-count, #cart-badge');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    topCartBadges.forEach(badge => badge.innerText = totalItems);

    if (cart.length === 0) {
        cartStatus.innerHTML = `আপনার থলি খালি আছে। পণ্য যোগ করুন।`;
        totalPriceSpan.innerText = "০";
        totalPrice = 0;
        return;
    }

    let cartHtml = `<div class="cart-items-list">`;
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        const safeTitle = item.title.replace(/'/g, "\\'");
        cartHtml += `
            <div class="cart-item" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 5px 0; border-bottom: 1px dashed #eee;">
                <span class="item-name" style="flex: 2;">${item.title}</span>
                <div class="quantity-controls" style="flex: 2; display: flex; align-items: center; gap: 5px;">
                    <button type="button" onclick="decreaseQuantity('${safeTitle}')" style="background-color: #dc3545; color: white; border: none; padding: 2px 8px; border-radius: 4px; cursor: pointer; font-weight: bold;">-</button>
                    <span style="font-weight: bold; min-width: 20px; text-align: center;">${item.quantity}</span>
                    <button type="button" onclick="increaseQuantity('${safeTitle}')" style="background-color: #28a745; color: white; border: none; padding: 2px 8px; border-radius: 4px; cursor: pointer; font-weight: bold;">+</button>
                </div>
                <span class="item-total-price" style="flex: 2; text-align: right; font-weight: bold;">${itemTotal} টাকা</span>
                <button type="button" onclick="removeFromCart('${safeTitle}')" style="background: none; border: none; color: #dc3545; font-weight: bold; cursor: pointer; margin-left: 10px; flex: 0.5; text-align: right;">X</button>
            </div>
        `;
    });
    cartHtml += `</div>`;
    cartStatus.innerHTML = cartHtml;

    totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalPriceSpan.innerText = totalPrice;
}

const deliveryForm = document.getElementById('delivery-form');
if (deliveryForm) {
    deliveryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (cart.length === 0) {
            alert("আপনার কার্ট খালি! দয়া করে পণ্য যোগ করুন।");
            return;
        }
        const name = document.getElementById('user-name').value;
        const phone = document.getElementById('user-phone').value;
        const address = document.getElementById('user-address').value;

        try {
            const { error } = await supabaseClient
                .from('orders')
                .insert([{
                    customer_name: name,
                    phone_number: phone,
                    delivery_address: address,
                    total_amount: totalPrice,
                    items: cart
                }]);

            if (error) throw error;
            alert("আপনার অর্ডারটি সফলভাবে সুপা-বেসে জমা হয়েছে!");
            cart = [];
            deliveryForm.reset();
            updateCartUI();
        } catch (error) {
            console.error(error);
            alert(`অর্ডার পাঠানো যায়নি: ${error.message}`);
        }
    });
}

// =========================================================================
// ২. কুপন সিস্টেম (coupon-system.js)
// =========================================================================
(function () {
    let activeCouponData = null;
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
    }, 400);
})();

// =========================================================================
// ৩. অফার ম্যানেজার, প্রোডাক্ট অফার টাইমার ও অটো-এক্সপায়ার
// =========================================================================
(async function () {
    const headers = { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` };

    // ৩.১ প্রোমো ব্যানার ম্যানেজার
    try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/shop_settings?select=*&limit=1`, { headers });
        const result = await res.json();
        if (Array.isArray(result) && result.length > 0) {
            const s = result[0];
            if (s.offer_text) {
                const banner = document.createElement("div");
                banner.style.cssText = "background:#d32f2f; color:#fff; text-align:center; padding:8px; font-weight:bold; font-size:14px;";
                banner.innerText = s.offer_text;
                const headerEl = document.querySelector("header");
                if (headerEl) headerEl.insertAdjacentElement("afterend", banner);
            }
        }
    } catch (e) {}

    // ৩.২ প্রোডাক্ট অফার কাউন্টডাউন টাইমার ও শেষ তারিখ
    try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*`, { headers });
        const products = await res.json();
        if (!Array.isArray(products)) return;

        const expiredIds = new Set();
        const waitForCards = setInterval(() => {
            const buttons = Array.from(document.querySelectorAll("button")).filter(btn => btn.innerText.includes("কার্টে যোগ করুন"));
            if (buttons.length === 0) return;
            clearInterval(waitForCards);

            products.forEach((item) => {
                const productName = (item.name || item.title || item.product_name || '').trim();
                if (!productName) return;

                // অফার শেষ তারিখ ট্যাগ
                if (item.offer_end_date) {
                    const endTimeDate = new Date(item.offer_end_date).getTime();
                    if (endTimeDate <= Date.now() && !expiredIds.has(item.id)) {
                        expiredIds.add(item.id);
                        const regularPrice = item.old_price || item.regular_price || item.original_price || item.price;
                        const updatePayload = { price: regularPrice, offer_end_date: null };
                        if ('old_price' in item) updatePayload.old_price = null;
                        if ('discount' in item) updatePayload.discount = 0;

                        fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${item.id}`, {
                            method: 'PATCH',
                            headers: { ...headers, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
                            body: JSON.stringify(updatePayload)
                        }).then(() => location.reload());
                    } else if (endTimeDate > Date.now()) {
                        const dateStr = new Date(item.offer_end_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                        Array.from(document.querySelectorAll('h2, h3, h4, strong, div')).forEach(el => {
                            if (el.children.length === 0 && el.textContent.trim() === productName && !el.parentElement.querySelector('.p-date-tag')) {
                                const tag = document.createElement('div');
                                tag.className = 'p-date-tag';
                                tag.style.cssText = 'background:#fef2f2; color:#dc2626; border:1px solid #fecaca; font-size:12px; font-weight:bold; padding:3px 8px; border-radius:5px; margin:5px 0; display:inline-block;';
                                tag.textContent = `⏳ অফার শেষ: ${dateStr}`;
                                el.insertAdjacentElement('afterend', tag);
                            }
                        });
                    }
                }

                // লাইভ কাউন্টডাউন টাইমার
                if (item.offer_end_time) {
                    const targetBtn = buttons.find(btn => btn.closest("div")?.innerText.includes(productName));
                    if (targetBtn && !targetBtn.closest("div").querySelector(".custom-offer-timer")) {
                        const timerBox = document.createElement("div");
                        timerBox.className = "custom-offer-timer";
                        timerBox.style.cssText = "background:#d32f2f; color:#fff; font-size:12px; font-weight:bold; padding:4px 6px; border-radius:5px; margin:6px 0; text-align:center;";
                        targetBtn.parentNode.insertBefore(timerBox, targetBtn);

                        const endTime = new Date(item.offer_end_time).getTime();
                        const interval = setInterval(() => {
                            const diff = endTime - Date.now();
                            if (diff <= 0) { clearInterval(interval); timerBox.remove(); return; }
                            const d = Math.floor(diff / 86400000);
                            const h = Math.floor((diff % 86400000) / 3600000);
                            const m = Math.floor((diff % 3600000) / 60000);
                            const s = Math.floor((diff % 60000) / 1000);
                            timerBox.innerText = d > 0 ? `⏳ অফার বাকি: ${d}d ${h}h : ${m}m : ${s}s` : `⏳ অফার বাকি: ${h}h : ${m}m : ${s}s`;
                        }, 1000);
                    }
                }
            });
        }, 500);
    } catch (err) {}
})();

// =========================================================================
// ৪. অর্ডার প্রগ্রেস বার সিস্টেম
// =========================================================================
(function () {
    const STEPS = [
        { label: 'অর্ডার নেওয়া হয়েছে', icon: '📝' },
        { label: 'প্যাকিং চলছে', icon: '📦' },
        { label: 'ডেলিভারির পথে', icon: '🚚' },
        { label: 'সম্পন্ন', icon: '🎉' }
    ];

    function getStepIndex(text) {
        if (text.includes('বাতিল') || text.toLowerCase().includes('cancel')) return -1;
        if (text.includes('সম্পন্ন') || text.includes('ডেলিভারি হয়েছে') || text.toLowerCase().includes('deliver')) return 3;
        if (text.includes('পথে') || text.includes('রওনা') || text.toLowerCase().includes('way') || text.toLowerCase().includes('ship')) return 2;
        if (text.includes('প্যাকিং') || text.includes('নিশ্চিত') || text.includes('প্রস্তুত') || text.toLowerCase().includes('confirm') || text.toLowerCase().includes('pack')) return 1;
        return 0;
    }

    function createProgressBarHTML(stepIdx) {
        if (stepIdx === -1) {
            return `<div style="background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; padding:6px 10px; border-radius:6px; font-size:12px; font-weight:bold; text-align:center; margin:8px 0;">❌ এই অর্ডারটি বাতিল করা হয়েছে</div>`;
        }
        const stepsHTML = STEPS.map((step, idx) => {
            const isDone = idx <= stepIdx;
            const isCurrent = idx === stepIdx;
            return `<div style="flex:1; display:flex; flex-direction:column; align-items:center; position:relative; z-index:2;"><div style="width:26px; height:26px; border-radius:50%; background:${isDone ? '#16a34a' : '#e2e8f0'}; color:${isDone ? '#fff' : '#64748b'}; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; ${isCurrent ? 'box-shadow: 0 0 0 3px #bbf7d0;' : ''}">${isDone ? (idx < stepIdx ? '✓' : step.icon) : (idx + 1)}</div><div style="font-size:10px; color:${isDone ? '#15803d' : '#94a3b8'}; font-weight:${isCurrent ? 'bold' : 'normal'}; text-align:center; margin-top:4px; line-height:1.2;">${step.label}</div></div>`;
        }).join('');

        return `<div style="margin: 10px 0 12px 0; padding: 10px 6px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; position: relative;"><div style="position: absolute; top: 22px; left: 12%; right: 12%; height: 3px; background: #e2e8f0; z-index: 1;"><div style="width: ${(stepIdx / (STEPS.length - 1)) * 100}%; height: 100%; background: #16a34a;"></div></div><div style="display: flex; justify-content: space-between; align-items: flex-start;">${stepsHTML}</div></div>`;
    }

    setInterval(() => {
        document.querySelectorAll('span, b, strong, h4, div').forEach(titleEl => {
            if (titleEl.children.length === 0 && titleEl.textContent.trim().startsWith('অর্ডার #') && !titleEl.dataset.progressDone) {
                titleEl.dataset.progressDone = 'true';
                const cardContainer = titleEl.closest('div[style*="border"], div[class*="order"]') || titleEl.parentElement?.parentElement;
                if (!cardContainer || cardContainer.querySelector('.custom-order-progress')) return;
                const wrapper = document.createElement('div');
                wrapper.className = 'custom-order-progress';
                wrapper.innerHTML = createProgressBarHTML(getStepIndex(titleEl.textContent));
                titleEl.parentElement.insertAdjacentElement('afterend', wrapper);
            }
        });
    }, 500);
})();

// =========================================================================
// ৫. ব্র্যান্ডিং, লাইভ সার্চ, উইশলিস্ট ও টোস্ট নোটিফিকেশন
// =========================================================================
(function () {
    const customStyle = document.createElement('style');
    customStyle.innerHTML = `.cart-container { position: sticky !important; top: 15px !important; align-self: flex-start !important; } @media (max-width: 850px) { .cart-container { position: static !important; } } #kss-search-wrap { display: flex; gap: 8px; margin: 10px 0 14px 0; align-items: center; flex-wrap: wrap; } #kss-live-search { flex: 1; min-width: 220px; padding: 10px 14px; border: 2px solid #16a34a; border-radius: 25px; font-size: 14px; outline: none; background: #fff; color: #111; } #kss-wish-filter-btn { background: #fff1f2; color: #e11d48; border: 1px solid #fda4af; padding: 9px 14px; border-radius: 25px; font-size: 13px; font-weight: bold; cursor: pointer; } #kss-wish-filter-btn.active { background: #e11d48; color: #fff; } .kss-wish-btn { position: absolute; top: 8px; right: 8px; background: rgba(255,255,255,0.92); border: 1px solid #fecdd3; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 14px; z-index: 6; } #kss-toast-container { position: fixed; bottom: 20px; left: 20px; z-index: 99999; display: flex; flex-direction: column; gap: 8px; } .kss-toast { background: #1e293b; color: #fff; padding: 10px 16px; border-radius: 8px; font-size: 13px; font-weight: bold; border-left: 4px solid #22c55e; } .kss-float-wrap { position: fixed; right: 16px; bottom: 72px; display: flex; flex-direction: column; gap: 10px; z-index: 9999; } .kss-float-btn { width: 46px; height: 46px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; text-decoration: none; box-shadow: 0 4px 12px rgba(0,0,0,0.3); font-size: 20px; }`;
    document.head.appendChild(customStyle);

    function showToast(msg) {
        let container = document.getElementById('kss-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'kss-toast-container';
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        toast.className = 'kss-toast';
        toast.innerText = msg;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 2600);
    }

    const floatWrap = document.createElement('div');
    floatWrap.className = 'kss-float-wrap';
    floatWrap.innerHTML = `<a href="https://wa.me" target="_blank" class="kss-float-btn" style="background:#25D366;" title="WhatsApp">💬</a> <a href="tel:+88017178888666" class="kss-float-btn" style="background:#007bff;" title="Call">📞</a>`;
    document.body.appendChild(floatWrap);

    let wishlist = JSON.parse(localStorage.getItem('kss_wishlist') || '[]');
    let showOnlyWishlist = false;

    setInterval(() => {
        const heading = Array.from(document.querySelectorAll('h2, h3')).find(el => el.innerText.includes('আমাদের পণ্যসমূহ'));
        if (heading && !document.getElementById('kss-search-wrap')) {
            const wrap = document.createElement('div');
            wrap.id = 'kss-search-wrap';
            wrap.innerHTML = `<input type="text" id="kss-live-search" placeholder="🔍 পণ্যের নাম লিখে খুঁজুন... (যেমন: চাল, ডাল, তেল, আলু)"> <button type="button" id="kss-wish-filter-btn">❤️ পছন্দের তালিকা (${wishlist.length})</button>`;
            heading.insertAdjacentElement('afterend', wrap);

            const searchInput = document.getElementById('kss-live-search');
            const wishFilterBtn = document.getElementById('kss-wish-filter-btn');

            const filterProducts = () => {
                const q = searchInput.value.trim().toLowerCase();
                const grid = document.querySelector('#product-container');
                if (!grid) return;
                Array.from(grid.children).forEach(card => {
                    const title = (card.querySelector('h3')?.innerText || '').trim().toLowerCase();
                    const matchSearch = !q || card.innerText.toLowerCase().includes(q);
                    const matchWish = !showOnlyWishlist || wishlist.includes(title);
                    card.style.display = (matchSearch && matchWish) ? '' : 'none';
                });
            };

            searchInput.addEventListener('input', filterProducts);
            wishFilterBtn.addEventListener('click', () => {
                showOnlyWishlist = !showOnlyWishlist;
                wishFilterBtn.classList.toggle('active', showOnlyWishlist);
                filterProducts();
            });
        }

        const grid = document.querySelector('#product-container');
        if (grid) {
            Array.from(grid.children).forEach(card => {
                if (card.dataset.kssExtraDone) return;
                const titleEl = card.querySelector('h3');
                if (!titleEl) return;

                card.dataset.kssExtraDone = 'true';
                card.style.position = 'relative';
                const titleKey = titleEl.innerText.trim().toLowerCase();
                const displayTitle = titleEl.innerText.trim();

                const wishBtn = document.createElement('button');
                wishBtn.type = 'button';
                wishBtn.className = 'kss-wish-btn';
                wishBtn.innerText = wishlist.includes(titleKey) ? '❤️' : '🤍';
                wishBtn.onclick = (e) => {
                    e.stopPropagation();
                    if (wishlist.includes(titleKey)) {
                        wishlist = wishlist.filter(item => item !== titleKey);
                        wishBtn.innerText = '🤍';
                        showToast(`💔 "${displayTitle}" পছন্দের তালিকা থেকে সরানো হয়েছে`);
                    } else {
                        wishlist.push(titleKey);
                        wishBtn.innerText = '❤️';
                        showToast(`❤️ "${displayTitle}" পছন্দের তালিকায় যোগ হয়েছে!`);
                    }
                    localStorage.setItem('kss_wishlist', JSON.stringify(wishlist));
                    const fBtn = document.getElementById('kss-wish-filter-btn');
                    if (fBtn) fBtn.innerText = `❤️ পছন্দের তালিকা (${wishlist.length})`;
                };
                card.appendChild(wishBtn);

                const addBtn = card.querySelector('button:not(.kss-wish-btn)');
                if (addBtn) {
                    addBtn.addEventListener('click', () => showToast(`🛒 "${displayTitle}" বাজারের থলিতে যোগ হয়েছে!`));
                }
            });
        }
    }, 500);
})();
