// Bảng "Có và không có hoàn phí": chọn sàn + số lot, đếm số tiền, hiện dần khi cuộn tới.
(() => {
    const root = document.querySelector('[data-hn-cmp]');
    if (!root) return;
    const $ = (sel) => root.querySelector(sel);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
    const money = (v) => '$' + fmt.format(Math.round(v));
    const MAX_MONTH = 200 * 40; // 200 lot × mức cao nhất, để vẽ thanh tỉ lệ

    let lots = 50;
    let chip = root.querySelector('.hn-cmp-chip.is-active');
    let shown = 0;
    let raf = 0;

    const countTo = (target) => {
        cancelAnimationFrame(raf);
        const out = $('[data-cmp-month]');
        if (reduce) { out.textContent = money(target); shown = target; return; }
        const from = shown;
        const start = performance.now();
        const dur = 900;
        const step = (now) => {
            const t = Math.min(1, (now - start) / dur);
            const e = 1 - Math.pow(1 - t, 3);
            shown = from + (target - from) * e;
            out.textContent = money(shown);
            if (t < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
    };

    const update = (animate = true) => {
        const rate = Number(chip.dataset.rate);
        const name = chip.textContent.trim();
        const month = lots * rate;
        $('[data-cmp-desc]').textContent = `${lots} lot/tháng tại ${name}`;
        $('[data-cmp-rate]').textContent = `${name} $${rate}/lot`;
        $('[data-cmp-year]').textContent = money(month * 12);
        $('[data-cmp-miss]').textContent = money(month);
        $('[data-cmp-bar]').style.width = Math.max(4, Math.min(100, (month / MAX_MONTH) * 100)) + '%';
        if (animate) {
            countTo(month);
            const cell = $('.hn-cmp-cell--us.hn-cmp-money');
            cell.classList.remove('is-bump');
            void cell.offsetWidth;
            cell.classList.add('is-bump');
        } else {
            $('[data-cmp-month]').textContent = money(month);
            shown = month;
        }
    };

    root.addEventListener('click', (e) => {
        const lotBtn = e.target.closest('[data-cmp-lot]');
        const brokerBtn = e.target.closest('[data-cmp-broker]');
        if (lotBtn) {
            lots = Number(lotBtn.dataset.cmpLot);
            root.querySelectorAll('[data-cmp-lot]').forEach((b) => {
                const on = b === lotBtn;
                b.classList.toggle('is-active', on);
                b.setAttribute('aria-pressed', on);
            });
            update();
        } else if (brokerBtn) {
            chip = brokerBtn;
            root.querySelectorAll('[data-cmp-broker]').forEach((b) => {
                const on = b === brokerBtn;
                b.classList.toggle('is-active', on);
                b.setAttribute('aria-pressed', on);
            });
            update();
        }
    });

    // Hiện dần các dòng và đếm số khi bảng vào màn hình
    $('[data-cmp-month]').textContent = '$0';
    $('[data-cmp-bar]').style.width = '0%';
    const reveal = () => { root.classList.add('is-in'); setTimeout(() => update(true), reduce ? 0 : 650); };
    if (!('IntersectionObserver' in window) || reduce) { root.classList.add('is-in'); update(false); return; }
    const io = new IntersectionObserver((entries) => {
        if (entries.some((en) => en.isIntersecting)) { io.disconnect(); reveal(); }
    }, { threshold: 0.2 });
    io.observe(root);
})();
