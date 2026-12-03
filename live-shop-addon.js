(function() {
  const customStyle = document.createElement('style');
  customStyle.innerHTML = `
    .kss-header-wrapper {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      max-width: 1200px !important;
      margin: 0 auto !important;
      padding: 10px 15px !important;
      gap: 15px !important;
      flex-wrap: wrap !important;
    }
    .kss-qr-box {
      background: #ffffff;
      padding: 6px;
      border-radius: 10px;
      text-align: center;
      box-shadow: 0 3px 10px rgba(0,0,0,0.25);
      flex-shrink: 0;
      border: 2px solid #ffd700;
    }
    .kss-qr-box img {
      width: 76px;
      height: 76px;
      display: block;
      margin: 0 auto;
    }
    .kss-qr-label {
      font-size: 9.5px;
      font-weight: bold;
      color: #111;
      margin-top: 3px;
      line-height: 1.1;
      font-family: Arial, sans-serif;
    }
    .kss-header-center {
      flex: 1 !important;
      text-align: center !important;
      min-width: 220px;
    }
    .kss-header-center h1, .kss-header-center h2 {
      margin: 0 0 4px 0 !important;
      text-align: center !important;
    }
    .kss-header-right {
      display: flex !important;
      flex-direction: column !important;
      align-items: flex-end !important;
      gap: 6px !important;
      flex-shrink: 0;
    }
    .kss-btn-row {
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
      flex-wrap: wrap !important;
      justify-content: flex-end !important;
    }
    #store-live-datetime {
      display: inline-block;
      background: rgba(0, 0, 0, 0.75);
      color: #ffd700;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: bold;
      font-family: Arial, sans-serif;
      border: 1px solid rgba(255, 255, 255, 0.25);
    }
    #kssLangBtn {
      background: #ffd700;
      color: #111;
      border: none;
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    }
    #kssLangBtn:hover {
      background: #ffea70;
    }
    @media (max-width: 768px) {
      .kss-header-wrapper {
        justify-content: center !important;
        text-align: center !important;
      }
      .kss-header-right {
        align-items: center !important;
        width: 100%;
      }
      .kss-btn-row {
        justify-content: center !important;
      }
    }
  `;
  document.head.appendChild(customStyle);

  function setupHeaderLayout() {
    const header = document.querySelector('header');
    if (!header || document.querySelector('.kss-header-wrapper')) return;

    const shopUrl = 'https://github.io';
    const qrApiUrl = `https://qrserver.com{encodeURIComponent(shopUrl)}`;

    const wrapper = document.createElement('div');
    wrapper.className = 'kss-header-wrapper';

    // বাম পাশ: QR Code
    const qrBox = document.createElement('div');
    qrBox.className = 'kss-qr-box';
    qrBox.innerHTML = `
      <img src="${qrApiUrl}" alt="Khan Super Shop QR">
      <div class="kss-qr-label">Scan Shop Link</div>
    `;

    // মাঝখান: দোকানের নাম ও ঠিকানা
    const centerBox = document.createElement('div');
    centerBox.className = 'kss-header-center';

    // ডান পাশ: ঘড়ি, স্ট্যাটাস ও বাটনসমূহ
    const rightBox = document.createElement('div');
    rightBox.className = 'kss-header-right';

    const clockEl = document.createElement('div');
    clockEl.id = 'store-live-datetime';
    clockEl.innerText = 'Loading...';
    rightBox.appendChild(clockEl);

    const btnRow = document.createElement('div');
    btnRow.className = 'kss-btn-row';

    // মূল হেডারের এলিমেন্টগুলোকে গুছিয়ে মাঝখানে ও ডানে ভাগ করে দেওয়া
    const children = Array.from(header.children);
    children.forEach(el => {
      const txt = el.innerText || '';
      if (el.tagName === 'H1' || el.tagName === 'H2' || txt.includes('Amtola') || txt.includes('01717')) {
        centerBox.appendChild(el);
      } else {
        // বাটন ও স্ট্যাটাস ব্যাজগুলো ডান পাশে যাবে
        const buttons = el.querySelectorAll('button, a');
        if (buttons.length > 0) {
          buttons.forEach(b => btnRow.appendChild(b));
          // যদি স্ট্যাটাস টেক্সট আলাদা থাকে সেটিও ডানে নেওয়া
          Array.from(el.childNodes).forEach(n => {
            if (n.nodeType === 1 && n.tagName !== 'BUTTON' && n.tagName !== 'A') {
              rightBox.appendChild(n);
            }
          });
        } else {
          rightBox.appendChild(el);
        }
      }
    });

    const langBtn = document.createElement('button');
    langBtn.type = 'button';
    langBtn.id = 'kssLangBtn';
    langBtn.innerText = '🌐 English';
    btnRow.appendChild(langBtn);

    rightBox.appendChild(btnRow);

    header.innerHTML = '';
    wrapper.appendChild(qrBox);
    wrapper.appendChild(centerBox);
    wrapper.appendChild(rightBox);
    header.appendChild(wrapper);
  }
  const DICTIONARY = [
    ["খান সুপার শপ", "Khan Super Shop"],
    ["ডার্ক মোড", "Dark Mode"],
    ["লাইট মোড", "Light Mode"],
    ["আমার অর্ডার", "My Orders"],
    ["আমাদের পণ্যসমূহ", "Our Products"],
    ["সব পণ্য", "All Products"],
    ["চাল ও ডাল", "Rice & Lentils"],
    ["তেল ও মসলা", "Oil & Spices"],
    ["আটা, ময়দা ও সুজি", "Flour & Semolina"],
    ["কাঁচাবাজার", "Fresh Vegetables"],
    ["অন্যান্য", "Others"],
    ["বাজারের থলি (Cart)", "Shopping Cart"],
    ["প্রোমো কোড / কুপন আছে?", "Have a Promo Code / Coupon?"],
    ["আপনার থলি খালি আছে। পণ্য যোগ করুন।", "Your cart is empty. Add products."],
    ["সর্বমোট:", "Total:"],
    ["টাকা", "Tk"],
    ["ডেলিভারি তথ্য", "Delivery Information"],
    ["আপনার নাম", "Your Name"],
    ["মোবাইল নম্বর", "Mobile Number"],
    ["ডেলিভারি ঠিকানা", "Delivery Address"],
    ["অর্ডার নিশ্চিত করুন", "Confirm Order"],
    ["অর্ডার করুন", "Order Now"],
    ["কার্টে যোগ করুন", "Add to Cart"],
    ["থলিতে যোগ করুন", "Add to Cart"],
    ["স্টক শেষ", "Out of Stock"],
    ["অফার শেষ হতে বাকি:", "Offer ends in:"],
    ["শেষ:", "Ends:"],
    ["এখন বন্ধ (সকাল ৮টায় ডেলিভারি শুরু)", "Closed Now (Delivery starts at 8 AM)"],
    ["এখন খোলা আছে", "Open Now"],
    ["সর্বনিম্ন", "Min"],
    ["ছাড়", "OFF"],
    ["ডেলিভারি চার্জ:", "Delivery Charge:"],
    ["অর্ডারে ফ্রি!", "Free on orders!"],
    ["স্পেশাল ক্যাম্পেইন", "Special Campaign"],
    ["পছন্দের বাজার", "Shop your favorite groceries"]
  ];

  const PLACEHOLDER_DICT = [
    ["পণ্যের নাম লিখে খুঁজুন... (যেমন: চাল, তেল, চিনি)", "Search products by name... (e.g., Rice, Oil, Sugar)"],
    ["কুপন কোড লিখুন...", "Enter coupon code..."],
    ["যেমন: মো: রহিম", "e.g., Md. Rahim"],
    ["যেমন: 017XXXXXXXX", "e.g., 017XXXXXXXX"],
    ["বাসা নং, রোড নং, এলাকা...", "House No, Road No, Area..."]
  ];

  let currentLang = localStorage.getItem('kss_lang') || 'bn';

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('kss_lang', lang);

    const btn = document.getElementById('kssLangBtn');
    if (btn) {
      btn.innerText = lang === 'bn' ? '🌐 English' : '🌐 বাংলা';
    }

    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
      const ph = el.getAttribute('placeholder');
      PLACEHOLDER_DICT.forEach(([bn, en]) => {
        if (lang === 'en' && ph.includes(bn)) {
          el.setAttribute('placeholder', ph.replace(bn, en));
        } else if (lang === 'bn' && ph.includes(en)) {
          el.setAttribute('placeholder', ph.replace(en, bn));
        }
      });
    });

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      if (parent.closest('script, style, .product-title, .prod-title, [data-product-name]')) continue;

      let text = node.nodeValue;
      if (!text || !text.trim()) continue;

      let updated = text;
      DICTIONARY.forEach(([bn, en]) => {
        if (lang === 'en' && updated.includes(bn)) {
          updated = updated.split(bn).join(en);
        } else if (lang === 'bn' && updated.includes(en)) {
          updated = updated.split(en).join(bn);
        }
      });

      if (updated !== text) {
        node.nodeValue = updated;
      }
    }
  }

  function startHeaderClock() {
    function tick() {
      const clockEl = document.getElementById('store-live-datetime');
      if (!clockEl) return;
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Dhaka'
      });
      const timeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
        timeZone: 'Asia/Dhaka'
      });
      clockEl.innerText = `📅 ${dateStr} | ⏰ ${timeStr}`;
    }
    setInterval(tick, 1000);
    tick();
  }

  function initAll() {
    setupHeaderLayout();
    startHeaderClock();

    const langBtn = document.getElementById('kssLangBtn');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const nextLang = currentLang === 'bn' ? 'en' : 'bn';
        applyLanguage(nextLang);
      });
    }

    if (currentLang === 'en') {
      setTimeout(() => applyLanguage('en'), 600);
    }

    let debounceTimer;
    const observer = new MutationObserver(() => {
      if (currentLang === 'en') {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => applyLanguage('en'), 300);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
