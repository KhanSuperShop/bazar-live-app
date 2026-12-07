// PART 1: মূল সুপাবেস কানেকশন, প্রোডাক্ট লোড, কার্ট ও ব্র্যান্ডিং/ক্যাটাগরি
// =========================================================================
const SUPABASE_URL = 'https://kuecacvhadqzywvkmauo.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const container = document.getElementById('product-container');

let cart = [];
let totalPrice = 0;

async function LoadProducts() {
    if (!container) return;
    const { data: products, error } = await supabase.from('products').select('*');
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
        const safeTitle = product.title.replace(/'/g, "\\'");
        container.innerHTML += `
            <div class="product-card">
                <img src="${product.image_url || 'https://placeholder.com'}" alt="${product.title}">
                <h3>${product.title}</h3>
                <p>${product.description || '(কোনো বিবরণ নেই)'}</p>
                <div class="price">৳${product.price}</div>
                <button onclick="addToCart('${safeTitle}', ${product.price})">কার্টে যোগ করুন</button>
            </div>`;
    });
}
window.addEventListener('DOMContentLoaded', LoadProducts);

window.addToCart = function(productTitle, price) {
    const existingItem = cart.find(item => item.title === productTitle);
    if (existingItem) existingItem.quantity += 1;
    else cart.push({ title: productTitle, price: Number(price), quantity: 1 });
    updateCartUI();
};

window.increaseQuantity = function(productTitle) {
    const item = cart.find(item => item.title === productTitle);
    if (item) { item.quantity += 1; updateCartUI(); }
};

window.decreaseQuantity = function(productTitle) {
    const item = cart.find(item => item.title === productTitle);
    if (item) {
        item.quantity -= 1;
        if (item.quantity <= 0) { removeFromCart(productTitle); return; }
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
            </div>`;
    });
    cartHtml += `</div>`;
    cartStatus.innerHTML = cartHtml;
    totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalPriceSpan.innerText = totalPrice;
}

document.getElementById('delivery-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (cart.length === 0) return alert("আপনার কার্ট খালি! দয়া করে পণ্য যোগ করুন।");
    const name = document.getElementById('user-name').value;
    const phone = document.getElementById('user-phone').value;
    const address = document.getElementById('user-address').value;

    try {
        const { error } = await supabase.from('orders').insert([{
            customer_name: name,
            phone_number: phone,
            delivery_address: address,
            total_amount: totalPrice,
            items: cart
        }]);
        if (error) throw error;
        alert("আপনার অর্ডারটি সফলভাবে সুপা-বেসে জমা হয়েছে!");
        cart = [];
        document.getElementById('delivery-form').reset();
        updateCartUI();
    } catch (error) {
        alert(`অর্ডার পাঠানো যায়নি: ${error.message}`);
    }
});
// =========================================================================
// PART 2: শপ ব্র্যান্ডিং, ডেলিভারি চার্জ, ডিসকাউন্ট ব্যাজ, ক্যাটাগরি ও ডার্ক মোড
// =========================================================================
(function() {
    const SB_URL = 'https://kuecacvhadqzywvkmauo.supabase.co'; 
    const SB_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';

    async function applyShopSettings() {
        try {
            const res = await fetch(SB_URL + '/rest/v1/shop_settings?select=*', {
                headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY }
            });
            const data = await res.json();
            if (!Array.isArray(data) || data.length === 0) return;

            const s = data[0];
            const shopName = s.shop_name || s.name || 'খান সুপার শপ';
            const shopPhone = s.phone || s.shop_phone || s.mobile || '';
            const shopAddress = s.address || s.shop_address || '';
            const bannerText = s.banner_text || s.offer_text || s.notice || '';

            document.title = shopName;

            const headerEl = document.querySelector('header h1, header .logo, header');
            if (headerEl) {
                const h1 = headerEl.querySelector('h1');
                if (h1) h1.innerText = shopName;
                else if (headerEl.children.length === 0) headerEl.innerText = shopName;

                if ((shopAddress || shopPhone) && !document.getElementById('dynamic-shop-contact')) {
                    const contactDiv = document.createElement('div');
                    contactDiv.id = 'dynamic-shop-contact';
                    contactDiv.style.cssText = 'font-size: 13px; font-weight: normal; margin-top: 4px; opacity: 0.9;';
                    contactDiv.innerText = [shopAddress, shopPhone ? '📞 ' + shopPhone : ''].filter(Boolean).join('  |  ');
                    headerEl.appendChild(contactDiv);
                }
            }

            if (bannerText && bannerText.trim() !== '') {
                let bannerBar = document.getElementById('dynamic-offer-banner');
                if (!bannerBar) {
                    bannerBar = document.createElement('div');
                    bannerBar.id = 'dynamic-offer-banner';
                    bannerBar.style.cssText = 'background: #dc2626; color: #fff; padding: 8px 15px; text-align: center; font-weight: bold; font-size: 15px;';
                    const header = document.querySelector('header');
                    if (header && header.nextSibling) header.parentNode.insertBefore(bannerBar, header.nextSibling);
                    else document.body.prepend(bannerBar);
                }
                bannerBar.innerHTML = '<marquee behavior="scroll" direction="left" scrollamount="5">🎉 ' + bannerText + '</marquee>';
            }

            if (s.delivery_charge !== undefined) shopDeliveryCharge = Number(s.delivery_charge);
            if (s.free_delivery_limit !== undefined) shopFreeLimit = Number(s.free_delivery_limit);
        } catch (err) {}
    }

    let shopDeliveryCharge = 30;
    let shopFreeLimit = 1000;

    function updateDeliveryUI() {
        const totalEl = document.getElementById('total-price');
        if (!totalEl) return;

        const bnToEn = totalEl.innerText.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
        const subTotal = Number(bnToEn.replace(/[^\d.]/g, '')) || 0;
        const isEn = window.KSS_LANG_MODE === 'en';

        let infoBox = document.getElementById('delivery-charge-info');
        if (!infoBox) {
            infoBox = document.createElement('div');
            infoBox.id = 'delivery-charge-info';
            infoBox.style.cssText = 'margin: 8px 0; padding: 8px 10px; background: #f0fdf4; border: 1px dashed #16a34a; border-radius: 5px; font-size: 13px; color: #166534;';
            totalEl.parentElement.insertAdjacentElement('afterend', infoBox);
        }

        let newHTML = '';
        if (subTotal === 0) {
            newHTML = isEn
                ? `🚚 Delivery Charge: <b>৳${shopDeliveryCharge}</b> (Free on <b>৳${shopFreeLimit}+</b> orders!)`
                : `🚚 ডেলিভারি চার্জ: <b>৳${shopDeliveryCharge}</b> (৳${shopFreeLimit}+ অর্ডারে <b>ফ্রি!</b>)`;
        } else if (subTotal >= shopFreeLimit) {
            newHTML = isEn
                ? `🎉 Congrats! You got <b>FREE Delivery!</b><br>Total Payable: <b>৳${subTotal} Tk</b>`
                : `🎉 অভিনন্দন! আপনি <b>ফ্রি ডেলিভারি</b> পেয়েছেন!<br>সর্বমোট পরিশোধযোগ্য: <b>৳${subTotal} টাকা</b>`;
        } else {
            const needMore = shopFreeLimit - subTotal;
            const grandTotal = subTotal + shopDeliveryCharge;
            newHTML = isEn
                ? `🚚 Delivery Charge: <b>৳${shopDeliveryCharge}</b> (Add ৳${needMore} more for Free Delivery!)<br>💰 <b>Grand Total (with Delivery): ৳${grandTotal} Tk</b>`
                : `🚚 ডেলিভারি চার্জ: <b>৳${shopDeliveryCharge}</b> (আরও ৳${needMore} কিনলে ডেলিভারি ফ্রি!)<br>💰 <b>ডেলিভারিসহ মোট বিল: ৳${grandTotal} টাকা</b>`;
        }

        if (infoBox.innerHTML !== newHTML) infoBox.innerHTML = newHTML;
    }

    let outOfStockTitles = [];
    let discountProductsMap = {};

    async function loadProductStatuses() {
        try {
            const res = await fetch(SB_URL + '/rest/v1/products?select=title,price,old_price,in_stock', {
                headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY }
            });
            const data = await res.json();
            if (Array.isArray(data)) {
                outOfStockTitles = data.filter(p => p.in_stock === false).map(p => p.title.trim().toLowerCase());
                data.forEach(p => {
                    if (p.old_price && Number(p.old_price) > Number(p.price)) {
                        discountProductsMap[p.title.trim().toLowerCase()] = { price: p.price, old_price: p.old_price };
                    }
                });
            }
        } catch (e) {}
    }

    function applyProductBadges() {
        document.querySelectorAll('button').forEach(btn => {
            if (btn.innerText.includes('কার্টে যোগ করুন') || btn.innerText.includes('স্টক শেষ')) {
                const card = btn.parentElement;
                if (!card) return;
                const cardText = card.innerText.toLowerCase();

                if (outOfStockTitles.some(title => cardText.includes(title))) {
                    btn.disabled = true;
                    btn.innerText = '❌ স্টক শেষ';
                    btn.style.backgroundColor = '#dc2626';
                    btn.style.cursor = 'not-allowed';
                }

                if (!card.dataset.discountApplied) {
                    const headingText = (card.querySelector('h3, h4')?.innerText || cardText).trim().toLowerCase();
                    for (const [title, info] of Object.entries(discountProductsMap)) {
                        if (headingText.includes(title) || cardText.includes(title)) {
                            const oldP = Number(info.old_price);
                            const newP = Number(info.price);
                            const percentOff = Math.round(((oldP - newP) / oldP) * 100);

                            card.style.position = 'relative';
                            if (percentOff > 0 && !card.querySelector('.offer-percent-badge')) {
                                const badge = document.createElement('div');
                                badge.className = 'offer-percent-badge';
                                badge.innerText = `🔥 ${percentOff}% ছাড়`;
                                badge.style.cssText = 'position: absolute; top: 8px; left: 8px; background: #dc2626; color: #fff; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 4px; box-shadow: 0 2px 6px rgba(0,0,0,0.25); z-index: 5;';
                                card.appendChild(badge);
                            }

                            const priceEl = Array.from(card.querySelectorAll('p, span, div, h4, strong, b')).find(el => el.children.length === 0 && el.innerText.includes('৳'));
                            if (priceEl) {
                                priceEl.innerHTML = `<del style="color:#888; font-size:13px; margin-right:6px;">৳${oldP}</del><span style="color:#dc2626; font-weight:bold; font-size:16px;">৳${newP}</span>`;
                            }
                            card.dataset.discountApplied = 'true';
                            break;
                        }
                    }
                }
            }
        });
    }

    const gridStyle = document.createElement('style');
    gridStyle.innerHTML = `
        @media (min-width: 900px) {
            #product-list, .product-grid, .products-grid { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 12px !important; }
            #product-list > div, .product-grid > div, .products-grid > div { padding: 10px !important; width: 100% !important; box-sizing: border-box !important; }
            #product-list img, .product-grid img, .products-grid img { height: 110px !important; object-fit: cover !important; }
            #product-list h3, .product-grid h3, .products-grid h3 { font-size: 14px !important; margin: 6px 0 4px 0 !important; }
            #product-list p, .product-grid p, .products-grid p { font-size: 12px !important; margin: 0 0 6px 0 !important; }
            #product-list button, .product-grid button, .products-grid button { padding: 6px 8px !important; font-size: 12px !important; }
        }
    `;
    document.head.appendChild(gridStyle);

    function setupCategoryFilters() {
        const heading = Array.from(document.querySelectorAll('h2, h3')).find(el => el.innerText.includes('আমাদের পণ্যসমূহ'));
        if (!heading || document.getElementById('smart-category-bar')) return;

        const mainCategories = [
            { label: '🌾 চাল ও ডাল', keywords: ['চাল', 'ডাল', 'মসুর', 'খেসারি', 'মুগ', 'ছোলা'] },
            { label: '🛢️ তেল ও মসলা', keywords: ['তেল', 'সয়াবিন', 'সরিষা', 'লবণ', 'চিনি', 'হলুদ', 'মরিচ', 'মসলা', 'জিরা'] },
            { label: '🥖 আটা, ময়দা ও সুজি', keywords: ['আটা', 'ময়দা', 'ময়দা', 'সুজি', 'বিস্কুট', 'সেমাই'] },
            { label: '🧅 কাঁচাবাজার', keywords: ['পেঁয়াজ', 'পেঁয়াজ', 'রসুন', 'আদা', 'আলু', 'সবজি', 'টমেটো', 'কাঁচা'] }
        ];

        const allButtons = [{ label: '🛒 সব পণ্য', type: 'all' }, ...mainCategories.map(c => ({ ...c, type: 'normal' })), { label: '📦 অন্যান্য', type: 'others' }];
        const bar = document.createElement('div');
        bar.id = 'smart-category-bar';
        bar.style.cssText = 'display: flex; gap: 8px; flex-wrap: wrap; margin: 12px 0 18px 0;';

        allButtons.forEach((cat, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.innerText = cat.label;
            btn.style.cssText = index === 0
                ? 'background: #16a34a; color: white; border: 1px solid #16a34a; padding: 7px 14px; border-radius: 20px; font-size: 13px; font-weight: bold; cursor: pointer;'
                : 'background: #fff; color: #333; border: 1px solid #ccc; padding: 7px 14px; border-radius: 20px; font-size: 13px; font-weight: 600; cursor: pointer;';

            btn.onclick = function() {
                bar.querySelectorAll('button').forEach(b => { b.style.background = '#fff'; b.style.color = '#333'; b.style.borderColor = '#ccc'; });
                btn.style.background = '#16a34a'; btn.style.color = 'white'; btn.style.borderColor = '#16a34a';
                const productGrid = document.querySelector('#product-list, .product-grid, .products-grid');
                if (!productGrid) return;

                Array.from(productGrid.children).forEach(card => {
                    const text = card.innerText.toLowerCase();
                    if (cat.type === 'all') card.style.display = '';
                    else if (cat.type === 'normal') card.style.display = cat.keywords.some(kw => text.includes(kw)) ? '' : 'none';
                    else if (cat.type === 'others') {
                        const inAnyMain = mainCategories.some(mc => mc.keywords.some(kw => text.includes(kw)));
                        card.style.display = !inAnyMain ? '' : 'none';
                    }
                });
            };
            bar.appendChild(btn);
        });
        heading.insertAdjacentElement('afterend', bar);
    }

    function setupMyOrdersButton() {
        const header = document.querySelector('header');
        if (!header || document.getElementById('my-orders-btn')) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'my-orders-btn';
        btn.innerHTML = '📋 আমার অর্ডার';
        btn.style.cssText = 'margin-top: 8px; background: #fff; color: #16a34a; border: none; padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: bold; cursor: pointer; box-shadow: 0 2px 5px rgba(0,0,0,0.15);';

        btn.onclick = async function() {
            const phone = prompt("আপনার অর্ডার দেখতে মোবাইল নাম্বারটি লিখুন:");
            if (!phone || !phone.trim()) return;
            try {
                const res = await fetch(`${SB_URL}/rest/v1/orders?phone_number=eq.${encodeURIComponent(phone.trim())}&select=*`, {
                    headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY }
                });
                const orders = await res.json();
                if (!Array.isArray(orders) || orders.length === 0) return alert("এই নাম্বারে কোনো অর্ডার খুঁজে পাওয়া যায়নি!");

                document.getElementById('my-orders-modal')?.remove();
                const modal = document.createElement('div');
                modal.id = 'my-orders-modal';
                modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); display:flex; align-items:center; justify-content:center; z-index:9999; padding:15px;';

                const ordersHtml = orders.reverse().map(o => {
                    const date = o.created_at ? new Date(o.created_at).toLocaleDateString('bn-BD') : '';
                    const items = Array.isArray(o.items) ? o.items.map(i => `${i.title} (${i.quantity}টি)`).join(', ') : '';
                    const isPending = !o.status || o.status.toLowerCase() === 'pending';

                    return `
                        <div style="background:#f9fafb; border:1px solid #ddd; border-left:4px solid ${isPending ? '#f59e0b' : '#16a34a'}; padding:12px; border-radius:6px; margin-bottom:10px; text-align:left; font-size:13px;">
                            <div style="display:flex; justify-content:space-between; font-weight:bold; color:#333;">
                                <span>অর্ডার #${o.id} (${isPending ? '⏳ অপেক্ষমাণ' : '✅ সম্পন্ন'})</span>
                                <span style="color:#666;">${date}</span>
                            </div>
                            <div style="margin:5px 0; color:#16a34a; font-weight:500;">${items}</div>
                            <div style="font-size:12px; color:#555; margin-bottom:4px;">📍 ঠিকানা: ${o.delivery_address || o.address || ''}</div>
                            <div style="font-weight:bold; color:#dc2626; margin-bottom:8px;">মোট বিল: ৳${o.total_amount} টাকা</div>
                        </div>`;
                }).join('');

                modal.innerHTML = `
                    <div style="background:#fff; max-width:430px; width:100%; max-height:80vh; overflow-y:auto; padding:20px; border-radius:10px; box-shadow:0 10px 25px rgba(0,0,0,0.2);">
                        <h3 style="margin-top:0; color:#16a34a; border-bottom:2px solid #16a34a; padding-bottom:8px;">📋 আপনার পূর্ববর্তী অর্ডারসমূহ</h3>
                        ${ordersHtml}
                        <button type="button" onclick="document.getElementById('my-orders-modal').remove()" style="width:100%; background:#374151; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer;">বন্ধ করুন</button>
                    </div>`;
                document.body.appendChild(modal);
            } catch (e) { alert("অর্ডার লোড করতে সমস্যা হয়েছে!"); }
        };
        header.appendChild(btn);
    }

    function setupExtraEnhancements() {
        const header = document.querySelector('header');
        if (!header) return;

        if (!document.getElementById('shop-live-status')) {
            const bdTime = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
            const hour = bdTime.getHours();
            const isOpen = hour >= 8 && hour < 22;
            const statusBadge = document.createElement('div');
            statusBadge.id = 'shop-live-status';
            statusBadge.style.cssText = 'display: inline-block; margin-top: 8px; margin-left: 8px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; background: rgba(0,0,0,0.25); color: #fff;';
            statusBadge.innerHTML = isOpen ? '🟢 দোকান এখন খোলা (দ্রুত ডেলিভারি চলছে)' : '🔴 এখন বন্ধ (সকাল ৮টায় ডেলিভারি শুরু)';
            header.appendChild(statusBadge);
        }

        if (!document.getElementById('dark-mode-toggle')) {
            const darkStyle = document.createElement('style');
            darkStyle.innerHTML = `body.dark-theme { background-color: #121212 !important; color: #e5e7eb !important; } body.dark-theme main > div > div, body.dark-theme .cart-container, body.dark-theme div[style*="background"], body.dark-theme #product-list > div, body.dark-theme .product-grid > div { background-color: #1e1e1e !important; color: #f3f4f6 !important; border-color: #333 !important; } body.dark-theme h2, body.dark-theme h3, body.dark-theme label, body.dark-theme p, body.dark-theme span { color: #f3f4f6 !important; } body.dark-theme input, body.dark-theme textarea { background-color: #2a2a2a !important; color: #ffffff !important; border-color: #555 !important; } body.dark-theme #delivery-charge-info { background-color: #143322 !important; color: #86efac !important; }`;
            document.head.appendChild(darkStyle);

            const darkBtn = document.createElement('button');
            darkBtn.type = 'button';
            darkBtn.id = 'dark-mode-toggle';
            darkBtn.innerHTML = '🌙 ডার্ক মোড';
            darkBtn.style.cssText = 'margin-top: 8px; margin-left: 8px; background: #1f2937; color: #fff; border: 1px solid rgba(255,255,255,0.3); padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; cursor: pointer;';
            darkBtn.onclick = function() {
                document.body.classList.toggle('dark-theme');
                const isDark = document.body.classList.contains('dark-theme');
                darkBtn.innerHTML = isDark ? '☀️ লাইট মোড' : '🌙 ডার্ক মোড';
                darkBtn.style.background = isDark ? '#f59e0b' : '#1f2937';
                darkBtn.style.color = isDark ? '#000' : '#fff';
            };
            header.appendChild(darkBtn);
        }

        if (!document.getElementById('back-to-top-btn')) {
            const topBtn = document.createElement('button');
            topBtn.type = 'button';
            topBtn.id = 'back-to-top-btn';
            topBtn.innerHTML = '⬆️';
            topBtn.style.cssText = 'display: none; position: fixed; bottom: 25px; right: 25px; width: 45px; height: 45px; border-radius: 50%; background: #16a34a; color: white; border: none; font-size: 20px; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.3); z-index: 999;';
            topBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
            document.body.appendChild(topBtn);
            window.addEventListener('scroll', () => { topBtn.style.display = window.scrollY > 300 ? 'block' : 'none'; });
        }
    }

    function setupProductQuickView() {
        const productGrid = document.querySelector('#product-list, .product-grid, .products-grid');
        if (!productGrid) return;

        Array.from(productGrid.children).forEach(card => {
            const img = card.querySelector('img');
            if (!img || img.dataset.quickViewBound) return;
            img.style.cursor = 'zoom-in';
            img.dataset.quickViewBound = 'true';

            img.onclick = function() {
                const title = card.querySelector('h3, h4')?.innerText || 'পণ্যের বিবরণ';
                const desc = card.querySelector('p')?.innerText || 'তাজা ও মানসম্মত পণ্য।';
                const addBtn = card.querySelector('button:not(.kss-wish-btn)');
                const isOutOfStock = addBtn && addBtn.disabled;
                const priceMatch = card.innerText.match(/৳\s*\d+/g);
                const priceText = priceMatch ? priceMatch[priceMatch.length - 1] : '';

                const modal = document.createElement('div');
                modal.id = 'product-quickview-modal';
                modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.65); display:flex; align-items:center; justify-content:center; z-index:9999; padding:15px;';
                modal.innerHTML = '<div style="background:#fff; max-width:380px; width:100%; padding:20px; border-radius:12px; text-align:center; box-shadow:0 10px 30px rgba(0,0,0,0.25); position:relative;">'
                    + '<button type="button" onclick="document.getElementById(\'product-quickview-modal\').remove()" style="position:absolute; top:10px; right:12px; background:#f3f4f6; border:none; width:30px; height:30px; border-radius:50%; font-size:16px; cursor:pointer; font-weight:bold;">✕</button>'
                    + '<img src="' + img.src + '" style="width:100%; max-height:240px; object-fit:contain; border-radius:8px; margin-bottom:12px; background:#f9fafb; padding:5px;">'
                    + '<h3 style="margin:0 0 6px 0; color:#1f2937; font-size:20px;">' + title + '</h3>'
                    + '<p style="margin:0 0 12px 0; color:#6b7280; font-size:14px; line-height:1.5;">' + desc + '</p>'
                    + '<div style="font-size:22px; font-weight:bold; color:#16a34a; margin-bottom:15px;">' + priceText + '</div>'
                    + '<button type="button" id="qv-add-btn" ' + (isOutOfStock ? 'disabled' : '') + ' style="width:100%; background:' + (isOutOfStock ? '#dc2626' : '#16a34a') + '; color:#fff; border:none; padding:12px; border-radius:6px; font-size:16px; font-weight:bold; cursor:' + (isOutOfStock ? 'not-allowed' : 'pointer') + ';">'
                    + (isOutOfStock ? '❌ স্টক শেষ' : '🛒 কার্টে যোগ করুন')
                    + '</button></div>';
                document.body.appendChild(modal);

                const qvBtn = document.getElementById('qv-add-btn');
                if (qvBtn && !isOutOfStock && addBtn) qvBtn.onclick = () => { addBtn.click(); modal.remove(); };
                modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
            };
        });
    }

    window.addEventListener('DOMContentLoaded', async () => {
        await applyShopSettings();
        await loadProductStatuses();
        setupCategoryFilters();
        setupMyOrdersButton();
        setupExtraEnhancements();
        updateDeliveryUI();
        applyProductBadges();

        setInterval(() => {
            updateDeliveryUI();
            applyProductBadges();
            setupProductQuickView();
        }, 900);
    });
})();
// =========================================================================
// PART 3: কুপন সিস্টেম, অফার ম্যানেজার, প্রোডাক্ট অফার টাইমার, অটো-এক্সপায়ার ও অর্ডার প্রগ্রেস বার
// =========================================================================
(function () {
    const SB_URL = 'https://kuecacvhadqzywvkmauo.supabase.co';
    const SB_KEY = 'sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI';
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
        couponBox.innerHTML = '<div style="font-size: 12px; font-weight: bold; color: #5b21b6; margin-bottom: 6px;">🎟️ প্রোমো কোড / কুপন আছে?</div>'
            + '<div id="available-coupons-list" style="display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px;"></div>'
            + '<div style="display: flex; gap: 6px;">'
            + '<input type="text" id="user-coupon-input" placeholder="কুপন কোড লিখুন..." style="flex: 1; padding: 7px 10px; border: 1px solid #c4b5fd; border-radius: 6px; font-size: 13px; text-transform: uppercase; color: #1e293b; min-width: 0;">'
            + '<button type="button" id="apply-coupon-btn" style="background: #7c3aed; color: #fff; border: none; padding: 0 12px; border-radius: 6px; font-weight: bold; font-size: 13px; cursor: pointer;">Apply</button>'
            + '</div><div id="coupon-feedback" style="font-size: 12px; margin-top: 6px; font-weight: bold;"></div>';
        cartHeading.insertAdjacentElement('afterend', couponBox);

        const inputEl = document.getElementById('user-coupon-input');
        const applyBtn = document.getElementById('apply-coupon-btn');
        const feedbackEl = document.getElementById('coupon-feedback');
        const availListEl = document.getElementById('available-coupons-list');

        try {
            const activeRes = await originalFetch(SB_URL + '/rest/v1/coupons?is_active=eq.true&select=*&order=id.desc', {
                headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY }
            });
            const activeCoupons = await activeRes.json();
            if (Array.isArray(activeCoupons) && activeCoupons.length > 0) {
                availListEl.innerHTML = activeCoupons.map(c => {
                    const discLabel = c.discount_type === 'percent' ? (c.discount_value + '% ছাড়') : ('৳' + c.discount_value + ' ছাড়');
                    return '<span class="clickable-coupon-tag" data-code="' + c.code + '" style="background: #ede9fe; color: #6d28d9; border: 1px solid #c4b5fd; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; cursor: pointer;">🏷️ ' + c.code + ' (' + discLabel + ', সর্বনিম্ন ৳' + c.min_order + ')</span>';
                }).join('');

                availListEl.querySelectorAll('.clickable-coupon-tag').forEach(tag => {
                    tag.addEventListener('click', () => { inputEl.value = tag.dataset.code; applyBtn.click(); });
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

            const res = await originalFetch(SB_URL + '/rest/v1/coupons?code=eq.' + code + '&is_active=eq.true&limit=1', {
                headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY }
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
                feedbackEl.textContent = '❌ এই কুপনের জন্য সর্বনিম্ন ৳' + cp.min_order + ' টাকার বাজার করতে হবে!';
                return;
            }

            const discountAmount = cp.discount_type === 'percent'
                ? Math.round((currentTotal * Number(cp.discount_value)) / 100)
                : Number(cp.discount_value);

            const finalPayable = Math.max(0, currentTotal - discountAmount);
            activeCouponData = { code: cp.code, discount: discountAmount, finalPayable, originalTotal: currentTotal };

            feedbackEl.style.color = '#16a34a';
            feedbackEl.innerHTML = '✅ কুপন সফল! ছাড়: ৳' + discountAmount + ' | <span style="color:#dc2626; font-size:13px;">নতুন পরিশোধযোগ্য: ৳' + finalPayable + '</span>';
        });
    }, 400);

    // অফার ব্যানার, কাউন্টডাউন টাইমার ও অটো-এক্সপায়ার দাম
    (async function () {
        const headers = { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY };
        try {
            const res = await fetch(SB_URL + '/rest/v1/products?select=*', { headers });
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

                    if (item.offer_end_date) {
                        const endTimeDate = new Date(item.offer_end_date).getTime();
                        if (endTimeDate <= Date.now() && !expiredIds.has(item.id)) {
                            expiredIds.add(item.id);
                            const regularPrice = item.old_price || item.regular_price || item.original_price || item.price;
                            const updatePayload = { price: regularPrice, offer_end_date: null };
                            if ('old_price' in item) updatePayload.old_price = null;
                            if ('discount' in item) updatePayload.discount = 0;

                            fetch(SB_URL + '/rest/v1/products?id=eq.' + item.id, {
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
                                    tag.textContent = '⏳ অফার শেষ: ' + dateStr;
                                    el.insertAdjacentElement('afterend', tag);
                                }
                            });
                        }
                    }

                    if (item.offer_end_time) {
                        const targetBtn = buttons.find(btn => btn.closest("div") && btn.closest("div").innerText.includes(productName));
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
                                timerBox.innerText = d > 0 ? ('⏳ অফার বাকি: ' + d + 'd ' + h + 'h : ' + m + 'm : ' + s + 's') : ('⏳ অফার বাকি: ' + h + 'h : ' + m + 'm : ' + s + 's');
                            }, 1000);
                        }
                    }
                });
            }, 500);
        } catch (err) {}
    })();

    // অর্ডার প্রগ্রেস বার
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
        if (stepIdx === -1) return '<div style="background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; padding:6px 10px; border-radius:6px; font-size:12px; font-weight:bold; text-align:center; margin:8px 0;">❌ এই অর্ডারটি বাতিল করা হয়েছে</div>';
        const stepsHTML = STEPS.map((step, idx) => {
            const isDone = idx <= stepIdx;
            const isCurrent = idx === stepIdx;
            return '<div style="flex:1; display:flex; flex-direction:column; align-items:center; position:relative; z-index:2;">'
                + '<div style="width:26px; height:26px; border-radius:50%; background:' + (isDone ? '#16a34a' : '#e2e8f0') + '; color:' + (isDone ? '#fff' : '#64748b') + '; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; ' + (isCurrent ? 'box-shadow: 0 0 0 3px #bbf7d0;' : '') + '">'
                + (isDone ? (idx < stepIdx ? '✓' : step.icon) : (idx + 1)) + '</div>'
                + '<div style="font-size:10px; color:' + (isDone ? '#15803d' : '#94a3b8') + '; font-weight:' + (isCurrent ? 'bold' : 'normal') + '; text-align:center; margin-top:4px; line-height:1.2;">' + step.label + '</div></div>';
        }).join('');

        return '<div style="margin: 10px 0 12px 0; padding: 10px 6px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; position: relative;">'
            + '<div style="position: absolute; top: 22px; left: 12%; right: 12%; height: 3px; background: #e2e8f0; z-index: 1;">'
            + '<div style="width: ' + ((stepIdx / (STEPS.length - 1)) * 100) + '%; height: 100%; background: #16a34a;"></div></div>'
            + '<div style="display: flex; justify-content: space-between; align-items: flex-start;">' + stepsHTML + '</div></div>';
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
// PART 4A: অর্ডার এডিট ও বাতিল পপ-আপ সিস্টেম
// =========================================================================
(function () {
    const URL = "https://kuecacvhadqzywvkmauo.supabase.co";
    const KEY = "sb_publishable_ijrPXf2ssOl-5usaMmSNgw_VNpkJkpI";
    const headers = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };

    const modalHTML = '<div id="custom-order-edit-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.75); z-index:999999; justify-content:center; align-items:center; font-family:sans-serif;">'
        + '<div style="background:#fff; width:92%; max-width:430px; border-radius:10px; padding:18px; box-shadow:0 5px 20px rgba(0,0,0,0.3); max-height:88vh; overflow-y:auto; color:#333;">'
        + '<h3 style="margin-top:0; color:#2e7d32; border-bottom:1px solid #eee; padding-bottom:10px;">✏️ অর্ডার #<span id="edit-order-id"></span> এডিট করুন</h3>'
        + '<div style="background:#e8f5e9; padding:10px; border-radius:6px; margin-bottom:12px; border:1px solid #c8e6c9;">'
        + '<label style="display:block; font-weight:bold; font-size:12px; color:#2e7d32; margin-bottom:5px;">➕ অর্ডারে নতুন পণ্য যোগ করুন:</label>'
        + '<div style="display:flex; gap:6px;"><select id="edit-new-product-select" style="flex:1; padding:7px; border:1px solid #ccc; border-radius:5px; font-size:13px; background:#fff;"><option value="">পণ্য লোড হচ্ছে...</option></select>'
        + '<button type="button" id="add-new-item-to-order-btn" style="background:#2e7d32; color:#fff; border:none; padding:7px 12px; border-radius:5px; font-weight:bold; cursor:pointer; font-size:13px; white-space:nowrap;">+ যোগ করুন</button></div></div>'
        + '<div id="edit-items-list" style="margin-bottom:15px;"></div>'
        + '<div style="margin-bottom:12px;"><label style="display:block; font-weight:bold; font-size:13px; margin-bottom:4px;">ডেলিভারি ঠিকানা:</label>'
        + '<textarea id="edit-order-address" rows="2" style="width:100%; padding:8px; border:1px solid #ccc; border-radius:6px; box-sizing:border-box;"></textarea></div>'
        + '<div style="background:#f8f9fa; padding:10px; border-radius:6px; margin-bottom:15px; font-size:14px;">'
        + '<div style="display:flex; justify-content:space-between; font-weight:bold; color:#d32f2f; font-size:16px;"><span>নতুন সর্বমোট বিল:</span><span>৳<span id="edit-order-total">0</span> টাকা</span></div>'
        + '<small style="color:#666; font-size:11px;">* ১০০০+ টাকার অর্ডারে ডেলিভারি চার্জ ফ্রি (নাহলে ৳৩০)</small></div>'
        + '<div style="display:flex; gap:8px; margin-bottom:8px;">'
        + '<button id="save-edited-order-btn" style="flex:1; background:#2e7d32; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; font-size:14px;">✅ আপডেট করুন</button>'
        + '<button id="cancel-edit-order-btn" style="flex:1; background:#6c757d; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; font-size:14px;">বন্ধ করুন</button></div>'
        + '<button type="button" id="delete-cancel-order-btn" style="width:100%; background:#ffebee; color:#c62828; border:1px solid #ef9a9a; padding:9px; border-radius:6px; font-weight:bold; cursor:pointer; font-size:13px;">❌ অর্ডারটি সম্পূর্ণ বাতিল করুন</button>'
        + '</div></div>';
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    let currentOrder = null, currentItems = [], allShopProducts = [];

    setInterval(() => {
        document.querySelectorAll('div, p, h4, h5, span, strong, b').forEach(async (el) => {
            if (el.children.length === 0 && /অর্ডার\s*#\d+/.test(el.textContent)) {
                let card = el.closest('div[style*="border"]') || el.parentElement.parentElement || el.parentElement;
                if (!card || card.dataset.editChecked) return;
                const orderId = el.textContent.split('#').pop().replace(/\D/g, '');
                if (orderId) {
                    card.dataset.editChecked = "true";
                    try {
                        const res = await fetch(URL + '/rest/v1/orders?id=eq.' + orderId + '&select=status', { headers });
                        if (res.ok) {
                            const rows = await res.json();
                            const orderRow = rows.shift();
                            if (orderRow && orderRow.status === 'pending') {
                                if (el.innerHTML.includes('সম্পন্ন')) el.innerHTML = el.innerHTML.replace('✅ সম্পন্ন', '⏳ অপেক্ষমাণ').replace('সম্পন্ন', 'অপেক্ষমাণ');
                                const editBtn = document.createElement('button');
                                editBtn.type = 'button';
                                editBtn.innerHTML = '✏️ অর্ডার এডিট / বাতিল করুন';
                                editBtn.style.cssText = 'background:#ff9800; color:#fff; border:none; padding:6px 12px; border-radius:5px; font-size:12px; font-weight:bold; cursor:pointer; margin-top:8px; display:block; width:100%;';
                                editBtn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openEditModal(orderId); };
                                card.appendChild(editBtn);
                            } else if (orderRow && orderRow.status === 'cancelled') {
                                if (el.innerHTML.includes('সম্পন্ন')) el.innerHTML = el.innerHTML.replace('✅ সম্পন্ন', '❌ বাতিলকৃত').replace('সম্পন্ন', 'বাতিলকৃত');
                            }
                        }
                    } catch (err) {}
                }
            }
        });
    }, 600);

    async function loadProductsDropdown() {
        const selectEl = document.getElementById('edit-new-product-select');
        if (allShopProducts.length > 0) return;
        try {
            const res = await fetch(URL + '/rest/v1/products?select=*', { headers });
            if (res.ok) {
                allShopProducts = await res.json();
                selectEl.innerHTML = '<option value="">-- পণ্য নির্বাচন করুন --</option>';
                allShopProducts.forEach((p, idx) => {
                    const opt = document.createElement('option');
                    opt.value = idx;
                    opt.textContent = (p.title || p.name || 'পণ্য') + ' (৳' + (p.price || 0) + ')';
                    selectEl.appendChild(opt);
                });
            }
        } catch (e) { selectEl.innerHTML = '<option value="">পণ্য লোড হয়নি</option>'; }
    }

    document.getElementById('add-new-item-to-order-btn').onclick = function () {
        const selectEl = document.getElementById('edit-new-product-select');
        if (selectEl.value === '') return alert('দয়া করে তালিকা থেকে একটি পণ্য সিলেক্ট করুন।');
        const selectedProd = allShopProducts[Number(selectEl.value)];
        const pTitle = selectedProd.title || selectedProd.name;
        const pPrice = Number(selectedProd.price);
        const existingIndex = currentItems.findIndex(item => item.title === pTitle);
        if (existingIndex !== -1) currentItems[existingIndex].quantity += 1;
        else currentItems.push({ id: selectedProd.id, title: pTitle, price: pPrice, quantity: 1 });
        selectEl.value = '';
        renderEditItems();
    };

    async function openEditModal(orderId) {
        try {
            loadProductsDropdown();
            const response = await fetch(URL + '/rest/v1/orders?id=eq.' + orderId + '&select=*', { headers });
            if (!response.ok) return alert('অর্ডারের তথ্য লোড করা যায়নি!');
            const result = await response.json();
            const data = result.shift();
            if (!data || data.status !== 'pending') return alert('এই অর্ডারটি আর এডিট বা বাতিল করা যাবে না।');
            currentOrder = data;
            currentItems = Array.isArray(data.items) ? JSON.parse(JSON.stringify(data.items)) : [];
            document.getElementById('edit-order-id').innerText = data.id;
            document.getElementById('edit-order-address').value = data.delivery_address || '';
            renderEditItems();
            document.getElementById('custom-order-edit-modal').style.display = 'flex';
        } catch (err) { alert('নেটওয়ার্ক সমস্যা: ' + err.message); }
    }

    function renderEditItems() {
        const listDiv = document.getElementById('edit-items-list');
        listDiv.innerHTML = '';
        currentItems.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            const row = document.createElement('div');
            row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #eee; font-size:13px; gap:8px;';
            row.innerHTML = '<div style="flex:1;"><div style="font-weight:bold;">' + item.title + '</div><div style="color:#666;">৳' + item.price + ' x <span id="edit-qty-label-' + index + '">' + item.quantity + '</span> = ৳<span id="edit-row-total-' + index + '">' + itemTotal + '</span></div></div>'
                + '<div style="display:flex; align-items:center; gap:4px;">'
                + '<button type="button" onclick="window._updateEditQty(' + index + ', -1)" style="width:28px; height:30px; border:1px solid #ccc; background:#f1f1f1; border-radius:4px; cursor:pointer; font-weight:bold; font-size:15px;">-</button>'
                + '<input type="number" min="1" value="' + item.quantity + '" oninput="window._setExactEditQty(' + index + ', this.value)" onblur="window._validateEditQty(' + index + ', this)" style="width:54px; height:30px; text-align:center; font-weight:bold; border:1px solid #bbb; border-radius:4px; font-size:13px; padding:0 2px; box-sizing:border-box;">'
                + '<button type="button" onclick="window._updateEditQty(' + index + ', 1)" style="width:28px; height:30px; border:1px solid #ccc; background:#f1f1f1; border-radius:4px; cursor:pointer; font-weight:bold; font-size:15px;">+</button>'
                + '<button type="button" onclick="window._removeEditItem(' + index + ')" style="background:#ffebee; color:#d32f2f; border:none; padding:6px 8px; border-radius:4px; cursor:pointer; margin-left:2px;">🗑️</button></div>';
            listDiv.appendChild(row);
        });
        recalculateEditTotal();
    }

    function recalculateEditTotal() {
        let subtotal = currentItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const deliveryCharge = subtotal > 0 ? (subtotal >= 1000 ? 0 : 30) : 0;
        document.getElementById('edit-order-total').innerText = subtotal + deliveryCharge;
    }

    window._setExactEditQty = function (index, val) {
        const num = parseInt(val, 10);
        if (!isNaN(num) && num >= 1) {
            currentItems[index].quantity = num;
            document.getElementById('edit-qty-label-' + index).innerText = num;
            document.getElementById('edit-row-total-' + index).innerText = currentItems[index].price * num;
            recalculateEditTotal();
        }
    };

    window._validateEditQty = function (index, inputEl) {
        const num = parseInt(inputEl.value, 10);
        if (isNaN(num) || num < 1) { currentItems[index].quantity = 1; inputEl.value = 1; renderEditItems(); }
    };

    window._updateEditQty = function (index, change) {
        if (currentItems[index].quantity + change <= 0) window._removeEditItem(index);
        else { currentItems[index].quantity += change; renderEditItems(); }
    };

    window._removeEditItem = function (index) {
        if (currentItems.length === 1) return alert('অর্ডারে অন্তত ১টি পণ্য থাকতে হবে!');
        currentItems.splice(index, 1);
        renderEditItems();
    };

    document.getElementById('save-edited-order-btn').onclick = async function () {
        const newAddress = document.getElementById('edit-order-address').value.trim();
        const newTotal = Number(document.getElementById('edit-order-total').innerText);
        if (!newAddress) return alert('দয়া করে ডেলিভারি ঠিকানা লিখুন।');
        this.innerText = 'আপডেট হচ্ছে...'; this.disabled = true;
        try {
            const response = await fetch(URL + '/rest/v1/orders?id=eq.' + currentOrder.id + '&status=eq.pending', {
                method: 'PATCH', headers: headers, body: JSON.stringify({ items: currentItems, total_amount: newTotal, delivery_address: newAddress })
            });
            this.innerText = '✅ আপডেট করুন'; this.disabled = false;
            if (response.ok) { alert('আপনার অর্ডারটি সফলভাবে আপডেট করা হয়েছে!'); document.getElementById('custom-order-edit-modal').style.display = 'none'; location.reload(); }
            else alert('আপডেট ব্যর্থ হয়েছে!');
        } catch (err) { this.innerText = '✅ আপডেট করুন'; this.disabled = false; }
    };

    document.getElementById('delete-cancel-order-btn').onclick = async function () {
        if (!confirm('আপনি কি নিশ্চিত যে অর্ডার #' + currentOrder.id + ' সম্পূর্ণ বাতিল করতে চান?')) return;
        this.innerText = 'বাতিল হচ্ছে...'; this.disabled = true;
        try {
            const response = await fetch(URL + '/rest/v1/orders?id=eq.' + currentOrder.id + '&status=eq.pending', {
                method: 'PATCH', headers: headers, body: JSON.stringify({ status: 'cancelled' })
            });
            this.innerText = '❌ অর্ডারটি সম্পূর্ণ বাতিল করুন'; this.disabled = false;
            if (response.ok) { alert('অর্ডার #' + currentOrder.id + ' সফলভাবে বাতিল করা হয়েছে!'); document.getElementById('custom-order-edit-modal').style.display = 'none'; location.reload(); }
        } catch (err) { this.innerText = '❌ অর্ডারটি সম্পূর্ণ বাতিল করুন'; this.disabled = false; }
    };

    document.getElementById('cancel-edit-order-btn').onclick = function () { document.getElementById('custom-order-edit-modal').style.display = 'none'; };
})();
// =========================================================================
// PART 4B: লাইভ সার্চ, উইশলিস্ট, রিভিউ, বিকাশ/নগদ পেমেন্ট ও QR ইনভয়েস
// =========================================================================
(function () {
    const style = document.createElement('style');
    style.innerHTML = '.cart-container { position: sticky !important; top: 15px !important; align-self: flex-start !important; } @media (max-width: 850px) { .cart-container { position: static !important; } }'
        + '#kss-search-wrap { display: flex; gap: 8px; margin: 10px 0 14px 0; align-items: center; flex-wrap: wrap; }'
        + '#kss-live-search { flex: 1; min-width: 220px; padding: 10px 14px; border: 2px solid #16a34a; border-radius: 25px; font-size: 14px; outline: none; background: #fff; color: #111; }'
        + '#kss-wish-filter-btn { background: #fff1f2; color: #e11d48; border: 1px solid #fda4af; padding: 9px 14px; border-radius: 25px; font-size: 13px; font-weight: bold; cursor: pointer; }'
        + '#kss-wish-filter-btn.active { background: #e11d48; color: #fff; border-color: #e11d48; }'
        + '.kss-wish-btn { position: absolute; top: 8px; right: 8px; background: rgba(255,255,255,0.92); border: 1px solid #fecdd3; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 14px; z-index: 6; box-shadow: 0 2px 5px rgba(0,0,0,0.15); padding: 0 !important; }'
        + '.kss-rating-row { font-size: 11px; color: #d97706; font-weight: bold; margin: 3px 0; cursor: pointer; display: inline-block; background: #fef3c7; padding: 2px 7px; border-radius: 10px; }'
        + '#kss-payment-box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; margin: 10px 0; font-size: 13px; }'
        + '.kss-pay-options { display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap; }'
        + '.kss-pay-opt { flex: 1; min-width: 85px; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; cursor: pointer; text-align: center; font-weight: bold; font-size: 12px; color: #334155; }'
        + '.kss-pay-opt.selected { border-color: #16a34a; background: #dcfce7; color: #166534; }'
        + '#kss-trx-wrap { margin-top: 8px; display: none; }'
        + '#kss-trx-input { width: 100%; padding: 7px 10px; border: 1px solid #94a3b8; border-radius: 6px; font-size: 12px; box-sizing: border-box; margin-top: 4px; }'
        + '#kss-toast-container { position: fixed; bottom: 20px; left: 20px; z-index: 99999; display: flex; flex-direction: column; gap: 8px; }'
        + '.kss-toast { background: #1e293b; color: #fff; padding: 10px 16px; border-radius: 8px; font-size: 13px; font-weight: bold; box-shadow: 0 4px 12px rgba(0,0,0,0.25); border-left: 4px solid #22c55e; }'
        + '.kss-float-wrap { position: fixed; right: 16px; bottom: 72px; display: flex; flex-direction: column; gap: 10px; z-index: 9999; }'
        + '.kss-float-btn { width: 46px; height: 46px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; text-decoration: none; box-shadow: 0 4px 12px rgba(0,0,0,0.3); font-size: 20px; }'
        + '@media print { body > *:not(#kss-invoice-modal) { display: none !important; } #kss-invoice-modal { position: static !important; background: #fff !important; padding: 0 !important; display: block !important; width: 100% !important; height: auto !important; } #kss-invoice-print-area { box-shadow: none !important; border: 1px solid #cbd5e1 !important; max-width: 480px !important; width: 100% !important; margin: 10px auto !important; } .no-print { display: none !important; } }';
    document.head.appendChild(style);

    function showToast(msg) {
        let container = document.getElementById('kss-toast-container');
        if (!container) { container = document.createElement('div'); container.id = 'kss-toast-container'; document.body.appendChild(container); }
        const toast = document.createElement('div');
        toast.className = 'kss-toast';
        toast.innerText = msg;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 2600);
    }

    const floatWrap = document.createElement('div');
    floatWrap.className = 'kss-float-wrap';
    floatWrap.innerHTML = '<a href="https://wa.me" target="_blank" class="kss-float-btn" style="background:#25D366;" title="WhatsApp">💬</a><a href="tel:+8801717888666" class="kss-float-btn" style="background:#007bff;" title="Call">📞</a>';
    document.body.appendChild(floatWrap);

    let wishlist = JSON.parse(localStorage.getItem('kss_wishlist') || '[]');
    let showOnlyWishlist = false;

    function setupSearchAndWishlistBar() {
        const heading = Array.from(document.querySelectorAll('h2, h3')).find(el => el.innerText.includes('আমাদের পণ্যসমূহ') || el.innerText.includes('Our Products'));
        if (!heading || document.getElementById('kss-search-wrap')) return;

        const wrap = document.createElement('div');
        wrap.id = 'kss-search-wrap';
        wrap.innerHTML = '<input type="text" id="kss-live-search" placeholder="🔍 পণ্যের নাম লিখে খুঁজুন... (যেমন: চাল, ডাল, তেল, আলু)"><button type="button" id="kss-wish-filter-btn">❤️ পছন্দের তালিকা (' + wishlist.length + ')</button>';
        heading.insertAdjacentElement('afterend', wrap);

        const searchInput = document.getElementById('kss-live-search');
        const wishFilterBtn = document.getElementById('kss-wish-filter-btn');

        function filterProducts() {
            const q = searchInput.value.trim().toLowerCase();
            const grid = document.querySelector('#product-container, #product-list, .product-grid');
            if (!grid) return;
            Array.from(grid.children).forEach(card => {
                const title = (card.querySelector('h3, h4')?.innerText || card.innerText).trim().toLowerCase();
                const matchSearch = !q || card.innerText.toLowerCase().includes(q);
                const matchWish = !showOnlyWishlist || wishlist.includes(title);
                card.style.display = (matchSearch && matchWish) ? '' : 'none';
            });
        }
        searchInput.addEventListener('input', filterProducts);
        wishFilterBtn.addEventListener('click', () => { showOnlyWishlist = !showOnlyWishlist; wishFilterBtn.classList.toggle('active', showOnlyWishlist); filterProducts(); });
    }

    function enhanceProductCards() {
        const grid = document.querySelector('#product-container, #product-list, .product-grid');
        if (!grid) return;
        const reviewsDB = JSON.parse(localStorage.getItem('kss_reviews') || '{}');

        Array.from(grid.children).forEach(card => {
            if (card.dataset.kssExtraDone) return;
            const titleEl = card.querySelector('h3, h4');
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
                    showToast('💔 "' + displayTitle + '" পছন্দের তালিকা থেকে সরানো হয়েছে');
                } else {
                    wishlist.push(titleKey);
                    wishBtn.innerText = '❤️';
                    showToast('❤️ "' + displayTitle + '" পছন্দের তালিকায় যোগ হয়েছে!');
                }
                localStorage.setItem('kss_wishlist', JSON.stringify(wishlist));
                const fBtn = document.getElementById('kss-wish-filter-btn');
                if (fBtn) fBtn.innerText = '❤️ পছন্দের তালিকা (' + wishlist.length + ')';
            };
            card.appendChild(wishBtn);

            const prodReviews = reviewsDB[titleKey] || [{ user: 'কাস্টমার', rating: 5, text: 'খুবই ভালো মানের তাজা পণ্য!' }];
            const avgRating = (prodReviews.reduce((s, r) => s + r.rating, 0) / prodReviews.length).toFixed(1);

            const ratingRow = document.createElement('div');
            ratingRow.className = 'kss-rating-row';
            ratingRow.innerText = '⭐ ' + avgRating + ' (' + prodReviews.length + ' রিভিউ)';
            ratingRow.onclick = () => openReviewModal(titleKey, displayTitle);
            titleEl.insertAdjacentElement('afterend', ratingRow);

            const addBtn = card.querySelector('button:not(.kss-wish-btn)');
            if (addBtn) addBtn.addEventListener('click', () => showToast('🛒 "' + displayTitle + '" বাজারের থলিতে যোগ হয়েছে!'));
        });
    }
    function openReviewModal(titleKey, displayTitle) {
        document.getElementById('kss-review-modal')?.remove();
        const reviewsDB = JSON.parse(localStorage.getItem('kss_reviews') || '{}');
        const list = reviewsDB[titleKey] || [{ user: 'কাস্টমার', rating: 5, text: 'খুবই ভালো মানের তাজা পণ্য!' }];

        const modal = document.createElement('div');
        modal.id = 'kss-review-modal';
        modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); display:flex; align-items:center; justify-content:center; z-index:99999; padding:15px;';

        const listHTML = list.map(r => '<div style="background:#f8fafc; border:1px solid #e2e8f0; padding:8px; border-radius:6px; margin-bottom:6px; text-align:left; font-size:12px;"><div style="font-weight:bold; color:#0f172a;">' + r.user + ' — <span style="color:#d97706;">' + '⭐'.repeat(r.rating) + '</span></div><div style="color:#475569; margin-top:2px;">' + r.text + '</div></div>').join('');

        modal.innerHTML = '<div style="background:#fff; max-width:380px; width:100%; padding:18px; border-radius:10px; box-shadow:0 10px 25px rgba(0,0,0,0.25);">'
            + '<h3 style="margin:0 0 10px 0; font-size:16px; color:#16a34a;">⭐ ' + displayTitle + ' - রিভিউ</h3>'
            + '<div style="max-height:160px; overflow-y:auto; margin-bottom:10px;">' + listHTML + '</div>'
            + '<select id="kss-rev-star" style="width:100%; padding:6px; margin-bottom:6px; border:1px solid #cbd5e1; border-radius:5px;">'
            + '<option value="5">⭐⭐⭐⭐⭐ (৫ - অসাধারণ)</option><option value="4">⭐⭐⭐⭐ (৪ - ভালো)</option><option value="3">⭐⭐⭐ (৩ - মোটামুটি)</option></select>'
            + '<input type="text" id="kss-rev-text" placeholder="আপনার মতামত লিখুন..." style="width:100%; padding:7px; margin-bottom:8px; border:1px solid #cbd5e1; border-radius:5px; box-sizing:border-box;">'
            + '<div style="display:flex; gap:8px;"><button type="button" id="kss-rev-submit" style="flex:1; background:#16a34a; color:#fff; border:none; padding:8px; border-radius:5px; font-weight:bold; cursor:pointer;">রিভিউ দিন</button>'
            + '<button type="button" onclick="document.getElementById(\'kss-review-modal\').remove()" style="background:#64748b; color:#fff; border:none; padding:8px 12px; border-radius:5px; cursor:pointer;">বন্ধ</button></div></div>';
        document.body.appendChild(modal);

        document.getElementById('kss-rev-submit').onclick = () => {
            const txt = document.getElementById('kss-rev-text').value.trim();
            const star = Number(document.getElementById('kss-rev-star').value);
            if (!txt) return alert('দয়া করে কিছু লিখুন!');
            const userName = document.getElementById('user-name')?.value.trim() || 'সম্মানিত ক্রেতা';
            reviewsDB[titleKey] = [...list, { user: userName, rating: star, text: txt }];
            localStorage.setItem('kss_reviews', JSON.stringify(reviewsDB));
            showToast('✅ আপনার রিভিউ যোগ হয়েছে!');
            modal.remove();
        };
    }

    let selectedPayment = 'Cash on Delivery';

    function setupPaymentMethods() {
        const form = document.getElementById('delivery-form');
        const submitBtn = form?.querySelector('.submit-btn, button[type="submit"]');
        if (!form || !submitBtn || document.getElementById('kss-payment-box')) return;

        const payBox = document.createElement('div');
        payBox.id = 'kss-payment-box';
        payBox.innerHTML = '<div style="font-weight:bold; color:#1e293b;">💳 পেমেন্ট মাধ্যম নির্বাচন করুন:</div>'
            + '<div class="kss-pay-options"><div class="kss-pay-opt selected" data-pay="Cash on Delivery">💵 ক্যাশ অন ডেলিভারি</div>'
            + '<div class="kss-pay-opt" data-pay="bKash">📱 বিকাশ</div><div class="kss-pay-opt" data-pay="Nagad">📲 নগদ</div></div>'
            + '<div id="kss-trx-wrap"><div style="font-size:11px; color:#dc2626; font-weight:bold;">Send Money করুন: 01717888666 (Personal)</div>'
            + '<input type="text" id="kss-trx-input" placeholder="বিকাশ/নগদ Transaction ID বা শেষ ৪ সংখ্যা লিখুন..."></div>';
        form.insertBefore(payBox, submitBtn);

        const opts = payBox.querySelectorAll('.kss-pay-opt');
        const trxWrap = document.getElementById('kss-trx-wrap');
        opts.forEach(opt => {
            opt.onclick = () => {
                opts.forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
                selectedPayment = opt.dataset.pay;
                trxWrap.style.display = selectedPayment === 'Cash on Delivery' ? 'none' : 'block';
            };
        });
    }

    function generateLocalQRSvg(text) {
        const size = 29;
        const grid = Array.from({ length: size }, () => Array(size).fill(0));
        const reserved = Array.from({ length: size }, () => Array(size).fill(false));
        function setFinder(r, c) {
            for (let i = -1; i <= 7; i++) {
                for (let j = -1; j <= 7; j++) {
                    const rr = r + i, cc = c + j;
                    if (rr >= 0 && rr < size && cc >= 0 && cc < size) {
                        reserved[rr][cc] = true;
                        grid[rr][cc] = ((i >= 0 && i <= 6 && j >= 0 && j <= 6 && (i === 0 || i === 6 || j === 0 || j === 6)) || (i >= 2 && i <= 4 && j >= 2 && j <= 4)) ? 1 : 0;
                    }
                }
            }
        }
        setFinder(0, 0); setFinder(0, size - 7); setFinder(size - 7, 0);
        for (let i = -2; i <= 2; i++) {
            for (let j = -2; j <= 2; j++) {
                reserved[22 + i][22 + j] = true;
                grid[22 + i][22 + j] = (Math.abs(i) === 2 || Math.abs(j) === 2 || (i === 0 && j === 0)) ? 1 : 0;
            }
        }
        for (let i = 8; i < size - 8; i++) {
            reserved[6][i] = reserved[i][6] = true;
            grid[6][i] = grid[i][6] = (i % 2 === 0) ? 1 : 0;
        }
        const safeText = unescape(encodeURIComponent(text));
        const bytes = [0x40 | (safeText.length >> 4), ((safeText.length & 0x0f) << 4) | (safeText.charCodeAt(0) >> 4)];
        for (let i = 0; i < safeText.length; i++) {
            const c = safeText.charCodeAt(i), next = i + 1 < safeText.length ? safeText.charCodeAt(i + 1) : 0;
            bytes.push(((c & 0x0f) << 4) | (next >> 4));
        }
        while (bytes.length < 70) bytes.push(bytes.length % 2 === 0 ? 0xec : 0x11);
        let bitIdx = 0;
        for (let col = size - 1; col > 0; col -= 2) {
            if (col === 6) col--;
            for (let row = 0; row < size; row++) {
                for (let c = 0; c < 2; c++) {
                    const cc = col - c;
                    if (!reserved[row][cc]) {
                        const b = (bytes[Math.floor(bitIdx / 8) % bytes.length] >> (7 - (bitIdx % 8))) & 1;
                        grid[row][cc] = b ^ (((row + cc) % 2 === 0) ? 1 : 0);
                        bitIdx++;
                    }
                }
            }
        }
        let rects = '';
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c]) rects += '<rect x="' + (c + 2) + '" y="' + (r + 2) + '" width="1" height="1" fill="#000"/>';
            }
        }
        return '<svg viewBox="0 0 ' + (size + 4) + ' ' + (size + 4) + '" style="width:100%; height:100%; display:block;"><rect width="100%" height="100%" fill="#fff"/>' + rects + '</svg>';
    }

    const origFetch = window.fetch;
    window.fetch = async function (...args) {
        const [url, options] = args;
        let orderPayload = null;

        if (typeof url === 'string' && url.includes('/rest/v1/orders') && options && options.method === 'POST' && options.body) {
            try {
                const bodyObj = JSON.parse(options.body);
                const trx = document.getElementById('kss-trx-input')?.value.trim();
                const payNote = selectedPayment === 'Cash on Delivery' ? ' [পেমেন্ট: Cash on Delivery]' : (' [পেমেন্ট: ' + selectedPayment + (trx ? ' | TrxID: ' + trx : '') + ']');
                const attachPay = (obj) => {
                    if (obj.delivery_address && !obj.delivery_address.includes('[পেমেন্ট:')) obj.delivery_address += payNote;
                    orderPayload = { ...obj };
                };
                if (Array.isArray(bodyObj)) bodyObj.forEach(attachPay);
                else attachPay(bodyObj);
                options.body = JSON.stringify(bodyObj);
            } catch (e) {}
        }

        const response = await origFetch.apply(this, args);
        if (orderPayload && response.ok) {
            showToast('🎉 আপনার অর্ডার সফলভাবে সম্পন্ন হয়েছে!');
            setTimeout(() => showOrderInvoice(orderPayload), 300);
        }
        return response;
    };

    function showOrderInvoice(order) {
        document.getElementById('kss-invoice-modal')?.remove();
        const dateStr = new Date().toLocaleString('bn-BD');
        const shopUrl = window.location.href.split('#')[0].split('?')[0];
        const customerName = order.customer_name || order.name || 'সম্মানিত ক্রেতা';
        const customerPhone = order.phone_number || order.phone || '';
        const customerAddr = order.delivery_address || order.address || '';
        const totalBill = order.total_amount || order.total || 0;

        const itemsSummary = Array.isArray(order.items) ? order.items.map(i => i.title + ' (' + i.price + 'x' + i.quantity + '=' + (i.price * i.quantity) + ')').join(', ') : '';
        const itemsHTML = Array.isArray(order.items) ? order.items.map(i => '<tr><td style="padding:6px; border-bottom:1px solid #e2e8f0; text-align:left;">' + i.title + '</td><td style="padding:6px; border-bottom:1px solid #e2e8f0; text-align:center; white-space:nowrap;">৳' + i.price + ' × ' + i.quantity + '</td><td style="padding:6px; border-bottom:1px solid #e2e8f0; text-align:right; font-weight:bold;">৳' + (i.price * i.quantity) + '</td></tr>').join('') : '';

        const orderQrText = 'Khan Super Shop | Name: ' + customerName + ' | Phone: ' + customerPhone + ' | Items: ' + itemsSummary + ' | Total: Tk ' + totalBill;

        const modal = document.createElement('div');
        modal.id = 'kss-invoice-modal';
        modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.75); display:flex; align-items:center; justify-content:center; z-index:999999; padding:15px; overflow-y:auto;';

        modal.innerHTML = '<div id="kss-invoice-print-area" style="background:#fff; max-width:440px; width:100%; padding:20px; border-radius:10px; box-shadow:0 10px 30px rgba(0,0,0,0.35); font-family:sans-serif; color:#111; border:1px solid #cbd5e1;">'
            + '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px dashed #16a34a; padding-bottom:12px; margin-bottom:12px; gap:10px;">'
            + '<div style="text-align:left;"><h2 style="margin:0 0 4px 0; color:#16a34a; font-size:20px;">খান সুপার শপ</h2>'
            + '<div style="font-size:11px; color:#334155; line-height:1.4;">📍 5, Amtola Road, Jhalokathi<br>📞 +8801717888666<br>🕒 তারিখ: ' + dateStr + '</div></div>'
            + '<div style="text-align:center; background:#f8fafc; padding:5px; border:1px solid #cbd5e1; border-radius:6px; flex-shrink:0;">'
            + '<div style="width:68px; height:68px; margin:0 auto;">' + generateLocalQRSvg(shopUrl) + '</div>'
            + '<div style="font-size:8.5px; font-weight:bold; color:#166534; margin-top:2px;">Shop Link</div></div></div>'
            + '<div style="background:#f8fafc; padding:10px; border-radius:6px; font-size:12px; margin-bottom:12px; line-height:1.6; border:1px solid #e2e8f0; text-align:left;">'
            + '<div><strong>👤 ক্রেতার নাম:</strong> ' + customerName + '</div>'
            + '<div><strong>📱 মোবাইল:</strong> ' + customerPhone + '</div>'
            + '<div><strong>🏠 ঠিকানা:</strong> ' + customerAddr + '</div></div>'
            + '<table style="width:100%; border-collapse:collapse; font-size:12.5px; margin-bottom:12px;">'
            + '<thead><tr style="background:#16a34a; color:#fff;"><th style="padding:7px 6px; text-align:left;">পণ্যের নাম</th><th style="padding:7px 6px; text-align:center;">দর × পরিমাণ</th><th style="padding:7px 6px; text-align:right;">মূল্য</th></tr></thead>'
            + '<tbody>' + itemsHTML + '</tbody></table>'
            + '<div style="text-align:right; font-size:16px; font-weight:bold; color:#dc2626; border-top:2px solid #e2e8f0; padding-top:8px; margin-bottom:14px;">সর্বমোট বিল: ৳' + totalBill + ' টাকা</div>'
            + '<div style="display:flex; align-items:center; justify-content:space-between; background:#f0fdf4; border:1px dashed #16a34a; border-radius:8px; padding:10px; gap:12px;">'
            + '<div style="text-align:left; font-size:11px; color:#166534; line-height:1.4;"><strong style="font-size:12px;">✅ অর্ডার ভেরিফিকেশন QR</strong><br>অর্ডারের বিস্তারিত তথ্য (ক্রেতা, পণ্য ও বিল) দেখতে ডানপাশের QR কোডটি স্ক্যান করুন।<br><span style="color:#475569; font-size:10px;">ধন্যবাদ, আবার আসবেন!</span></div>'
            + '<div style="background:#fff; padding:4px; border:1px solid #bbf7d0; border-radius:6px; flex-shrink:0;"><div style="width:78px; height:78px;">' + generateLocalQRSvg(orderQrText) + '</div></div></div>'
            + '<div class="no-print" style="display:flex; gap:8px; margin-top:15px;">'
            + '<button type="button" onclick="window.print()" style="flex:1; background:#2563eb; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; font-size:13px;">🖨️ প্রিন্ট / PDF সেভ</button>'
            + '<button type="button" onclick="document.getElementById(\'kss-invoice-modal\').remove()" style="flex:1; background:#374151; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; font-size:13px;">বন্ধ করুন</button></div></div>';

        document.body.appendChild(modal);
    }

    setInterval(() => {
        setupSearchAndWishlistBar();
        enhanceProductCards();
        setupPaymentMethods();
    }, 700);
})();
// =========================================================================
// ৭. হেডার QR কোড, লাইভ তারিখ-সময় এবং বাংলা/ইংরেজি ভাষা পরিবর্তন মোড
// =========================================================================
(function () {
    const headerStyle = document.createElement('style');
    headerStyle.innerHTML = '.kss-header-wrapper { display: flex !important; align-items: center !important; justify-content: space-between !important; max-width: 1150px !important; margin: 0 auto !important; padding: 6px 15px !important; gap: 15px !important; flex-wrap: wrap !important; }'
        + '.kss-qr-box { background: #ffffff; padding: 6px; border-radius: 10px; text-align: center; box-shadow: 0 3px 10px rgba(0,0,0,0.25); flex-shrink: 0; border: 2px solid #ffd700; }'
        + '.kss-qr-box svg { width: 72px !important; height: 72px !important; display: block; margin: 0 auto; }'
        + '.kss-qr-label { font-size: 9.5px; font-weight: bold; color: #111; margin-top: 3px; line-height: 1.1; font-family: Arial, sans-serif; }'
        + '#kssShareBtn { margin-top: 4px; background: #1f6391; color: #fff; border: none; border-radius: 5px; padding: 3px 7px; font-size: 9.5px; font-weight: bold; cursor: pointer; width: 100%; display: block; }'
        + '.kss-header-center { flex: 1 !important; display: flex !important; flex-direction: column !important; align-items: center !important; text-align: center !important; gap: 6px !important; }'
        + '.kss-top-bar { display: flex !important; align-items: center !important; justify-content: center !important; gap: 8px !important; flex-wrap: wrap !important; }'
        + '#store-live-datetime { display: inline-block; background: rgba(0, 0, 0, 0.75); color: #ffd700; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; font-family: monospace; border: 1px solid rgba(255, 255, 255, 0.25); min-width: 215px; }'
        + '#kssLangBtn { background: #ffd700; color: #111; border: none; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; cursor: pointer; }';
    document.head.appendChild(headerStyle);

    function createHeaderQRSvg(text) {
        const size = 29;
        const grid = Array.from({ length: size }, () => Array(size).fill(0));
        const reserved = Array.from({ length: size }, () => Array(size).fill(false));
        function setFinder(r, c) {
            for (let i = -1; i <= 7; i++) {
                for (let j = -1; j <= 7; j++) {
                    const rr = r + i, cc = c + j;
                    if (rr >= 0 && rr < size && cc >= 0 && cc < size) {
                        reserved[rr][cc] = true;
                        grid[rr][cc] = ((i >= 0 && i <= 6 && j >= 0 && j <= 6 && (i === 0 || i === 6 || j === 0 || j === 6)) || (i >= 2 && i <= 4 && j >= 2 && j <= 4)) ? 1 : 0;
                    }
                }
            }
        }
        setFinder(0, 0); setFinder(0, size - 7); setFinder(size - 7, 0);
        for (let i = -2; i <= 2; i++) {
            for (let j = -2; j <= 2; j++) {
                reserved[22 + i][22 + j] = true;
                grid[22 + i][22 + j] = (Math.abs(i) === 2 || Math.abs(j) === 2 || (i === 0 && j === 0)) ? 1 : 0;
            }
        }
        for (let i = 8; i < size - 8; i++) {
            reserved[6][i] = reserved[i][6] = true;
            grid[6][i] = grid[i][6] = (i % 2 === 0) ? 1 : 0;
        }
        const bytes = [0x40 | (text.length >> 4), ((text.length & 0x0f) << 4) | (text.charCodeAt(0) >> 4)];
        for (let i = 0; i < text.length; i++) {
            const c = text.charCodeAt(i), next = i + 1 < text.length ? text.charCodeAt(i + 1) : 0;
            bytes.push(((c & 0x0f) << 4) | (next >> 4));
        }
        while (bytes.length < 70) bytes.push(bytes.length % 2 === 0 ? 0xec : 0x11);
        let bitIdx = 0;
        for (let col = size - 1; col > 0; col -= 2) {
            if (col === 6) col--;
            for (let row = 0; row < size; row++) {
                for (let c = 0; c < 2; c++) {
                    const cc = col - c;
                    if (!reserved[row][cc]) {
                        const b = (bytes[Math.floor(bitIdx / 8) % bytes.length] >> (7 - (bitIdx % 8))) & 1;
                        grid[row][cc] = b ^ (((row + cc) % 2 === 0) ? 1 : 0);
                        bitIdx++;
                    }
                }
            }
        }
        let rects = '';
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c]) rects += '<rect x="' + (c + 2) + '" y="' + (r + 2) + '" width="1" height="1" fill="#000"/>';
            }
        }
        return '<svg viewBox="0 0 ' + (size + 4) + ' ' + (size + 4) + '" xmlns="http://w3.org"><rect width="100%" height="100%" fill="#fff"/>' + rects + '</svg>';
    }

    const DICTIONARY = [
        ["দোকান এখন খোলা (দ্রুত ডেলিভারি চলছে)", "Shop Open Now (Fast Delivery Available)"],
        ["এখন বন্ধ (সকাল ৮টায় ডেলিভারি শুরু)", "Closed Now (Delivery starts at 8 AM)"],
        ["আপনার থলি খালি আছে। পণ্য যোগ করুন।", "Your cart is empty. Add products."],
        ["প্রোমো কোড / কুপন আছে?", "Have a Promo Code / Coupon?"],
        ["পণ্য লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...", "Loading products, please wait..."],
        ["অর্ডার সম্পন্ন করুন", "Complete Order"],
        ["বাজারের থলি (Cart)", "Shopping Cart"],
        ["আমাদের পণ্যসমূহ", "Our Products"],
        ["ডেলিভারি তথ্য", "Delivery Information"],
        ["ডেলিভারি চার্জ:", "Delivery Charge:"],
        ["ডেলিভারিসহ মোট বিল:", "Grand Total (with Delivery):"],
        ["অর্ডারে ফ্রি!", "Free on orders!"],
        ["কিনলে ডেলিভারি ফ্রি!", "more for Free Delivery!"],
        ["খান সুপার শপ", "Khan Super Shop"],
        ["ডার্ক মোড", "Dark Mode"],
        ["লাইট মোড", "Light Mode"],
        ["আমার অর্ডার", "My Orders"],
        ["সব পণ্য", "All Products"],
        ["চাল ও ডাল", "Rice & Pulses"],
        ["তেল ও মসলা", "Oil & Spices"],
        ["আটা, ময়দা ও সুজি", "Flour & Semolina"],
        ["কাঁচাবাজার", "Fresh Vegetables"],
        ["অন্যান্য", "Others"],
        ["পছন্দের তালিকা", "Wishlist"],
        ["তথ্য অটো-সেভ চালু আছে", "Auto-save Info Active"],
        ["মুছুন", "Clear"],
        ["আপনার নাম", "Your Name"],
        ["মোবাইল নাম্বার", "Mobile Number"],
        ["পূর্ণাঙ্গ ঠিকানা", "Full Address"],
        ["কার্টে যোগ করুন", "Add to Cart"],
        ["অফার শেষ:", "Offer ends:"],
        ["স্টক শেষ", "Out of Stock"],
        ["সর্বমোট:", "Total:"],
        ["সর্বনিম্ন", "Min"],
        ["টাকা", "Tk"],
        ["ছাড়", "OFF"],
        ["আরও", "Add"]
    ];

    const PLACEHOLDER_DICT = [
        ["পণ্যের নাম লিখে খুঁজুন... (যেমন: চাল, ডাল, তেল, আলু)", "Search products by name... (e.g., Rice, Oil, Sugar)"],
        ["কুপন কোড লিখুন...", "Enter coupon code..."],
        ["যেমন: মো: রহিম", "e.g., Md. Rahim"],
        ["যেমন: 017XXXXXXXX", "e.g., 017XXXXXXXX"],
        ["গ্রাম/রোড, থানা, জেলা উল্লেখ করুন", "Village/Road, Thana, District"]
    ];

    window.KSS_LANG_MODE = localStorage.getItem('kss_lang_fixed') || 'bn';

    function enforceLanguage() {
        const lang = window.KSS_LANG_MODE;
        const btn = document.getElementById('kssLangBtn');
        if (btn) {
            const targetText = lang === 'bn' ? '🌐 English' : '🌐 বাংলা';
            if (btn.innerText !== targetText) btn.innerText = targetText;
        }

        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
            const ph = el.getAttribute('placeholder');
            let newPh = ph;
            PLACEHOLDER_DICT.forEach(([bn, en]) => {
                if (lang === 'en' && newPh.includes(bn)) newPh = newPh.split(bn).join(en);
                else if (lang === 'bn' && newPh.includes(en)) newPh = newPh.split(en).join(bn);
            });
            if (newPh !== ph) el.setAttribute('placeholder', newPh);
        });

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while ((node = walker.nextNode())) {
            const parent = node.parentElement;
            if (!parent || parent.closest('script, style, #kssLangBtn, .product-card h3, .product-card p')) continue;
            let text = node.nodeValue;
            if (!text || !text.trim()) continue;
            let updated = text;

            DICTIONARY.forEach(([bn, en]) => {
                if (lang === 'en' && updated.includes(bn)) updated = updated.split(bn).join(en);
                else if (lang === 'bn' && updated.includes(en)) updated = updated.split(en).join(bn);
            });
            if (updated !== text) node.nodeValue = updated;
        }
    }

    function setupHeaderBrandingBar() {
        const header = document.querySelector('header');
        if (!header || document.getElementById('kss-header-wrapper')) return;

        const existingChildren = Array.from(header.childNodes);
        const wrapper = document.createElement('div');
        wrapper.id = 'kss-header-wrapper';
        wrapper.className = 'kss-header-wrapper';

        const shopUrl = window.location.href.split('#')[0].split('?')[0];
        const qrBox = document.createElement('div');
        qrBox.className = 'kss-qr-box';
        qrBox.innerHTML = createHeaderQRSvg(shopUrl)
            + '<div class="kss-qr-label">Scan to Visit Shop</div>'
            + '<button type="button" id="kssShareBtn">🔗 Share Link</button>';

        const centerBox = document.createElement('div');
        centerBox.className = 'kss-header-center';
        existingChildren.forEach(child => centerBox.appendChild(child));

        const topBar = document.createElement('div');
        topBar.className = 'kss-top-bar';
        topBar.innerHTML = '<div id="store-live-datetime">🕒 সময় লোড হচ্ছে...</div>'
            + '<button type="button" id="kssLangBtn">' + (window.KSS_LANG_MODE === 'bn' ? '🌐 English' : '🌐 বাংলা') + '</button>';

        centerBox.appendChild(topBar);
        wrapper.appendChild(qrBox);
        wrapper.appendChild(centerBox);
        header.appendChild(wrapper);

        document.getElementById('kssLangBtn').onclick = () => {
            window.KSS_LANG_MODE = window.KSS_LANG_MODE === 'bn' ? 'en' : 'bn';
            localStorage.setItem('kss_lang_fixed', window.KSS_LANG_MODE);
            enforceLanguage();
        };

        document.getElementById('kssShareBtn').onclick = async () => {
            if (navigator.share) {
                try { await navigator.share({ title: 'খান সুপার শপ', url: shopUrl }); } catch (e) {}
            } else {
                navigator.clipboard?.writeText(shopUrl);
                alert('দোকানের লিংক কপি হয়েছে: ' + shopUrl);
            }
        };

        setInterval(() => {
            const dtEl = document.getElementById('store-live-datetime');
            if (dtEl) {
                const now = new Date();
                const locale = window.KSS_LANG_MODE === 'bn' ? 'bn-BD' : 'en-US';
                const datePart = now.toLocaleDateString(locale, { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', year: 'numeric' });
                const timePart = now.toLocaleTimeString(locale, { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', second: '2-digit' });
                dtEl.innerText = '📅 ' + datePart + ' | 🕒 ' + timePart;
            }
        }, 1000);
    }

    setInterval(() => {
        setupHeaderBrandingBar();
        enforceLanguage();
    }, 600);
})();
