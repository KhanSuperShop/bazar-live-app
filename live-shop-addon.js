(function() {
  const customStyle = document.createElement('style');
  customStyle.innerHTML = `
    .cart-container {
      position: sticky !important;
      top: 15px !important;
      align-self: flex-start !important;
    }
    @media (max-width: 850px) {
      .cart-container { position: static !important; }
    }
    .kss-header-wrapper {
      display: flex !important; align-items: center !important; justify-content: space-between !important;
      max-width: 1150px !important; margin: 0 auto !important; padding: 10px 15px !important; gap: 15px !important; flex-wrap: wrap !important;
    }
    .kss-qr-box {
      background: #ffffff; padding: 6px; border-radius: 10px; text-align: center;
      box-shadow: 0 3px 10px rgba(0,0,0,0.25); flex-shrink: 0; border: 2px solid #ffd700;
    }
    .kss-qr-box svg { width: 78px !important; height: 78px !important; display: block; margin: 0 auto; }
    .kss-qr-label { font-size: 9.5px; font-weight: bold; color: #111; margin-top: 3px; line-height: 1.1; font-family: Arial, sans-serif; }
    #kssShareBtn {
      margin-top: 4px; background: #1f6391; color: #fff; border: none; border-radius: 5px;
      padding: 3px 7px; font-size: 9.5px; font-weight: bold; cursor: pointer; width: 100%; display: block;
    }
    .kss-header-center { flex: 1 !important; display: flex !important; flex-direction: column !important; align-items: center !important; text-align: center !important; gap: 6px !important; }
    .kss-top-bar { display: flex !important; align-items: center !important; justify-content: center !important; gap: 8px !important; flex-wrap: wrap !important; }
    #store-live-datetime {
      display: inline-block; background: rgba(0, 0, 0, 0.75); color: #ffd700; padding: 4px 12px;
      border-radius: 20px; font-size: 12px; font-weight: bold; font-family: monospace;
      border: 1px solid rgba(255, 255, 255, 0.25); min-width: 225px;
    }
    #kssLangBtn { background: #ffd700; color: #111; border: none; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; cursor: pointer; }
    .kss-float-wrap { position: fixed; right: 16px; bottom: 72px; display: flex; flex-direction: column; gap: 10px; z-index: 9999; }
    .kss-float-btn { width: 46px; height: 46px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; text-decoration: none; box-shadow: 0 4px 12px rgba(0,0,0,0.3); font-size: 20px; }
    .kss-wa-btn { background: #25D366; }
    .kss-call-btn { background: #007bff; }
        /* ডেলিভারি বক্সের উচ্চতা স্থির রাখা যাতে ১ বা ২ লাইনে কখনোই না লাফায় */
    div[style*="dashed"], div[style*="e8f5e9"], div[style*="f0fdf4"] {
      min-height: 62px !important;
      display: flex !important;
      flex-direction: column !important;
      justify-content: center !important;
    }
  `;
  document.head.appendChild(customStyle);

  function createQRCodeSVG(text) {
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
        if (grid[r][c]) rects += `<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="#000"/>`;
      }
    }
    return `<svg viewBox="0 0 ${size + 4} ${size + 4}" xmlns="http://w3.org"><rect width="100%" height="100%" fill="#fff"/>${rects}</svg>`;
  }

  /* ওয়েবসাইটের সাধারণ লেখাগুলোর বাংলা-ইংরেজি ডিকশনারি (লম্বা বাক্য আগে রাখা হয়েছে) */
  const DICTIONARY = [
    ["দোকান এখন খোলা (দ্রুত ডেলিভারি চলছে)", "Shop Open Now (Fast Delivery Available)"],
    ["এখন বন্ধ (সকাল ৮টায় ডেলিভারি শুরু)", "Closed Now (Delivery starts at 8 AM)"],
    ["আপনার থলি খালি আছে। পণ্য যোগ করুন।", "Your cart is empty. Add products."],
    ["প্রোমো কোড / কুপন আছে?", "Have a Promo Code / Coupon?"],
    ["পণ্য লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...", "Loading products, please wait..."],
    ["অর্ডার সম্পন্ন করুন", "Complete Order"],
    ["অর্ডার নিশ্চিত করুন", "Confirm Order"],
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
    ["আপনার নাম", "Your Name"],
    ["মোবাইল নাম্বার", "Mobile Number"],
    ["মোবাইল নম্বর", "Mobile Number"],
    ["পূর্ণাঙ্গ ঠিকানা", "Full Address"],
    ["ডেলিভারি ঠিকানা", "Delivery Address"],
    ["কার্টে যোগ করুন", "Add to Cart"],
    ["থলিতে যোগ করুন", "Add to Cart"],
    ["অফার শেষ:", "Offer ends:"],
    ["স্টক শেষ", "Out of Stock"],
    ["সর্বমোট:", "Total:"],
    ["সর্বনিম্ন", "Min"],
    ["টাকা", "Tk"],
    ["ছাড়", "OFF"],
    ["আরও", "Add"]
  ];

  const PLACEHOLDER_DICT = [
    ["পণ্যের নাম লিখে খুঁজুন... (যেমন: চাল, তেল, চিনি)", "Search products by name... (e.g., Rice, Oil, Sugar)"],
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
      if (!parent) continue;

      /* প্রোডাক্টের নাম (h3, h4) ও বিবরণ (p) অনুবাদ থেকে বাদ রাখা হলো যাতে যেমন লিখেছেন তেমনই থাকে */
      if (parent.closest('script, style, #kssLangBtn, #kssSavedBadge, .product-card h3, .product-card h4, .product-card p, .product-title, .prod-title, .product-desc')) {
        continue;
      }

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

  function setupHeader() {
    const header = document.querySelector('header');
    if (!header || document.querySelector('.kss-header-wrapper')) return;
    const shopUrl = window.location.href.split('#')[0].split('?')[0];
    const wrapper = document.createElement('div');
    wrapper.className = 'kss-header-wrapper';

    const qrBox = document.createElement('div');
    qrBox.className = 'kss-qr-box';
    qrBox.innerHTML = `${createQRCodeSVG(shopUrl)}<div class="kss-qr-label">Scan Shop Link</div><button type="button" id="kssShareBtn">🔗 Share Shop</button>`;

    const centerBox = document.createElement('div');
    centerBox.className = 'kss-header-center';
    const topBar = document.createElement('div');
    topBar.className = 'kss-top-bar';
    topBar.innerHTML = `<span id="store-live-datetime">Loading...</span><button type="button" id="kssLangBtn">🌐 English</button>`;
    centerBox.appendChild(topBar);
    while (header.firstChild) centerBox.appendChild(header.firstChild);

    wrapper.appendChild(qrBox); wrapper.appendChild(centerBox); header.appendChild(wrapper);

    document.getElementById('kssLangBtn').addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      window.KSS_LANG_MODE = window.KSS_LANG_MODE === 'bn' ? 'en' : 'bn';
      localStorage.setItem('kss_lang_fixed', window.KSS_LANG_MODE);
      enforceLanguage();
    });

    document.getElementById('kssShareBtn').addEventListener('click', async function() {
      if (navigator.share) {
        try { await navigator.share({ title: 'Khan Super Shop', url: shopUrl }); } catch (e) {}
      } else {
        navigator.clipboard.writeText(shopUrl);
        this.innerText = '✅ Copied!';
        setTimeout(() => { this.innerText = '🔗 Share Shop'; }, 2000);
      }
    });
  }

  function initFloatingContact() {
    if (document.querySelector('.kss-float-wrap')) return;
    const phone = '8801717888666';
    const wrap = document.createElement('div');
    wrap.className = 'kss-float-wrap';
    wrap.innerHTML = `
      <a href="https://wa.me${phone}" target="_blank" class="kss-float-btn kss-wa-btn" title="WhatsApp">💬</a>
      <a href="tel:+${phone}" class="kss-float-btn kss-call-btn" title="Call Now">📞</a>
    `;
    document.body.appendChild(wrap);
  }

  function initAutoSaveCustomer() {
    const nameInp = document.getElementById('user-name');
    const phoneInp = document.getElementById('user-phone');
    const addrInp = document.getElementById('user-address');
    if (!nameInp || !phoneInp || !addrInp) return;

    function fillSaved() {
      try {
        const saved = JSON.parse(localStorage.getItem('kss_customer_info') || 'null');
        if (saved) {
          if (saved.name && !nameInp.value) nameInp.value = saved.name;
          if (saved.phone && !phoneInp.value) phoneInp.value = saved.phone;
          if (saved.address && !addrInp.value) addrInp.value = saved.address;
        }
      } catch (e) {}
    }

    fillSaved();
    setTimeout(fillSaved, 800);

    if (!nameInp.dataset.kssBound) {
      nameInp.dataset.kssBound = 'true';
      const saveNow = () => {
        localStorage.setItem('kss_customer_info', JSON.stringify({
          name: nameInp.value.trim(),
          phone: phoneInp.value.trim(),
          address: addrInp.value.trim()
        }));
      };
      [nameInp, phoneInp, addrInp].forEach(el => {
        el.addEventListener('input', saveNow);
        el.addEventListener('change', saveNow);
      });
    }

    if (!document.getElementById('kssSavedBadge')) {
      const badge = document.createElement('div');
      badge.id = 'kssSavedBadge';
      badge.style.cssText = 'font-size:11px; color:#0e6251; background:#e8f8f5; padding:5px 8px; border-radius:4px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; border:1px solid #a3e4d7;';
      badge.innerHTML = `<span>💾 তথ্য অটো-সেভ চালু আছে</span><button type="button" id="kssClearInfo" style="background:none; border:none; color:#c0392b; font-size:11px; cursor:pointer; text-decoration:underline; padding:0;">মুছুন</button>`;
      const form = document.getElementById('delivery-form');
      if (form) form.insertBefore(badge, form.firstChild);

      document.getElementById('kssClearInfo').addEventListener('click', () => {
        localStorage.removeItem('kss_customer_info');
        nameInp.value = ''; phoneInp.value = ''; addrInp.value = '';
      });
    }
  }

  function startClockAndLangSync() {
    setInterval(() => {
      const clockEl = document.getElementById('store-live-datetime');
      if (clockEl) {
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' });
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Dhaka' });
        clockEl.innerText = `📅 ${dateStr} | ⏰ ${timeStr}`;
      }
    }, 1000);

    /* নতুন কোনো প্রোডাক্ট বা কুপন লোড হলে শুধু ভাষাই সিঙ্ক করবে, কোনো ডম বক্স যোগ করবে না (তাই লাফালাফি হবে না) */
        let isTranslating = false;
        let langTimer;
        const observer = new MutationObserver(() => {
      if (isTranslating) return;
      clearTimeout(langTimer);
      langTimer = setTimeout(() => {
        isTranslating = true;
        enforceLanguage();
        setTimeout(() => { isTranslating = false; }, 100);
      }, 300);
    });
    observer.observe(document.body, { childList: true, subtree: true });

  function init() {
    setupHeader();
    initFloatingContact();
    initAutoSaveCustomer();
    enforceLanguage();
    startClockAndLangSync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
