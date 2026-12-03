(function() {
  const customStyle = document.createElement('style');
  customStyle.innerHTML = `
    .kss-header-wrapper {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      max-width: 1150px !important;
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
    .kss-qr-box svg {
      width: 78px !important;
      height: 78px !important;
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
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      text-align: center !important;
      gap: 6px !important;
    }
    .kss-top-bar {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 8px !important;
      flex-wrap: wrap !important;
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
    }
    @media (max-width: 650px) {
      .kss-header-wrapper { justify-content: center !important; }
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
            const out = i >= 0 && i <= 6 && j >= 0 && j <= 6 && (i === 0 || i === 6 || j === 0 || j === 6);
            const inn = i >= 2 && i <= 4 && j >= 2 && j <= 4;
            grid[rr][cc] = (out || inn) ? 1 : 0;
          }
        }
      }
    }
    setFinder(0, 0);
    setFinder(0, size - 7);
    setFinder(size - 7, 0);

    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        const rr = 22 + i, cc = 22 + j;
        reserved[rr][cc] = true;
        grid[rr][cc] = (Math.abs(i) === 2 || Math.abs(j) === 2 || (i === 0 && j === 0)) ? 1 : 0;
      }
    }
    for (let i = 8; i < size - 8; i++) {
      reserved[6][i] = reserved[i][6] = true;
      grid[6][i] = grid[i][6] = (i % 2 === 0) ? 1 : 0;
    }

    const bytes = [0x40 | (text.length >> 4), ((text.length & 0x0f) << 4) | (text.charCodeAt(0) >> 4)];
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      const next = i + 1 < text.length ? text.charCodeAt(i + 1) : 0;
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
    ["ডেলিভারিসহ মোট বিল:", "Grand Total (with Delivery):"],
    ["আরও", "Add"],
    ["কিনলে ডেলিভারি ফ্রি!", "more for Free Delivery!"],

  ];

  const PLACEHOLDER_DICT = [
    ["পণ্যের নাম লিখে খুঁজুন... (যেমন: চাল, তেল, চিনি)", "Search products by name... (e.g., Rice, Oil, Sugar)"],
    ["কুপন কোড লিখুন...", "Enter coupon code..."],
    ["যেমন: মো: রহিম", "e.g., Md. Rahim"],
    ["যেমন: 017XXXXXXXX", "e.g., 017XXXXXXXX"],
    ["বাসা নং, রোড নং, এলাকা...", "House No, Road No, Area..."]
  ];

  // স্থির ল্যাঙ্গুয়েজ মোড (localStorage থেকে রিড ও রাইট)
  window.KSS_LANG_MODE = localStorage.getItem('kss_lang_fixed') || 'bn';

  function enforceLanguage() {
    const lang = window.KSS_LANG_MODE;
    const btn = document.getElementById('kssLangBtn');
    if (btn) {
      const targetLabel = lang === 'bn' ? '🌐 English' : '🌐 বাংলা';
      if (btn.innerText !== targetLabel) btn.innerText = targetLabel;
    }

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
      if (!parent || parent.closest('script, style, #kssLangBtn, .product-title, .prod-title, [data-product-name]')) continue;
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
    qrBox.innerHTML = `${createQRCodeSVG(shopUrl)}<div class="kss-qr-label">Scan Shop Link</div>`;

    const centerBox = document.createElement('div');
    centerBox.className = 'kss-header-center';

    const topBar = document.createElement('div');
    topBar.className = 'kss-top-bar';
    topBar.innerHTML = `<span id="store-live-datetime">Loading...</span><button type="button" id="kssLangBtn">🌐 English</button>`;
    centerBox.appendChild(topBar);

    while (header.firstChild) {
      centerBox.appendChild(header.firstChild);
    }

    wrapper.appendChild(qrBox);
    wrapper.appendChild(centerBox);
    header.appendChild(wrapper);

    // বাটনে ক্লিক করলে ভাষা স্থিরভাবে পরিবর্তন হবে
    document.getElementById('kssLangBtn').addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      window.KSS_LANG_MODE = window.KSS_LANG_MODE === 'bn' ? 'en' : 'bn';
      localStorage.setItem('kss_lang_fixed', window.KSS_LANG_MODE);
      enforceLanguage();
    });
  }

  function startClock() {
    function tick() {
      const clockEl = document.getElementById('store-live-datetime');
      if (clockEl) {
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-GB', {
          weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka'
        });
        const timeStr = now.toLocaleTimeString('en-US', {
          hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Dhaka'
        });
        clockEl.innerText = `📅 ${dateStr} | ⏰ ${timeStr}`;
      }
      // প্রতি সেকেন্ডে বর্তমান সিলেক্ট করা ভাষা ধরে রাখবে
      enforceLanguage();
    }
    setInterval(tick, 1000);
    tick();
  }

  function init() {
    setupHeader();
    startClock();
enforceLanguage();
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', init);
} else {
init();
}
  // === নতুন ৪টি ই-কমার্স ফিচার শুরু ===
  const featStyle = document.createElement('style');
  featStyle.innerHTML = `
    /* Share বাটন (QR বক্সের নিচে) */
    #kssShareBtn {
      margin-top: 4px;
      background: #1f6391;
      color: #fff;
      border: none;
      border-radius: 5px;
      padding: 3px 7px;
      font-size: 9.5px;
      font-weight: bold;
      cursor: pointer;
      width: 100%;
      display: block;
    }
    #kssShareBtn:hover { background: #144566; }

    /* ফ্লোটিং WhatsApp ও কল বাটন (নিচের ডান কোণার আইকনের ঠিক উপরে) */
    .kss-float-wrap {
      position: fixed;
      right: 16px;
      bottom: 72px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      z-index: 9999;
    }
    .kss-float-btn {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      text-decoration: none;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      transition: transform 0.2s;
    }
    .kss-float-btn:hover { transform: scale(1.1); }
    .kss-wa-btn { background: #25D366; }
    .kss-call-btn { background: #007bff; }

    /* ফ্রি ডেলিভারি প্রোগ্রেস বার */
    #kssFreeDelBox {
      background: #fff8e1;
      border: 1px solid #ffe082;
      border-radius: 6px;
      padding: 7px 10px;
      margin: 8px 0;
      font-size: 12px;
      color: #333;
    }
    .kss-prog-bg {
      width: 100%;
      height: 7px;
      background: #e0e0e0;
      border-radius: 10px;
      overflow: hidden;
      margin-top: 5px;
    }
    .kss-prog-fill {
      height: 100%;
      background: linear-gradient(90deg, #f39c12, #27ae60);
      width: 0%;
      transition: width 0.3s ease;
    }
  `;
  document.head.appendChild(featStyle);

  // ১. ফ্লোটিং WhatsApp ও সরাসরি কল বাটন (+8801717888666)
  function initFloatingContact() {
    if (document.querySelector('.kss-float-wrap')) return;
    const phone = '8801717888666';
    const waText = encodeURIComponent('আসসালামু আলাইকুম, খান সুপার শপ থেকে কিছু পণ্য অর্ডার করতে চাই।');
    const wrap = document.createElement('div');
    wrap.className = 'kss-float-wrap';
    wrap.innerHTML = `
      <a href="https://wa.me{phone}?text=${waText}" target="_blank" class="kss-float-btn kss-wa-btn" title="WhatsApp-এ মেসেজ দিন">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M12.03 2c-5.52 0-10 4.48-10 10 0 1.76.46 3.48 1.34 5l-1.42 5.18 5.31-1.39c1.47.8 3.12 1.22 4.77 1.22 5.52 0 10-4.48 10-10s-4.48-10-10-10zm5.82 14.13c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3s.75-2.13 1.01-2.42c.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2.01.89 2.15.07.14.12.31.02.5-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.66-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.69-.17 1.37z"/></svg>
      </a>
      <a href="tel:+${phone}" class="kss-float-btn kss-call-btn" title="সরাসরি কল করুন">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
      </a>
    `;
    document.body.appendChild(wrap);
  }

  // ৪. এক ক্লিকে দোকানের লিংক শেয়ার বাটন (QR কোডের নিচে)
  function initShareShopButton() {
    const qrBox = document.querySelector('.kss-qr-box');
    if (!qrBox || document.getElementById('kssShareBtn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'kssShareBtn';
    btn.innerText = '🔗 Share Shop';
    btn.onclick = async function() {
      const shareData = {
        title: 'খান সুপার শপ - Khan Super Shop',
        text: 'ঘরে বসে তাজা বাজার ও গ্রোসারি অর্ডার করুন খান সুপার শপ থেকে:',
        url: window.location.href.split('#')[0]
      };
      if (navigator.share) {
        try { await navigator.share(shareData); } catch (e) {}
      } else {
        navigator.clipboard.writeText(shareData.url);
        btn.innerText = '✅ Link Copied!';
        setTimeout(() => { btn.innerText = '🔗 Share Shop'; }, 2000);
      }
    };
    qrBox.appendChild(btn);
  }
  // ২. কাস্টমারের নাম, মোবাইল নম্বর ও ঠিকানা অটো-সেভ
  function initAutoSaveCustomer() {
    const inputs = Array.from(document.querySelectorAll('input[type="text"], input[type="tel"], input:not([type]), textarea'));
    const nameInp = inputs.find(el => (el.placeholder || '').includes('Rahim') || (el.placeholder || '').includes('রহিম'));
    const phoneInp = inputs.find(el => (el.placeholder || '').includes('017'));
    const addrInp = inputs.find(el => el.tagName === 'TEXTAREA' || (el.placeholder || '').includes('ঠিকানা') || (el.placeholder || '').includes('Area') || (el.placeholder || '').includes('রোড'));

    if (!nameInp || !phoneInp || !addrInp) return;

    const saved = JSON.parse(localStorage.getItem('kss_customer_info') || 'null');
    if (saved) {
      if (saved.name && !nameInp.value) {
        nameInp.value = saved.name;
        nameInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (saved.phone && !phoneInp.value) {
        phoneInp.value = saved.phone;
        phoneInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (saved.address && !addrInp.value) {
        addrInp.value = saved.address;
        addrInp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }

    function saveNow() {
      const data = {
        name: nameInp.value.trim(),
        phone: phoneInp.value.trim(),
        address: addrInp.value.trim()
      };
      if (data.name || data.phone || data.address) {
        localStorage.setItem('kss_customer_info', JSON.stringify(data));
      }
    }

    [nameInp, phoneInp, addrInp].forEach(el => {
      el.addEventListener('input', saveNow);
      el.addEventListener('change', saveNow);
    });

    if (!document.getElementById('kssSavedBadge')) {
      const badge = document.createElement('div');
      badge.id = 'kssSavedBadge';
      badge.style.cssText = 'font-size:11px; color:#0e6251; background:#e8f8f5; padding:4px 8px; border-radius:4px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; border:1px solid #a3e4d7;';
      badge.innerHTML = `
        <span>💾 তথ্য অটো-সেভ চালু আছে</span>
        <button type="button" id="kssClearInfo" style="background:none; border:none; color:#c0392b; font-size:11px; cursor:pointer; text-decoration:underline; padding:0;">মুছুন</button>
      `;
      nameInp.parentElement.insertBefore(badge, nameInp.previousElementSibling || nameInp);

      document.getElementById('kssClearInfo').addEventListener('click', () => {
        localStorage.removeItem('kss_customer_info');
        nameInp.value = '';
        phoneInp.value = '';
        addrInp.value = '';
        [nameInp, phoneInp, addrInp].forEach(el => el.dispatchEvent(new Event('input', { bubbles: true })));
      });
    }
  }
    // ৩. ফ্রি ডেলিভারি প্রোগ্রেস বার (কার্ট খালি বা ভর্তি—সব অবস্থায় অটোমেটিক কাজ করবে)
  function updateFreeDeliveryBar() {
    const delNote = Array.from(document.querySelectorAll('div, p, span')).find(el =>
      el.children.length === 0 &&
      el.innerText &&
      (el.innerText.includes('অর্ডারে ফ্রি') || el.innerText.includes('ডেলিভারি ফ্রি') || el.innerText.includes('Free Delivery') || el.innerText.includes('Free on orders'))
    );
    if (!delNote) return;

    // কার্টের বর্তমান মোট (Total) টাকা বের করা
    const totalEl = Array.from(document.querySelectorAll('div, p, span, strong')).find(el =>
      el.innerText && (el.innerText.startsWith('Total:') || el.innerText.startsWith('সর্বমোট:'))
    );
    let currentTotal = 0;
    if (totalEl) {
      const bnToEn = totalEl.innerText.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
      const match = bnToEn.match(/(\d+(\.\d+)?)/);
      if (match) currentTotal = parseFloat(match[1]) || 0;
    }

    // লেখাটি থেকে অটোমেটিক বাকি টাকা বা টার্গেট লিমিট বের করা
    const bnDigitsToEn = delNote.innerText.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
    const numMatches = bnDigitsToEn.match(/\d+/g);
    let targetAmount = 1000;
    if (numMatches && numMatches.length > 0) {
      const lastNum = parseInt(numMatches[numMatches.length - 1], 10);
      // যদি 'আরও/Add' লেখা থাকে তবে currentTotal + lastNum = আসল টার্গেট (যেমন 140 + 860 = 1000)
      if (delNote.innerText.includes('আরও') || delNote.innerText.includes('Add')) {
        targetAmount = currentTotal + lastNum;
      } else {
        targetAmount = lastNum;
      }
    }

    const parentBox = delNote.parentElement;
    let barBox = document.getElementById('kssFreeDelBox');
    if (!barBox && parentBox) {
      barBox = document.createElement('div');
      barBox.id = 'kssFreeDelBox';
      barBox.innerHTML = `<div id="kssFreeDelText"></div><div class="kss-prog-bg"><div id="kssFreeDelFill" class="kss-prog-fill"></div></div>`;
      parentBox.insertAdjacentElement('afterend', barBox);
    }
    if (!barBox) return;

    const percent = Math.min(100, Math.round((currentTotal / targetAmount) * 100));
    const remaining = Math.max(0, targetAmount - currentTotal);
    const isEn = window.KSS_LANG_MODE === 'en';

    const textEl = document.getElementById('kssFreeDelText');
    const fillEl = document.getElementById('kssFreeDelFill');
    if (fillEl) fillEl.style.width = percent + '%';

    if (textEl) {
      if (currentTotal >= targetAmount) {
        textEl.innerHTML = isEn
          ? `🎉 <strong>Congrats!</strong> You unlocked <strong>FREE Delivery!</strong>`
          : `🎉 <strong>অভিনন্দন!</strong> আপনি <strong>ফ্রি ডেলিভারি</strong> পেয়েছেন!`;
        barBox.style.background = '#e8f8f5';
        barBox.style.borderColor = '#27ae60';
      } else {
        textEl.innerHTML = isEn
          ? `🚚 Add <strong>৳${remaining}</strong> more for <strong>FREE Delivery!</strong> (${percent}%)`
          : `🚚 আর মাত্র <strong>৳${remaining}</strong> টাকার পণ্য নিলে <strong>ফ্রি ডেলিভারি!</strong> (${percent}%)`;
        barBox.style.background = '#fff8e1';
        barBox.style.borderColor = '#ffe082';
      }
    }
  }
  // সবগুলো নতুন ফিচার চালু করা
  setTimeout(() => {
    initFloatingContact();
    initShareShopButton();
    initAutoSaveCustomer();
    updateFreeDeliveryBar();
  }, 800);

  setInterval(updateFreeDeliveryBar, 1000);
  // === নতুন ৪টি ই-কমার্স ফিচার শেষ ===
    // ডেলিভারি চার্জ ও কার্টের লেখা যেন কখনোই না লাফায় (তাৎক্ষণিক স্থির অনুবাদ)
  const instantCartObserver = new MutationObserver(() => {
    if (window.KSS_LANG_MODE === 'en') {
      enforceLanguage();
    }
  });
  instantCartObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
})();
