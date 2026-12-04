(function() {
  const customStyle = document.createElement('style');
  customStyle.innerHTML = `
    /* ১. ডানপাশের Shopping Cart এক জায়গায় স্থির (Sticky) রাখা */
    .main-layout {
      display: flex !important;
      align-items: flex-start !important;
      gap: 20px !important;
    }
    .products-container {
      flex: 1 !important;
      min-width: 0 !important;
    }
    .cart-container {
      position: sticky !important;
      top: 15px !important;
      max-height: calc(100vh - 30px) !important;
      overflow-y: auto !important;
      flex-shrink: 0 !important;
    }
    @media (max-width: 850px) {
      .main-layout { flex-direction: column !important; }
      .cart-container { position: static !important; max-height: none !important; width: 100% !important; }
    }

    /* ২. হেডার ও ঘড়ি স্থির রাখা (Layout shift বন্ধ করা) */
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
    #kssShareBtn:hover { background: #144566; }
    .kss-header-center { flex: 1 !important; display: flex !important; flex-direction: column !important; align-items: center !important; text-align: center !important; gap: 6px !important; }
    .kss-top-bar { display: flex !important; align-items: center !important; justify-content: center !important; gap: 8px !important; flex-wrap: wrap !important; min-height: 28px; }
    #store-live-datetime {
      display: inline-block; background: rgba(0, 0, 0, 0.75); color: #ffd700; padding: 4px 12px;
      border-radius: 20px; font-size: 12px; font-weight: bold; font-family: monospace;
      border: 1px solid rgba(255, 255, 255, 0.25); min-width: 225px;
    }
    #kssLangBtn { background: #ffd700; color: #111; border: none; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; cursor: pointer; }
    .kss-float-wrap { position: fixed; right: 16px; bottom: 72px; display: flex; flex-direction: column; gap: 10px; z-index: 9999; }
    .kss-float-btn { width: 46px; height: 46px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; text-decoration: none; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
    .kss-wa-btn { background: #25D366; }
    .kss-call-btn { background: #007bff; }

    /* ৩. ডেলিভারি বার স্থির রাখা */
    #kssFreeDelBox {
      background: #fff8e1; border: 1px solid #ffe082; border-radius: 6px; padding: 8px 10px;
      margin: 8px 0; font-size: 12px; color: #333; min-height: 44px; box-sizing: border-box;
    }
    #kssFreeDelText { line-height: 1.4; min-height: 18px; }
    .kss-prog-bg { width: 100%; height: 7px; background: #e0e0e0; border-radius: 10px; overflow: hidden; margin-top: 6px; }
    .kss-prog-fill { height: 100%; background: linear-gradient(90deg, #f39c12, #27ae60); width: 0%; transition: width 0.3s ease; }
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
  const DICTIONARY = [
    ["খান সুপার শপ", "Khan Super Shop"], ["ডার্ক মোড", "Dark Mode"], ["লাইট মোড", "Light Mode"],
    ["আমার অর্ডার", "My Orders"], ["আমাদের পণ্যসমূহ", "Our Products"], ["বাজারের থলি (Cart)", "Shopping Cart"],
    ["আপনার থলি খালি আছে। পণ্য যোগ করুন।", "Your cart is empty. Add products."], ["সর্বমোট:", "Total:"],
    ["টাকা", "Tk"], ["ডেলিভারি তথ্য", "Delivery Information"], ["আপনার নাম", "Your Name"],
    ["মোবাইল নাম্বার", "Mobile Number"], ["পূর্ণাঙ্গ ঠিকানা", "Full Address"], ["অর্ডার সম্পন্ন করুন", "Complete Order"]
  ];

  const PLACEHOLDER_DICT = [
    ["যেমন: মো: রহিম", "e.g., Md. Rahim"],
    ["যেমন: 017XXXXXXXX", "e.g., 017XXXXXXXX"],
    ["গ্রাম/রোড, থানা, জেলা উল্লেখ করুন", "Village/Road, Thana, District"]
  ];

  window.KSS_LANG_MODE = localStorage.getItem('kss_lang_fixed') || 'bn';

  function enforceLanguage() {
    const lang = window.KSS_LANG_MODE;
    const btn = document.getElementById('kssLangBtn');
    if (btn) btn.innerText = lang === 'bn' ? '🌐 English' : '🌐 বাংলা';

    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
      const ph = el.getAttribute('placeholder');
      PLACEHOLDER_DICT.forEach(([bn, en]) => {
        if (lang === 'en' && ph.includes(bn)) el.setAttribute('placeholder', ph.replace(bn, en));
        else if (lang === 'bn' && ph.includes(en)) el.setAttribute('placeholder', ph.replace(en, bn));
      });
    });

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest('script, style, #kssLangBtn, #kssFreeDelBox, #kssSavedBadge, .product-title, .prod-title')) continue;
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
      window.KSS_LANG_MODE = window.KSS_LANG_MODE === 'bn' ? 'en' : 'bn';
      localStorage.setItem('kss_lang_fixed', window.KSS_LANG_MODE);
      enforceLanguage();
      updateFreeDeliveryBar(true);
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
      <a href="https://wa.me{phone}" target="_blank" class="kss-float-btn kss-wa-btn" title="WhatsApp">💬</a>
      <a href="tel:+${phone}" class="kss-float-btn kss-call-btn" title="Call Now">📞</a>
    `;
    document.body.appendChild(wrap);
  }

  /* ৪. সরাসরি আইডি ধরে ১০০% কার্যকর অটো-সেভ */
  function initAutoSaveCustomer() {
    const nameInp = document.getElementById('user-name');
    const phoneInp = document.getElementById('user-phone');
    const addrInp = document.getElementById('user-address');
    if (!nameInp || !phoneInp || !addrInp) return;

    try {
      const saved = JSON.parse(localStorage.getItem('kss_customer_info') || 'null');
      if (saved) {
        if (saved.name) nameInp.value = saved.name;
        if (saved.phone) phoneInp.value = saved.phone;
        if (saved.address) addrInp.value = saved.address;
      }
    } catch (e) {}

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

  /* ৫. লাফালাফি বন্ধ করে স্থির ডেলিভারি বার */
  let lastDelState = '';
  function updateFreeDeliveryBar(force = false) {
    const totalEl = document.getElementById('total-price');
    let currentTotal = 0;
    if (totalEl) {
      const bnToEn = totalEl.innerText.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
      const match = bnToEn.match(/(\d+(\.\d+)?)/);
      if (match) currentTotal = parseFloat(match[1]) || 0;
    }

    const isEn = window.KSS_LANG_MODE === 'en';
    const currentState = `${currentTotal}_${isEn}`;
    if (!force && currentState === lastDelState && document.getElementById('kssFreeDelBox')) return;
    lastDelState = currentState;

    const totalContainer = document.querySelector('.total-amount');
    let barBox = document.getElementById('kssFreeDelBox');
    if (!barBox && totalContainer) {
      barBox = document.createElement('div');
      barBox.id = 'kssFreeDelBox';
      barBox.innerHTML = `<div id="kssFreeDelText"></div><div class="kss-prog-bg"><div id="kssFreeDelFill" class="kss-prog-fill"></div></div>`;
      totalContainer.insertAdjacentElement('afterend', barBox);
    }
    if (!barBox) return;

    const targetAmount = 1000;
    const percent = Math.min(100, Math.round((currentTotal / targetAmount) * 100));
    const remaining = Math.max(0, targetAmount - currentTotal);

    document.getElementById('kssFreeDelFill').style.width = percent + '%';
    const textEl = document.getElementById('kssFreeDelText');
    if (currentTotal >= targetAmount) {
      textEl.innerHTML = isEn ? `🎉 <strong>Congrats!</strong> FREE Delivery unlocked!` : `🎉 <strong>অভিনন্দন!</strong> আপনি <strong>ফ্রি ডেলিভারি</strong> পেয়েছেন!`;
      barBox.style.background = '#e8f8f5'; barBox.style.borderColor = '#27ae60';
    } else {
      textEl.innerHTML = isEn ? `🚚 Delivery: ৳30 | Add <strong>৳${remaining}</strong> for FREE Delivery!` : `🚚 ডেলিভারি চার্জ: ৳৩০ | আর <strong>৳${remaining}</strong> কিনলে <strong>ফ্রি ডেলিভারি!</strong>`;
      barBox.style.background = '#fff8e1'; barBox.style.borderColor = '#ffe082';
    }
  }

  function startClockAndSync() {
    setInterval(() => {
      const clockEl = document.getElementById('store-live-datetime');
      if (clockEl) {
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' });
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Dhaka' });
        clockEl.innerText = `📅 ${dateStr} | ⏰ ${timeStr}`;
      }
    }, 1000);

    const totalEl = document.getElementById('total-price');
    if (totalEl) {
      new MutationObserver(() => updateFreeDeliveryBar(false)).observe(totalEl, { childList: true, characterData: true, subtree: true });
    }
  }

  function init() {
    setupHeader();
    initFloatingContact();
    initAutoSaveCustomer();
    updateFreeDeliveryBar(true);
    enforceLanguage();
    startClockAndSync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
