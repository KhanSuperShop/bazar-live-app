(function() {
  // ১. কাস্টম CSS স্টাইল (হেডার লেআউট, QR বক্স এবং ল্যাঙ্গুয়েজ বাটন)
  const customStyle = document.createElement('style');
  customStyle.innerHTML = `
    .kss-header-wrapper {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      max-width: 1150px !important;
      margin: 0 auto !important;
      padding: 8px 15px !important;
      gap: 15px !important;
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
      width: 78px;
      height: 78px;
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
    .kss-header-right {
      text-align: right !important;
      flex: 1 !important;
    }
    .kss-header-right * {
      text-align: right !important;
    }
    .kss-top-controls {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: flex-end;
      margin-top: 6px;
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
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    }
    #kssLangBtn:hover {
      background: #ffea70;
    }
    @media (max-width: 600px) {
      .kss-header-wrapper {
        padding: 6px 10px !important;
        gap: 10px !important;
      }
      .kss-qr-box img {
        width: 62px;
        height: 62px;
      }
      .kss-qr-label {
        font-size: 8px;
      }
    }
  `;
  document.head.appendChild(customStyle);

  // ২. হেডারকে বাম (QR) ও ডান (লেখা) দুই ভাগে সাজানো
  function setupHeaderLayout() {
    const header = document.querySelector('header');
    if (!header || document.querySelector('.kss-header-wrapper')) return;

    const shopUrl = 'https://khansupershop.github.io/bazar-live-app/';
    const qrApiUrl = `https://qrserver.com{encodeURIComponent(shopUrl)}`;

    const wrapper = document.createElement('div');
    wrapper.className = 'kss-header-wrapper';

    const qrBox = document.createElement('div');
    qrBox.className = 'kss-qr-box';
    qrBox.innerHTML = `
      <img src="${qrApiUrl}" alt="Shop QR Code">
      <div class="kss-qr-label">Scan Shop Link</div>
    `;

    const rightBox = document.createElement('div');
    rightBox.className = 'kss-header-right';

    while (header.firstChild) {
      rightBox.appendChild(header.firstChild);
    }

    // লাইভ ঘড়ি ও ভাষা পরিবর্তনের বাটন যুক্ত করা
    const controlsBar = document.createElement('div');
    controlsBar.className = 'kss-top-controls';
    controlsBar.innerHTML = `
      <span id="store-live-datetime">Loading...</span>
      <button type="button" id="kssLangBtn">🌐 English</button>
    `;
    rightBox.appendChild(controlsBar);

    wrapper.appendChild(qrBox);
    wrapper.appendChild(rightBox);
    header.appendChild(wrapper);
  }
  // ৩. ওয়েবসাইটের স্থির লেখাগুলোর বাংলা-ইংরেজি ডিকশনারি (পণ্যের নাম স্পর্শ করবে না)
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
    ["অর্ডারে ফ্রি!", "Free on orders!"]
  ];

  const PLACEHOLDER_DICT = [
    ["পণ্যের নাম লিখে খুঁজুন... (যেমন: চাল, তেল, চিনি)", "Search products by name... (e.g., Rice, Oil, Sugar)"],
    ["কুপন কোড লিখুন...", "Enter coupon code..."],
    ["যেমন: মো: রহিম", "e.g., Md. Rahim"],
    ["যেমন: 017XXXXXXXX", "e.g., 017XXXXXXXX"],
    ["বাসা নং, রোড নং, এলাকা...", "House No, Road No, Area..."]
  ];

  let currentLang = localStorage.getItem('kss_lang') || 'bn';

  // শুধুমাত্র নির্দিষ্ট টেক্সট ও প্লেসহোল্ডার অনুবাদ করবে, প্রোডাক্ট টাইটেল বা দাম পরিবর্তন করবে না
  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('kss_lang', lang);

    const btn = document.getElementById('kssLangBtn');
    if (btn) {
      btn.innerText = lang === 'bn' ? '🌐 English' : '🌐 বাংলা';
    }

    // প্লেসহোল্ডার পরিবর্তন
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

    // পেজের সাধারণ টেক্সট নোড পরিবর্তন (প্রোডাক্টের নামের এলিমেন্ট বাদ দিয়ে)
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      // প্রোডাক্ট কার্ডের টাইটেল বা স্ক্রিপ্ট ট্যাগ এড়িয়ে যাবে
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
  // ৪. লাইভ ইংরেজি তারিখ ও সময়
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

  // ৫. সবকিছু চালু করা ও বাটন ইভেন্ট সেট করা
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

    // আগে থেকে ইংরেজি সিলেক্ট করা থাকলে পেজ লোড হওয়ার পর অনুবাদ করবে
    if (currentLang === 'en') {
      setTimeout(() => applyLanguage('en'), 600);
    }

    // ডাইনামিকভাবে নতুন কোনো মেসেজ বা কার্ট আপডেট হলে সেটিকেও বর্তমান ভাষায় রাখবে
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
