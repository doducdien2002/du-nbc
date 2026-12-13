// Ánh sáng chạy theo con trỏ trên thẻ sàn (chỉ với chuột, bỏ qua nếu người dùng giảm chuyển động).
(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduceMotion) return;

    document.querySelectorAll('#exchanges .partner-card[data-broker]').forEach((card) => {
        let frame = 0;
        card.addEventListener('pointermove', (event) => {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
                card.style.setProperty('--my', `${event.clientY - rect.top}px`);
                frame = 0;
            });
        });
    });
})();

// Luồng hoàn phí: sáng lần lượt từng bước khi người xem cuộn tới, dừng lại ở bước đang rê chuột.
(() => {
    const flow = document.getElementById('commission-flow');
    if (!flow) return;
    const steps = [...flow.querySelectorAll('.bc-commission-flow-step')];
    const dots = [...flow.querySelectorAll('.hn-flow-progress > i')];
    const fill = flow.querySelector('.hn-flow-progress-fill');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!steps.length) return;

    let current = -1;
    let timer = 0;
    let hovering = false;

    const show = (index) => {
        current = index;
        steps.forEach((step, i) => {
            step.classList.toggle('is-active', i === index);
            step.classList.toggle('is-done', i < index);
        });
        dots.forEach((dot, i) => dot.classList.toggle('is-on', i <= index));
        if (fill) fill.style.width = `${(index / Math.max(steps.length - 1, 1)) * 100}%`;
    };
    const tick = () => { if (!hovering) show((current + 1) % steps.length); };
    const start = () => { if (!timer) { tick(); timer = setInterval(tick, 2200); } };
    const stop = () => { clearInterval(timer); timer = 0; };

    steps.forEach((step, i) => {
        step.addEventListener('mouseenter', () => { hovering = true; show(i); });
        step.addEventListener('mouseleave', () => { hovering = false; });
    });

    if (reduceMotion) { show(steps.length - 1); return; }
    if (!('IntersectionObserver' in window)) { start(); return; }
    new IntersectionObserver((entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? start() : stop()));
    }, { threshold: 0.35 }).observe(flow);
})();

// Máy tính bảng 3D: dựng độ dày thân máy bằng các lớp xếp theo trục Z, nghiêng theo chuột.
(() => {
    const ipad = document.querySelector('.bc-home-hero-art > .bc-home-hero-ipad');
    if (!ipad) return;
    const art = ipad.parentElement;
    const DEPTH = 9;

    const body = document.createDocumentFragment();
    const back = document.createElement('span');
    back.className = 'hn-ipad-back';
    back.setAttribute('aria-hidden', 'true');
    body.appendChild(back);
    for (let z = 1; z < DEPTH; z += 1) {
        const slice = document.createElement('span');
        slice.className = 'hn-ipad-slice';
        slice.setAttribute('aria-hidden', 'true');
        // cạnh nhôm bo tròn: sáng ở giữa độ dày, tối dần về hai mặt
        const t = z / DEPTH;
        // mép nhôm: chỉ có một vệt sáng mảnh ở giữa độ dày, còn lại xám tối như cạnh máy thật trong bóng
        const light = 26 + Math.round(Math.pow(Math.sin(t * Math.PI), 6) * 30);
        slice.style.background = `linear-gradient(160deg, hsl(200 6% ${light + 12}%), hsl(200 5% ${light}%) 50%, hsl(200 5% ${light - 10}%))`;
        slice.style.transform = `translateZ(${-z}px)`;
        body.appendChild(slice);
    }
    ipad.insertBefore(body, ipad.firstChild);

    const glare = document.createElement('span');
    glare.className = 'hn-ipad-glare';
    glare.setAttribute('aria-hidden', 'true');
    ipad.appendChild(glare);

    const backlight = document.createElement('span');
    backlight.className = 'hn-ipad-backlight';
    backlight.setAttribute('aria-hidden', 'true');
    art.insertBefore(backlight, ipad);

    const ground = document.createElement('span');
    ground.className = 'hn-ipad-ground';
    ground.setAttribute('aria-hidden', 'true');
    art.appendChild(ground);

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = window.matchMedia('(min-width: 1024px)');
    if (!finePointer || reduceMotion) return;

    let frame = 0;
    const reset = () => {
        ipad.classList.remove('hn-is-tracking');
        ['--rx', '--ry', '--gx', '--gy'].forEach((name) => ipad.style.removeProperty(name));
    };
    art.addEventListener('pointermove', (event) => {
        if (!wide.matches || frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            const rect = art.getBoundingClientRect();
            const px = Math.min(Math.max((event.clientX - rect.left) / rect.width - 0.5, -0.5), 0.5);
            const py = Math.min(Math.max((event.clientY - rect.top) / rect.height - 0.5, -0.5), 0.5);
            ipad.classList.add('hn-is-tracking');
            ipad.style.setProperty('--ry', `${(-7 + px * 8).toFixed(2)}deg`);
            ipad.style.setProperty('--rx', `${(3 - py * 5).toFixed(2)}deg`);
            ipad.style.setProperty('--gx', `${(30 + px * 70).toFixed(1)}%`);
            ipad.style.setProperty('--gy', `${(15 + py * 60).toFixed(1)}%`);
        });
    });
    art.addEventListener('pointerleave', reset);
})();

// 3 bước nhận hoàn phí: sáng lần lượt từng thẻ; cảnh "Chọn sàn" có con trỏ chọn lần lượt 5 sàn.
(() => {
    const grid = document.querySelector('[data-hn-steps]');
    if (!grid) return;
    const cards = [...grid.querySelectorAll('.bc-edu-card')];
    const items = [...grid.querySelectorAll('.hn-pick-item')].filter(el => getComputedStyle(el).display !== 'none');
    const cursor = grid.querySelector('.hn-cursor');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = -1, timer = 0, pickTimer = 0, pick = 0, hovering = false;

    // con trỏ di chuyển tới sàn trước, tới nơi mới "bấm" chọn
    let pickDelay = 0;
    const choose = (i) => {
        if (!items[i]) return;
        if (cursor) cursor.style.top = `${items[i].offsetTop + 6}px`;
        clearTimeout(pickDelay);
        pickDelay = setTimeout(() => {
            items.forEach((item, n) => item.classList.toggle('is-picked', n === i));
            if (cursor) {
                cursor.classList.remove('is-click');
                void cursor.offsetWidth;
                cursor.classList.add('is-click');
            }
        }, 560);
    };
    const show = (i) => {
        current = i;
        cards.forEach((card, n) => {
            card.classList.toggle('is-active', n === i);
            card.classList.toggle('is-done', n < i);
        });
    };
    const tick = () => { if (!hovering) show((current + 1) % cards.length); };
    const start = () => {
        if (timer) return;
        tick();
        timer = setInterval(tick, 3600);
        pickTimer = setInterval(() => { pick = (pick + 1) % items.length; choose(pick); }, 1500);
    };
    const stop = () => { clearInterval(timer); clearInterval(pickTimer); timer = pickTimer = 0; };

    cards.forEach((card, i) => {
        card.addEventListener('mouseenter', () => { hovering = true; show(i); });
        card.addEventListener('mouseleave', () => { hovering = false; });
    });
    choose(0);
    if (reduceMotion) { cards.forEach((c) => c.classList.add('is-active')); return; }
    if (!('IntersectionObserver' in window)) { start(); return; }
    new IntersectionObserver((entries) => entries.forEach((e) => (e.isIntersecting ? start() : stop())), { threshold: 0.3 }).observe(grid);
})();
