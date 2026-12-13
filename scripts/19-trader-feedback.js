// =====================================================================
// FEEDBACK TRADER — CHỈ ĐIỀN FEEDBACK THẬT CỦA KHÁCH
// Phần "Trader nói gì về HOÀN NHANH" tự ẩn khi danh sách FEEDBACK còn trống.
// Xem trước giao diện bằng thẻ mẫu: mở trang với ?feedback-preview
//
// Mỗi feedback là một object, ví dụ:
// {
//     name: 'Anh T.',                     // tên viết tắt (đã xin phép khách)
//     meta: 'Trader Exness · Hà Nội',     // dòng phụ dưới tên
//     broker: 'exness',                   // exness | gtcfx | vtmarkets | vantage (logo nhỏ cạnh tên)
//     text: 'Nội dung khách nhắn...',     // trích nguyên văn
//     avatar: 'assets/feedback/anh-t.jpg',// tuỳ chọn; bỏ trống thì hiện chữ cái đầu
//     image: 'assets/feedback/01.jpg',    // tuỳ chọn: ảnh chụp tin nhắn / lịch sử nhận hoàn (đã che UID)
//     stars: 5,                           // tuỳ chọn, 1–5
// },
// =====================================================================
const FEEDBACK = [
];

// Số liệu thật (tuỳ chọn). Để trống [] thì không hiện hàng số liệu.
// Ví dụ: { value: 120, suffix: '+', label: 'Trader đang nhận hoàn' }, { value: 25000, prefix: '$', suffix: '+', label: 'Đã hoàn cho khách' }
const FEEDBACK_STATS = [
];

(() => {
    const root = document.querySelector('[data-hn-feedback]');
    if (!root) return;
    const preview = new URLSearchParams(location.search).has('feedback-preview');
    const SAMPLE = Array.from({ length: 6 }, (_, i) => ({
        name: `Tên khách ${i + 1}`,
        meta: 'Sàn · Tỉnh/thành',
        broker: ['exness', 'gtcfx', 'vtmarkets', 'vantage'][i % 4],
        text: '[Thẻ mẫu] Nội dung feedback thật của khách sẽ hiển thị ở đây, trích nguyên văn từ tin nhắn Zalo / Telegram.',
        stars: 5,
        sample: true,
    }));
    const list = FEEDBACK.length ? FEEDBACK : (preview ? SAMPLE : []);
    if (!list.length) return; // chưa có feedback thật → giữ ẩn

    root.hidden = false;
    if (!FEEDBACK.length && preview) root.querySelector('[data-fb-preview-note]').hidden = false;

    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const initials = (n) => esc(String(n).trim().split(/\s+/).map((w) => w[0]).slice(-2).join('').toUpperCase());

    const card = (f) => {
        const stars = f.stars ? `<span class="hn-fb-stars" aria-label="${f.stars} sao">${'★'.repeat(f.stars)}${'☆'.repeat(5 - f.stars)}</span>` : '';
        const avatar = f.avatar
            ? `<img src="${esc(f.avatar)}" alt="" loading="lazy">`
            : `<span>${initials(f.name)}</span>`;
        const logo = f.broker ? `<img class="hn-fb-broker" src="assets/logos/${esc(f.broker)}.png" alt="" width="18" height="18" loading="lazy">` : '';
        const shot = f.image ? `<a class="hn-fb-shot" href="${esc(f.image)}" target="_blank" rel="noopener"><img src="${esc(f.image)}" alt="Ảnh feedback của ${esc(f.name)}" loading="lazy"></a>` : '';
        return `<figure class="hn-fb-card${f.sample ? ' is-sample' : ''}">
            ${stars}
            <blockquote>“${esc(f.text)}”</blockquote>
            ${shot}
            <figcaption>
                <span class="hn-fb-avatar">${avatar}</span>
                <span class="hn-fb-who"><b>${esc(f.name)} ${logo}</b><small>${esc(f.meta)}</small></span>
                ${f.sample ? '' : '<span class="hn-fb-verified" title="Feedback từ khách thật">✓</span>'}
            </figcaption>
        </figure>`;
    };

    // Chia 2 hàng, chạy ngược chiều nhau; nhân đôi nội dung để vòng lặp liền mạch
    const rowsEl = root.querySelector('[data-fb-rows]');
    const rows = list.length >= 6 ? [list.filter((_, i) => i % 2 === 0), list.filter((_, i) => i % 2 === 1)] : [list];
    rowsEl.innerHTML = rows.map((items, r) => {
        let fill = items;
        while (fill.length < 6) fill = fill.concat(items); // đủ dài để phủ màn hình
        const html = fill.map(card).join('');
        const secs = Math.max(30, fill.length * 7);
        return `<div class="hn-fb-row${r % 2 ? ' is-reverse' : ''}" style="--hn-fb-dur:${secs}s">
            <div class="hn-fb-track">${html}<div class="hn-fb-dup" aria-hidden="true">${html}</div></div>
        </div>`;
    }).join('');
    rowsEl.querySelectorAll('.hn-fb-dup a').forEach((a) => a.setAttribute('tabindex', '-1'));

    // Hàng số liệu (chỉ khi có số thật), đếm lên khi cuộn tới
    const statsEl = root.querySelector('[data-fb-stats]');
    if (FEEDBACK_STATS.length) {
        statsEl.hidden = false;
        statsEl.innerHTML = FEEDBACK_STATS.map((s) =>
            `<div class="hn-fb-stat"><b data-to="${Number(s.value) || 0}" data-pre="${esc(s.prefix || '')}" data-suf="${esc(s.suffix || '')}">${esc(s.prefix || '')}0${esc(s.suffix || '')}</b><span>${esc(s.label)}</span></div>`).join('');
        const fmt = new Intl.NumberFormat('en-US');
        const run = () => statsEl.querySelectorAll('b[data-to]').forEach((b) => {
            const to = Number(b.dataset.to), t0 = performance.now();
            const tick = (now) => {
                const k = Math.min(1, (now - t0) / 1200), e = 1 - Math.pow(1 - k, 3);
                b.textContent = b.dataset.pre + fmt.format(Math.round(to * e)) + b.dataset.suf;
                if (k < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        });
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); run(); } }, { threshold: .4 });
            io.observe(statsEl);
        } else run();
    }
})();
