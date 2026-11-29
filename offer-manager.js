document.addEventListener("DOMContentLoaded", async function () {
    const allElements = document.querySelectorAll('div, section');
    let offerBanner = null;

    allElements.forEach(el => {
        if (el.innerText && el.innerText.includes('মাসব্যাপী ধামাকা অফার') && el.offsetHeight < 300) {
            offerBanner = el;
        }
    });

    if (!offerBanner) return;

    try {
        // আপনার পেজে লোড থাকা supabase ক্লায়েন্ট ব্যবহার করে ডাটা আনা
        const client = window.supabaseClient || window._supabase || (typeof supabase !== 'undefined' ? supabase : null);
        if (!client) return;

        const { data, error } = await client
            .from('shop_settings')
            .select('offer_active, offer_end_time')
            .limit(1)
            .single();

        if (error || !data) return;

        if (!data.offer_active) {
            offerBanner.style.display = 'none';
            return;
        }

        offerBanner.style.display = ''; 
        if (data.offer_end_time) {
            updateCustomTimer(offerBanner, new Date(data.offer_end_time).getTime());
        }
    } catch (err) {
        console.error("Offer Manager Error:", err);
    }
});

function updateCustomTimer(banner, endTime) {
    const timerBox = Array.from(banner.querySelectorAll('div, span, p')).find(el => 
        el.innerText && el.innerText.includes('অফার শেষ হতে বাকি')
    );

    if (!timerBox) return;

    // আগের কোনো টাইমার চললে তা ওভাররাইড করার জন্য প্রতি সেকেন্ডে আপডেট
    setInterval(() => {
        const now = new Date().getTime();
        const distance = endTime - now;

        if (distance < 0) {
            banner.style.display = 'none';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)) + (days * 24);
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        timerBox.innerHTML = `⏳ অফার শেষ হতে বাকি:<br><strong style="font-size: 1.2em;">${String(hours).padStart(2, '0')}h : ${String(minutes).padStart(2, '0')}m : ${String(seconds).padStart(2, '0')}s</strong>`;
    }, 1000);
}
