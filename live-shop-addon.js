(function() {
  // ১. কাস্টম CSS স্টাইল (বামে QR, ডানে সব লেখা ও বাটন এক সাইডে)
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
    .kss-header-right {
      flex: 1 !important;
      display: flex !important;
      flex-direction: column !important;
      align-items: flex-end !important;
      text-align: right !important;
      gap: 6px !important;
    }
    .kss-header-right * {
      text-align: right !important;
    }
    .kss-header-right div,
    .kss-header-right p,
    .kss-header-right h1,
    .kss-header-right h2 {
      margin-left: auto !important;
      margin-right: 0 !important;
    }
    .kss-top-bar {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 8px !important;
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
    @media (max-width: 650px) {
      .kss-header-wrapper {
        justify-content: center !important;
      }
      .kss-header-right,
      .kss-top-bar {
        align-items: center !important;
        text-align: center !important;
        justify-content: center !important;
      }
      .kss-header-right div,
      .kss-header-right p,
      .kss-header-right h1,
      .kss-header-right h2 {
        margin-left: auto !important;
        margin-right: auto !important;
        text-align: center !important;
      }
    }
  `;
  document.head.appendChild(customStyle);

  // ২. সম্পূর্ণ অফলাইন পিওর JS QR Code জেনারেটর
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
            const inOuter = i >= 0 && i <= 6 && j >= 0 && j <= 6 && (i === 0 || i === 6 || j === 0 || j === 6);
            const inInner = i >= 2 && i <= 4 && j >= 2 && j <= 4;
            grid[rr][cc] = (inOuter || inInner) ? 1 : 0;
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
            const mask = ((row + cc) % 2 === 0) ? 1 : 0;
            grid[row][cc] = b ^ mask;
            bitIdx++;
          }
        }
      }
    }

    let rects = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c]) {
          rects += `<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="#000"/>`;
        }
      }
    }
    return `<svg viewBox="0 0 ${size + 4} ${size + 4}" xmlns="http://w3.org"><rect width="100%" height="100%" fill="#fff"/>${rects}</svg>`;
  }

  // ৩. হেডার লেআউট সেটআপ
  function setupHeaderLayout() {
    const header = document.querySelector('header');
    if (!header || document.querySelector('.kss-header-wrapper')) return;

    const shopUrl = window.location.href.split('#')[0].split('?')[0];

    const wrapper = document.createElement('div');
    wrapper.className = 'kss-header-wrapper';

    const qrBox = document.createElement('div');
    qrBox.className = 'kss-qr-box';
    qrBox.innerHTML = `
      ${createQRCodeSVG(shopUrl)}
      <div class="kss-qr-label">Scan Shop Link</div>
    `;

    const rightBox = document.createElement('div');
    rightBox.className = 'kss-header-right';

    const topBar = document.createElement('div');
    topBar.className = 'kss-top-bar';
    topBar.innerHTML = `
      <span id="store-live-datetime">Loading...</span>
      <button type="button" id="kssLangBtn">🌐 English</button>
    `;
    rightBox.appendChild(topBar);

    while (header.firstChild) {
      rightBox.appendChild(header.firstChild);
    }

    wrapper.appendChild(qrBox);
    wrapper.appendChild(rightBox);
    header.appendChild(wrapper);

    function alignHeaderRight() {
      const isMobile = window.innerWidth <= 650;
      rightBox.querySelectorAll('div, p, h1, h2').forEach(el => {
        if (el.classList.contains('kss-top-bar')) return;
        if (!isMobile) {
          el.style.setProperty('text-align', 'right', 'important');
          el.style.setProperty('margin-left', 'auto', 'important');
          el.style.setProperty('margin-right', '0', 'important');
          if (getComputedStyle(el).display === 'flex') {
            el.style.setProperty('justify-content', 'flex-end', 'important');
          }
        } else {
          el.style.setProperty('text-align', 'center', 'important');
          el.style.setProperty('margin-left', 'auto', 'important');
          el.style.setProperty('margin-right', 'auto', 'important');
        }
      });
    }
    alignHeaderRight();
    window.addEventListener('resize', alignHeaderRight);
  }

  // ৪. বাংলা ↔ ইংরেজি অনুবাদ ডিকশনারি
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
clockEl.innerText = 📅 ${dateStr} | ⏰ ${timeStr};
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
