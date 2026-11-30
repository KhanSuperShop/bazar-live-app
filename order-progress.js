(function () {
    // ৪টি ধাপের তালিকা
    const STEPS = [
        { label: 'অর্ডার নেওয়া হয়েছে', icon: '📝' },
        { label: 'প্যাকিং চলছে', icon: '📦' },
        { label: 'ডেলিভারির পথে', icon: '🚚' },
        { label: 'সম্পন্ন', icon: '🎉' }
    ];

    // বর্তমান স্ট্যাটাস টেক্সট অনুযায়ী ধাপ (0 থেকে 3) নির্ধারণ
    function getStepIndex(text) {
        if (text.includes('বাতিল') || text.toLowerCase().includes('cancel')) return -1;
        if (text.includes('সম্পন্ন') || text.includes('ডেলিভারি হয়েছে') || text.toLowerCase().includes('deliver')) return 3;
        if (text.includes('পথে') || text.includes('রওনা') || text.toLowerCase().includes('way') || text.toLowerCase().includes('ship')) return 2;
        if (text.includes('প্যাকিং') || text.includes('নিশ্চিত') || text.includes('প্রস্তুত') || text.toLowerCase().includes('confirm') || text.toLowerCase().includes('pack')) return 1;
        return 0; // ডিফল্ট: অপেক্ষমাণ / অর্ডার নেওয়া হয়েছে
    }

    // প্রগ্রেস বারের HTML তৈরি
    function createProgressBarHTML(stepIdx) {
        if (stepIdx === -1) {
            return `<div style="background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; padding:6px 10px; border-radius:6px; font-size:12px; font-weight:bold; text-align:center; margin:8px 0;">❌ এই অর্ডারটি বাতিল করা হয়েছে</div>`;
        }

        const stepsHTML = STEPS.map((step, idx) => {
            const isDone = idx <= stepIdx;
            const isCurrent = idx === stepIdx;
            const circleBg = isDone ? '#16a34a' : '#e2e8f0';
            const circleColor = isDone ? '#ffffff' : '#64748b';
            const textColor = isDone ? '#15803d' : '#94a3b8';
            const fontWeight = isCurrent ? 'bold' : 'normal';
            const ring = isCurrent ? 'box-shadow: 0 0 0 3px #bbf7d0;' : '';

            return `
                <div style="flex:1; display:flex; flex-direction:column; align-items:center; position:relative; z-index:2;">
                    <div style="width:26px; height:26px; border-radius:50%; background:${circleBg}; color:${circleColor}; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; ${ring}">
                        ${isDone ? (idx < stepIdx ? '✓' : step.icon) : (idx + 1)}
                    </div>
                    <div style="font-size:10px; color:${textColor}; font-weight:${fontWeight}; text-align:center; margin-top:4px; line-height:1.2;">
                        ${step.label}
                    </div>
                </div>
            `;
        }).join('');

        // সংযোগকারী সবুজ ও ধূসর লাইন
        const progressPercent = (stepIdx / (STEPS.length - 1)) * 100;

        return `
            <div style="margin: 10px 0 12px 0; padding: 10px 6px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; position: relative;">
                <div style="position: absolute; top: 22px; left: 12%; right: 12%; height: 3px; background: #e2e8f0; z-index: 1;">
                    <div style="width: ${progressPercent}%; height: 100%; background: #16a34a; transition: width 0.3s;"></div>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    ${stepsHTML}
                </div>
            </div>
        `;
    }

    // প্রতি আধা সেকেন্ডে চেক করবে "আপনার পূর্ববর্তী অর্ডারসমূহ" পপ-আপ খোলা আছে কি না
    setInterval(() => {
        const orderHeaders = Array.from(document.querySelectorAll('div, span, b, strong, h4')).filter(el =>
            el.children.length <= 2 && el.textContent.includes('অর্ডার #') && el.textContent.includes('(')
        );

        orderHeaders.forEach(headerEl => {
            const card = headerEl.closest('div[style*="border"], .order-card, div');
            if (!card || card.querySelector('.custom-order-progress')) return;

            // এই কার্ডের ভেতরে সত্যিকারের অর্ডার হেডার আছে কি না নিশ্চিত করা
            if (headerEl.parentElement && !headerEl.parentElement.querySelector('.custom-order-progress')) {
                const stepIdx = getStepIndex(headerEl.textContent);
                const wrapper = document.createElement('div');
                wrapper.className = 'custom-order-progress';
                wrapper.innerHTML = createProgressBarHTML(stepIdx);

                headerEl.parentElement.insertAdjacentElement('afterend', wrapper);
            }
        });
    }, 400);
})();
