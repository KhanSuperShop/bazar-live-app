(function () {
  // ১. নতুন ফিচারগুলোর নিরাপদ CSS স্টাইল
  const style = document.createElement('style');
  style.innerHTML = `
    #kss-search-wrap {
      display: flex; gap: 8px; margin: 10px 0 14px 0; align-items: center; flex-wrap: wrap;
    }
    #kss-live-search {
      flex: 1; min-width: 220px; padding: 10px 14px; border: 2px solid #16a34a;
      border-radius: 25px; font-size: 14px; outline: none; background: #fff; color: #111;
    }
    #kss-live-search:focus { box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.2); }
    #kss-wish-filter-btn {
      background: #fff1f2; color: #e11d48; border: 1px solid #fda4af; padding: 9px 14px;
      border-radius: 25px; font-size: 13px; font-weight: bold; cursor: pointer;
    }
    #kss-wish-filter-btn.active { background: #e11d48; color: #fff; border-color: #e11d48; }
    .kss-wish-btn {
      position: absolute; top: 8px; right: 8px; background: rgba(255,255,255,0.92);
      border: 1px solid #fecdd3; width: 28px; height: 28px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center; cursor: pointer;
      font-size: 14px; z-index: 6; box-shadow: 0 2px 5px rgba(0,0,0,0.15); padding: 0 !important;
    }
    .kss-rating-row {
      font-size: 11px; color: #d97706; font-weight: bold; margin: 3px 0; cursor: pointer;
      display: inline-block; background: #fef3c7; padding: 2px 7px; border-radius: 10px;
    }
    #kss-payment-box {
      background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px;
      margin: 10px 0; font-size: 13px;
    }
    .kss-pay-options { display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap; }
    .kss-pay-opt {
      flex: 1; min-width: 85px; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px;
      background: #fff; cursor: pointer; text-align: center; font-weight: bold; font-size: 12px; color: #334155;
    }
    .kss-pay-opt.selected { border-color: #16a34a; background: #dcfce7; color: #166534; }
    #kss-trx-wrap { margin-top: 8px; display: none; }
    #kss-trx-input {
      width: 100%; padding: 7px 10px; border: 1px solid #94a3b8; border-radius: 6px;
      font-size: 12px; box-sizing: border-box; margin-top: 4px;
    }
    #kss-toast-container {
      position: fixed; bottom: 20px; left: 20px; z-index: 99999; display: flex; flex-direction: column; gap: 8px;
    }
    .kss-toast {
      background: #1e293b; color: #fff; padding: 10px 16px; border-radius: 8px; font-size: 13px;
      font-weight: bold; box-shadow: 0 4px 12px rgba(0,0,0,0.25); border-left: 4px solid #22c55e;
      animation: kssSlideIn 0.25s ease;
    }
    @keyframes kssSlideIn { from { transform: translateX(-20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @media print {
      body * { visibility: hidden; }
      #kss-invoice-print-area, #kss-invoice-print-area * { visibility: visible; }
      #kss-invoice-print-area { position: fixed; left: 0; top: 0; width: 100%; }
      .no-print { display: none !important; }
    }
  `;
  document.head.appendChild(style);

  // ২. লাইভ টোস্ট নোটিফিকেশন ফাংশন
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

  // ৩. লাইভ প্রোডাক্ট সার্চ ও উইশলিস্ট ফিল্টার বার
  let wishlist = JSON.parse(localStorage.getItem('kss_wishlist') || '[]');
  let showOnlyWishlist = false;

  function setupSearchAndWishlistBar() {
    const heading = Array.from(document.querySelectorAll('h2, h3')).find(el =>
      el.innerText.includes('আমাদের পণ্যসমূহ') || el.innerText.includes('Our Products')
    );
    if (!heading || document.getElementById('kss-search-wrap')) return;

    const wrap = document.createElement('div');
    wrap.id = 'kss-search-wrap';
    wrap.innerHTML = `
      <input type="text" id="kss-live-search" placeholder="🔍 পণ্যের নাম লিখে খুঁজুন... (যেমন: চাল, ডাল, তেল, আলু)">
      <button type="button" id="kss-wish-filter-btn">❤️ পছন্দের তালিকা (${wishlist.length})</button>
    `;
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
    wishFilterBtn.addEventListener('click', () => {
      showOnlyWishlist = !showOnlyWishlist;
      wishFilterBtn.classList.toggle('active', showOnlyWishlist);
      filterProducts();
    });
  }

  // ৪. প্রতিটি পণ্যে উইশলিস্ট (❤️) ও রেটিং/রিভিউ (⭐) যোগ করা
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

      // হার্ট বাটন
      const wishBtn = document.createElement('button');
      wishBtn.type = 'button';
      wishBtn.className = 'kss-wish-btn';
      wishBtn.title = 'পছন্দের তালিকায় রাখুন';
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

      // রেটিং ও রিভিউ ব্যাজ
      const prodReviews = reviewsDB[titleKey] || [{ user: 'কাস্টমার', rating: 5, text: 'খুবই ভালো মানের তাজা পণ্য!' }];
      const avgRating = (prodReviews.reduce((s, r) => s + r.rating, 0) / prodReviews.length).toFixed(1);

      const ratingRow = document.createElement('div');
      ratingRow.className = 'kss-rating-row';
      ratingRow.innerText = `⭐ ${avgRating} (${prodReviews.length} রিভিউ)`;
      ratingRow.onclick = () => openReviewModal(titleKey, displayTitle);
      titleEl.insertAdjacentElement('afterend', ratingRow);

      // কার্টে যোগ বাটনে টোস্ট নোটিফিকেশন যুক্ত করা
      const addBtn = card.querySelector('button:not(.kss-wish-btn)');
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          showToast(`🛒 "${displayTitle}" বাজারের থলিতে যোগ হয়েছে!`);
        });
      }
    });
  }
  // ৫. কাস্টমার রিভিউ পপ-আপ মোডাল
  function openReviewModal(titleKey, displayTitle) {
    document.getElementById('kss-review-modal')?.remove();
    const reviewsDB = JSON.parse(localStorage.getItem('kss_reviews') || '{}');
    const list = reviewsDB[titleKey] || [{ user: 'কাস্টমার', rating: 5, text: 'খুবই ভালো মানের তাজা পণ্য!' }];

    const modal = document.createElement('div');
    modal.id = 'kss-review-modal';
    modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); display:flex; align-items:center; justify-content:center; z-index:99999; padding:15px;';

    const listHTML = list.map(r => `
      <div style="background:#f8fafc; border:1px solid #e2e8f0; padding:8px; border-radius:6px; margin-bottom:6px; text-align:left; font-size:12px;">
        <div style="font-weight:bold; color:#0f172a;">${r.user} — <span style="color:#d97706;">${'⭐'.repeat(r.rating)}</span></div>
        <div style="color:#475569; margin-top:2px;">${r.text}</div>
      </div>
    `).join('');

    modal.innerHTML = `
      <div style="background:#fff; max-width:380px; width:100%; padding:18px; border-radius:10px; box-shadow:0 10px 25px rgba(0,0,0,0.25);">
        <h3 style="margin:0 0 10px 0; font-size:16px; color:#16a34a;">⭐ ${displayTitle} - রিভিউ</h3>
        <div style="max-height:160px; overflow-y:auto; margin-bottom:10px;">${listHTML}</div>
        <select id="kss-rev-star" style="width:100%; padding:6px; margin-bottom:6px; border:1px solid #cbd5e1; border-radius:5px;">
          <option value="5">⭐⭐⭐⭐⭐ (৫ - অসাধারণ)</option>
          <option value="4">⭐⭐⭐⭐ (৪ - ভালো)</option>
          <option value="3">⭐⭐⭐ (৩ - মোটামুটি)</option>
        </select>
        <input type="text" id="kss-rev-text" placeholder="আপনার মতামত লিখুন..." style="width:100%; padding:7px; margin-bottom:8px; border:1px solid #cbd5e1; border-radius:5px; box-sizing:border-box;">
        <div style="display:flex; gap:8px;">
          <button type="button" id="kss-rev-submit" style="flex:1; background:#16a34a; color:#fff; border:none; padding:8px; border-radius:5px; font-weight:bold; cursor:pointer;">রিভিউ দিন</button>
          <button type="button" onclick="document.getElementById('kss-review-modal').remove()" style="background:#64748b; color:#fff; border:none; padding:8px 12px; border-radius:5px; cursor:pointer;">বন্ধ</button>
        </div>
      </div>
    `;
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

  // ৬. পেমেন্ট মেথড সিলেকশন (COD / বিকাশ / নগদ)
  let selectedPayment = 'Cash on Delivery';

  function setupPaymentMethods() {
    const form = document.getElementById('delivery-form');
    const submitBtn = form?.querySelector('.submit-btn, button[type="submit"]');
    if (!form || !submitBtn || document.getElementById('kss-payment-box')) return;

    const payBox = document.createElement('div');
    payBox.id = 'kss-payment-box';
    payBox.innerHTML = `
      <div style="font-weight:bold; color:#1e293b;">💳 পেমেন্ট মাধ্যম নির্বাচন করুন:</div>
      <div class="kss-pay-options">
        <div class="kss-pay-opt selected" data-pay="Cash on Delivery">💵 ক্যাশ অন ডেলিভারি</div>
        <div class="kss-pay-opt" data-pay="bKash">📱 বিকাশ</div>
        <div class="kss-pay-opt" data-pay="Nagad">📲 নগদ</div>
      </div>
      <div id="kss-trx-wrap">
        <div style="font-size:11px; color:#dc2626; font-weight:bold;">Send Money করুন: 01717888666 (Personal)</div>
        <input type="text" id="kss-trx-input" placeholder="বিকাশ/নগদ Transaction ID বা শেষ ৪ সংখ্যা লিখুন...">
      </div>
    `;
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

  // ৭. অর্ডার সাবমিট হলে পেমেন্ট তথ্য যুক্ত করা ও ইনভয়েস/রিসিট পপ-আপ দেখানো
  const origFetch = window.fetch;
  window.fetch = async function (...args) {
    const [url, options] = args;
    let orderPayload = null;

    if (typeof url === 'string' && url.includes('/rest/v1/orders') && options && options.method === 'POST' && options.body) {
      try {
        const bodyObj = JSON.parse(options.body);
        const trx = document.getElementById('kss-trx-input')?.value.trim();
        const payNote = selectedPayment === 'Cash on Delivery'
          ? ' [পেমেন্ট: Cash on Delivery]'
          : ` [পেমেন্ট: ${selectedPayment}${trx ? ' | TrxID: ' + trx : ''}]`;

        const attachPay = (obj) => {
          if (obj.address && !obj.address.includes('[পেমেন্ট:')) obj.address += payNote;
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
      setTimeout(() => showOrderInvoice(orderPayload), 400);
    }
    return response;
  };

  function showOrderInvoice(order) {
    document.getElementById('kss-invoice-modal')?.remove();
    const dateStr = new Date().toLocaleString('bn-BD');
    const itemsHTML = Array.isArray(order.items)
      ? order.items.map(i => `<tr><td style="padding:5px; border-bottom:1px solid #eee;">${i.title}</td><td style="padding:5px; text-align:center; border-bottom:1px solid #eee;">${i.quantity}</td><td style="padding:5px; text-align:right; border-bottom:1px solid #eee;">৳${i.price * i.quantity}</td></tr>`).join('')
      : '';

    const modal = document.createElement('div');
    modal.id = 'kss-invoice-modal';
    modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.65); display:flex; align-items:center; justify-content:center; z-index:99999; padding:15px;';

    modal.innerHTML = `
      <div id="kss-invoice-print-area" style="background:#fff; max-width:380px; width:100%; padding:20px; border-radius:10px; box-shadow:0 10px 30px rgba(0,0,0,0.3); font-family:sans-serif; color:#111;">
        <div style="text-align:center; border-bottom:2px dashed #16a34a; padding-bottom:10px; margin-bottom:10px;">
          <h3 style="margin:0; color:#16a34a;">খান সুপার শপ</h3>
          <div style="font-size:11px; color:#555;">5, Amtola Road, Jhalokathi | 📞 +8801717888666</div>
          <div style="font-size:11px; color:#333; margin-top:4px;">তারিখ: ${dateStr}</div>
        </div>
        <div style="font-size:12px; margin-bottom:10px; line-height:1.5;">
          <strong>ক্রেতা:</strong> ${order.customer_name || order.name || ''}<br>
          <strong>মোবাইল:</strong> ${order.phone_number || order.phone || ''}<br>
          <strong>ঠিকানা:</strong> ${order.address || ''}
        </div>
        <table style="width:100%; border-collapse:collapse; font-size:12px; margin-bottom:10px;">
          <thead><tr style="background:#f1f5f9;"><th style="padding:5px; text-align:left;">পণ্য</th><th style="padding:5px;">পরিমাণ</th><th style="padding:5px; text-align:right;">মূল্য</th></tr></thead>
          <tbody>${itemsHTML}</tbody>
        </table>
        <div style="text-align:right; font-size:15px; font-weight:bold; color:#dc2626; border-top:1px solid #ccc; padding-top:8px;">
          সর্বমোট বিল: ৳${order.total_amount || order.total || 0} টাকা
        </div>
        <div class="no-print" style="display:flex; gap:8px; margin-top:15px;">
          <button type="button" onclick="window.print()" style="flex:1; background:#2563eb; color:#fff; border:none; padding:9px; border-radius:6px; font-weight:bold; cursor:pointer;">🖨️ প্রিন্ট / PDF সেভ</button>
          <button type="button" onclick="document.getElementById('kss-invoice-modal').remove()" style="flex:1; background:#374151; color:#fff; border:none; padding:9px; border-radius:6px; font-weight:bold; cursor:pointer;">বন্ধ করুন</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  // সব ফিচার চালু রাখা
  setInterval(() => {
    setupSearchAndWishlistBar();
    enhanceProductCards();
    setupPaymentMethods();
  }, 700);
})();
