    ( () => {
        const modal = document.getElementById('broker-backcom-detail');
        if (!modal)
            return;
        const dialog = modal.querySelector('.bc-detail-dialog');
        const scroll = modal.querySelector('[data-broker-detail-scroll]');
        const title = modal.querySelector('#bc-broker-detail-title');
        const toast = modal.querySelector('[data-broker-copytoast]');
        const pages = [...modal.querySelectorAll('[data-broker-page]')];
        let lastFocused = null
          , closeTimer = null
          , toastTimer = null;

        const brokerNames = {
            vantage: 'Vantage',
            vtmarkets: 'VT Markets',
            gtcfx: 'GTCFX',
            fpg: 'FPG'
        };
        function setTab(page, tab='rebate') {
            page.querySelectorAll('[data-bc-tab]').forEach(b => b.classList.toggle('is-active', b.dataset.bcTab === tab));
            page.querySelectorAll('[data-bc-panel]').forEach(p => p.classList.toggle('is-active', p.dataset.bcPanel === tab));
            if (scroll)
                scroll.scrollTop = 0;
        }
        function setGuide(page, which='new') {
            page.querySelectorAll('[data-bc-guide]').forEach(b => b.classList.toggle('is-active', b.dataset.bcGuide === which));
            page.querySelectorAll('[data-bc-guide-panel]').forEach(p => p.classList.toggle('is-active', p.dataset.bcGuidePanel === which));
        }
        function hardCloseExness() {
            const ex = document.getElementById('exness-backcom-detail');
            if (ex && !ex.hidden) {
                ex.classList.remove('is-open');
                ex.hidden = true;
                ex.setAttribute('aria-hidden', 'true');
            }
        }
        function openBroker(slug, tab='rebate') {
            const page = pages.find(p => p.dataset.brokerPage === slug);
            if (!page)
                return;
            hardCloseExness();
            clearTimeout(closeTimer);
            lastFocused = document.activeElement;
            pages.forEach(p => p.hidden = p !== page);
            page.hidden = false;
            setTab(page, tab);
            setGuide(page, 'new');
            if (title)
                title.textContent = brokerNames[slug] || slug;
            modal.hidden = false;
            modal.setAttribute('aria-hidden', 'false');
            document.documentElement.classList.add('bc-detail-lock');
            requestAnimationFrame( () => modal.classList.add('is-open'));
            // Rescan the newly visible broker page so Google Translate also translates the full detail category.
            setTimeout( () => window.BCFX_I18N?.refreshGoogle?.(), 80);
            setTimeout( () => window.BCFX_I18N?.refreshGoogle?.(), 700);
            setTimeout( () => window.BCFX_I18N?.refreshGoogle?.(), 1800);
            setTimeout( () => modal.querySelector('[data-broker-detail-close]')?.focus({
                preventScroll: true
            }), 40);
        }
        function closeBroker() {
            if (modal.hidden)
                return;
            modal.classList.remove('is-open');
            modal.setAttribute('aria-hidden', 'true');
            document.documentElement.classList.remove('bc-detail-lock');
            closeTimer = setTimeout( () => modal.hidden = true, 240);
            if (lastFocused && typeof lastFocused.focus === 'function')
                lastFocused.focus({
                    preventScroll: true
                });
        }
        document.addEventListener('click', e => {
            const opener = e.target.closest('[data-open-broker-detail]');
            if (opener) {
                e.preventDefault();
                openBroker(opener.dataset.openBrokerDetail, opener.dataset.brokerStartTab || 'rebate');
                return;
            }
            if (!modal.hidden && e.target.closest('[data-open-exness-detail]'))
                closeBroker();
        }
        );
        modal.querySelectorAll('[data-broker-detail-close]').forEach(x => x.addEventListener('click', closeBroker));
        modal.addEventListener('click', e => {
            const page = e.target.closest('[data-broker-page]');
            const tab = e.target.closest('[data-bc-tab]');
            if (page && tab) {
                e.preventDefault();
                setTab(page, tab.dataset.bcTab);
                return;
            }
            const g = e.target.closest('[data-bc-guide]');
            if (page && g) {
                e.preventDefault();
                setGuide(page, g.dataset.bcGuide);
                return;
            }
            const arrow = e.target.closest('.bk-acct-arrow');
            if (page && arrow) {
                const track = arrow.closest('.bk-acct-sec')?.querySelector('.bk-acct-track');
                if (track) {
                    const card = track.querySelector('.bk-acct');
                    const step = (card?.getBoundingClientRect().width || 270) + 10;
                    track.scrollBy({
                        left: Number(arrow.dataset.dir || 1) * step,
                        behavior: 'smooth'
                    });
                }
                return;
            }
            const copy = e.target.closest('.bk-copy');
            if (copy) {
                e.preventDefault();
                const text = copy.dataset.code || copy.textContent.trim();
                copyText(text).then(ok => {
                    if (ok) {
                        copy.classList.add('is-copied');
                        setTimeout( () => copy.classList.remove('is-copied'), 1200);
                        showToast(text.length > 60 ? 'Đã sao chép nội dung' : 'Đã sao chép ' + text);
                    }
                }
                );
                return;
            }
            const sc = e.target.closest('[data-bc-close-scroll]');
            if (sc) {
                e.preventDefault();
                const id = sc.dataset.bcCloseScroll;
                closeBroker();
                setTimeout( () => document.getElementById(id)?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                }), 260);
            }
        }
        );
        function fallbackCopy(text) {
            const a = document.createElement('textarea');
            a.value = text;
            a.readOnly = true;
            a.style.cssText = 'position:fixed;opacity:0';
            document.body.appendChild(a);
            a.select();
            const ok = document.execCommand('copy');
            a.remove();
            return ok;
        }
        async function copyText(text) {
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(text);
                    return true;
                }
                return fallbackCopy(text);
            } catch (_) {
                return fallbackCopy(text)
            }
        }
        function showToast(msg) {
            if (!toast)
                return;
            toast.textContent = msg;
            toast.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout( () => toast.classList.remove('show'), 1600)
        }

        // Search the source-provided symbol tables without relying on copied inline scripts.
        modal.querySelectorAll('.bcq').forEach(root => {
            const inp = root.querySelector('.bcq-search');
            if (!inp)
                return;
            inp.addEventListener('input', function() {
                const q = this.value.trim().toLowerCase();
                root.querySelectorAll('.bcq-row').forEach(r => r.style.display = (!q || (r.dataset.sym || '').includes(q)) ? '' : 'none');
                root.querySelectorAll('.bcq-grow').forEach(g => {
                    let n = g.nextElementSibling
                      , vis = false;
                    while (n && !n.classList.contains('bcq-grow')) {
                        if (n.classList.contains('bcq-row') && n.style.display !== 'none') {
                            vis = true;
                            break
                        }
                        n = n.nextElementSibling
                    }
                    g.style.display = vis ? '' : 'none'
                }
                )
            })
        }
        );

        modal.querySelectorAll('form[data-bc-local-review]').forEach(form => form.addEventListener('submit', e => {
            e.preventDefault();
            showToast('Form review đang ở chế độ giao diện — cần backend để lưu thật.')
        }
        ));

        // Persistent repeating 24-hour offer cycle. Same end time is shared across all broker detail pages.
        const STORAGE_KEY = 'backcomfx_offer_cycle_end_v3';
        const DAY = 24 * 60 * 60 * 1000;
        let cycleMemoryEnd = 0;
        function cycleEnd() {
            const now = Date.now();
            let end = cycleMemoryEnd;
            try {
                end = Number(localStorage.getItem(STORAGE_KEY) || 0) || end
            } catch (_) {}
            if (!end || end <= now) {
                if (end) {
                    const passed = Math.floor((now - end) / DAY) + 1;
                    end += passed * DAY
                } else
                    end = now + DAY;
                cycleMemoryEnd = end;
                try {
                    localStorage.setItem(STORAGE_KEY, String(end))
                } catch (_) {}
            }
            return end
        }
        function renderTimers() {
            const end = cycleEnd()
              , left = Math.max(0, end - Date.now())
              , total = Math.ceil(left / 1000)
              , h = Math.floor(total / 3600)
              , m = Math.floor((total % 3600) / 60)
              , s = total % 60
              , pad = n => String(n).padStart(2, '0');
            modal.querySelectorAll('.bk-cta-timer').forEach(group => {
                const H = group.querySelector('[data-t="h"]')
                  , M = group.querySelector('[data-t="m"]')
                  , S = group.querySelector('[data-t="s"]');
                if (H)
                    H.textContent = pad(h);
                if (M)
                    M.textContent = pad(m);
                if (S)
                    S.textContent = pad(s)
            }
            )
        }
        renderTimers();
        setInterval(renderTimers, 1000);

        document.addEventListener('keydown', e => {
            if (modal.hidden)
                return;
            if (e.key === 'Escape')
                closeBroker();
            if (e.key === 'Tab' && dialog) {
                const f = [...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
                if (!f.length)
                    return;
                const first = f[0]
                  , last = f[f.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus()
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus()
                }
            }
        }
        );
    }
    )();

    document.addEventListener('click', e => {
        const a = e.target.closest('[data-exness-close-scroll]');
        if (!a)
            return;
        e.preventDefault();
        const ex = document.getElementById('exness-backcom-detail');
        if (ex) {
            ex.classList.remove('is-open');
            ex.hidden = true;
            ex.setAttribute('aria-hidden', 'true');
            document.documentElement.classList.remove('bc-detail-lock');
        }
        setTimeout( () => document.getElementById(a.dataset.exnessCloseScroll)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        }), 30);
    }
    );
