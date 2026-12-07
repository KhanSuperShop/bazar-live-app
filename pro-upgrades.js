// =========================================================================
// PRO-UPGRADES.JS (PART 1): স্পিড বুস্ট, মডার্ন ডিজাইন, মোবাইল কার্ট বার ও কার্ট অটো-সেভ
// =========================================================================
(function () {
    // ১. মডার্ন কার্ড হোভার ও মোবাইল ফ্লোটিং কার্ট বারের CSS
    const proStyle = document.createElement('style');
    proStyle.innerHTML = '.product-card { transition: transform 0.2s ease, box-shadow 0.2s ease !important; }'
        + '.product-card:hover { transform: translateY(-4px); box-shadow: 0 8px 18px rgba(0,0,0,0.12) !important; }'
        + '#kss-sort-select { padding: 9px 12px; border: 1.5px solid #16a34a; border-radius: 25px; font-size: 13px; font-weight: bold; background: #fff; color: #1e293b; cursor: pointer; outline: none; }'
        + 'body.dark-theme #kss-sort-select { background: #2a2a2a !important; color: #fff !important; border-color: #22c55e !important; }'
        + '#kss-mobile-cart-bar { display: none; position: fixed; bottom: 0; left: 0; width: 100%; background: linear-gradient(90deg, #15803d, #16a34a); color: #fff; padding: 12px 18px; box-sizing: border-box; z-index: 9998; justify-content: space-between; align-items: center; box-shadow: 0 -4px 15px rgba(0,0,0,0.25); cursor: pointer; font-family: sans-serif; }'
        + '@media (min-width: 851px) { #kss-mobile-cart-bar { display: none !important; } }';
    document.head.appendChild(proStyle);

    // ২. ইমেজ লেজি-লোডিং (দ্রুত লোডিংয়ের জন্য)
    function optimizeImages() {
        document.querySelectorAll('#product-container img').forEach(img => {
            if (!img.getAttribute('loading')) {
                img.setAttribute('loading', 'lazy');
                img.setAttribute('decoding', 'async');
            }
        });
    // =========================================================================
// PRO-UPGRADES.JS (PART 2): দাম ও ডিসকাউন্ট অনুযায়ী সর্টিং এবং WhatsApp অর্ডার বাটন
// =========================================================================
(function () {
    // ১. দাম ও ডিসকাউন্ট অনুযায়ী পণ্য সাজানোর ড্রপডাউন (Sort by Price / Discount)
    function setupPriceSort() {
        const searchWrap = document.getElementById('kss-search-wrap');
        if (!searchWrap || document.getElementById('kss-sort-select')) return;

        const select = document.createElement('select');
        select.id = 'kss-sort-select';
        select.innerHTML = '<option value="default">🔃 সাজান: ডিফল্ট</option>'
            + '<option value="low-high">💰 কম দাম ➔ বেশি দাম</option>'
            + '<option value="high-low">💎 বেশি দাম ➔ কম দাম</option>'
            + '<option value="discount">🔥 বেশি ডিসকাউন্ট</option>';
        searchWrap.appendChild(select);

        select.addEventListener('change', () => {
            const grid = document.getElementById('product-container');
            if (!grid) return;

            const cards = Array.from(grid.children);
            cards.forEach((card, idx) => {
                if (!card.dataset.origIdx) card.dataset.origIdx = idx;
            });

            const getPrice = (card) => {
                const priceEl = card.querySelector('.price');
                if (!priceEl) return 0;
                const matches = priceEl.innerText.match(/\d+/g);
                return matches ? Number(matches[matches.length - 1]) : 0;
            };

            const getDiscount = (card) => {
                const badge = card.querySelector('.offer-percent-badge');
                if (!badge) return 0;
                const match = badge.innerText.match(/\d+/);
                return match ? Number(match[0]) : 0;
            };

            cards.sort((a, b) => {
                if (select.value === 'low-high') return getPrice(a) - getPrice(b);
                if (select.value === 'high-low') return getPrice(b) - getPrice(a);
                if (select.value === 'discount') return getDiscount(b) - getDiscount(a);
                return Number(a.dataset.origIdx) - Number(b.dataset.origIdx);
            });

            cards.forEach(card => grid.appendChild(card));
        });
    }

    // ২. ইনভয়েস রিসিটে ১-ক্লিকে WhatsApp-এ অর্ডার পাঠানোর বাটন
    function injectWhatsAppInvoiceButton() {
        const modal = document.getElementById('kss-invoice-modal');
        if (!modal || document.getElementById('kss-wa-order-btn')) return;

        const btnGroup = modal.querySelector('.no-print');
        if (!btnGroup) return;

        const waBtn = document.createElement('button');
        waBtn.type = 'button';
        waBtn.id = 'kss-wa-order-btn';
        waBtn.innerHTML = '📲 WhatsApp-এ পাঠান';
        waBtn.style.cssText = 'flex:1; background:#25D366; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; font-size:13px;';

        waBtn.onclick = () => {
            const area = document.getElementById('kss-invoice-print-area');
            if (!area) return;

            const rows = Array.from(area.querySelectorAll('tbody tr')).map(tr => {
                const tds = tr.querySelectorAll('td');
                return tds.length >= 3 ? ('• ' + tds[0].innerText.trim() + ' (' + tds[1].innerText.trim() + ') = ' + tds[2].innerText.trim()) : '';
            }).filter(Boolean).join('\n');

            const infoDivs = Array.from(area.querySelectorAll('div')).filter(d => d.children.length === 1 && d.querySelector('strong'));
            const infoText = infoDivs.slice(0, 3).map(d => d.innerText.trim()).join('\n');
            const totalText = Array.from(area.querySelectorAll('div')).find(d => d.innerText.includes('সর্বমোট বিল:'))?.innerText.trim() || '';

            const msg = '🛒 *নতুন অর্ডার - খান সুপার শপ*\n\n' + infoText + '\n\n📦 *পণ্যের তালিকা:*\n' + rows + '\n\n💰 *' + totalText + '*';
            window.open('https://wa.me' + encodeURIComponent(msg), '_blank');
        };

        btnGroup.insertBefore(waBtn, btnGroup.firstChild);
    }

    setInterval(() => {
        setupPriceSort();
        injectWhatsAppInvoiceButton();
    }, 600);
})();


    // ৩. কার্ট অটো-সেভ (পেজ রিফ্রেশ দিলেও থলির পণ্য থাকবে)
    let cartRestored = false;
    function syncCartStorage() {
        if (typeof cart === 'undefined' || typeof updateCartUI !== 'function') return;

        if (!cartRestored) {
            cartRestored = true;
            try {
                const saved = JSON.parse(localStorage.getItem('kss_saved_cart') || '[]');
                if (Array.isArray(saved) && saved.length > 0 && cart.length === 0) {
                    saved.forEach(item => cart.push(item));
                    updateCartUI();
                }
            } catch (e) {}
        } else {
            localStorage.setItem('kss_saved_cart', JSON.stringify(cart));
        }
    }

    // ৪. মোবাইল ফ্লোটিং কার্ট বার (নিচে সবসময় কার্টের হিসাব দেখাবে)
    function updateMobileCartBar() {
        let bar = document.getElementById('kss-mobile-cart-bar');
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'kss-mobile-cart-bar';
            bar.onclick = () => {
                const cartSec = document.querySelector('.cart-container');
                if (cartSec) cartSec.scrollIntoView({ behavior: 'smooth' });
            };
            document.body.appendChild(bar);
        }

        if (typeof cart === 'undefined' || cart.length === 0 || window.innerWidth > 850) {
            bar.style.display = 'none';
            return;
        }

        const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalAmt = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const isEn = window.KSS_LANG_MODE === 'en';

        bar.style.display = 'flex';
        bar.innerHTML = '<div style="font-size:14px; font-weight:bold;">🛒 ' + (isEn ? (totalQty + ' Items | ৳' + totalAmt) : (totalQty + 'টি পণ্য | ৳' + totalAmt)) + '</div>'
            + '<div style="background:#ffd700; color:#111; padding:5px 12px; border-radius:20px; font-size:12px; font-weight:bold;">' + (isEn ? 'Checkout ➔' : 'অর্ডার করুন ➔') + '</div>';
    }

    setInterval(() => {
        optimizeImages();
        syncCartStorage();
        updateMobileCartBar();
    }, 600);
})();
