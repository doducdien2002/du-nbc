(function () {
    const fallbackLogo = (label) => {
        const name = normalizeLabel(label).replace(/[<>&"]/g, '');
        const initials = name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() || '')
            .join('') || 'M';
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
<rect width="640" height="360" rx="44" fill="#08111f"/>
<circle cx="118" cy="96" r="126" fill="#60a5fa" opacity=".32"/>
<circle cx="542" cy="288" r="138" fill="#2563eb" opacity=".22"/>
<rect x="46" y="46" width="548" height="268" rx="34" fill="#111c2e" opacity=".94" stroke="#93c5fd" stroke-opacity=".25"/>
<text x="320" y="163" text-anchor="middle" fill="#f8fafc" font-family="Arial,sans-serif" font-size="82" font-weight="900">${initials}</text>
<text x="320" y="232" text-anchor="middle" fill="#bfdbfe" font-family="Arial,sans-serif" font-size="38" font-weight="800">${name}</text>
</svg>`;
        return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
    };

    const normalizeLabel = (value) => String(value || 'HOÀN NHANH')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 28) || 'HOÀN NHANH';

    const markFallbackHost = (img) => {
        const label = normalizeLabel(img.getAttribute('alt') || img.closest('a')?.getAttribute('aria-label'));
        img.setAttribute('alt', label);
        img.dataset.staticFallbackLabel = label;
        const host = img.closest('.partner-logo-box,.bc-broker-marquee-item,.bk-logo,.bk-broker-logo,.bc-logo-stack span,.vrpop-logos span') || img.parentElement;
        if (host) {
            host.dataset.staticLogoLabel = label;
            host.classList.add('static-logo-fallback-host');
        }
    };

    // Logo chính thức của từng sàn, khớp theo tên (bỏ dấu cách/ký tự đặc biệt).
    const brokerLogoFiles = {
        exness: 'exness', xm: 'xm', vantage: 'vantage', hfm: 'hfm', ecmarkets: 'ecmarkets',
        vtmarkets: 'vtmarkets', scex: 'scex', gtcfx: 'gtcfx', lbx: 'lbx', fpmarkets: 'fpmarkets',
        xtb: 'xtb', icmarkets: 'icmarkets', fxpro: 'fxpro', ebc: 'ebc', aiprime: 'aiprime',
        ultimamarkets: 'ultimamarkets', wetrade: 'wetrade', cxm: 'cxm', atfx: 'atfx',
        fpg: 'fpg', fortuneprimeglobal: 'fpg', bcr: 'bcr', puprime: 'puprime',
        justmarkets: 'justmarkets', dbg: 'dbg', dbgmarkets: 'dbg', eto: 'eto', etomarkets: 'eto',
    };
    const brokerLogos = Object.fromEntries(
        Object.entries(brokerLogoFiles).map(([key, file]) => [key, `assets/logos/${file}.png`])
    );

    const brokerKey = (value) => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');

    const applyLocalBrokerLogos = () => {
        document.querySelectorAll('.partner-logo-box img, .bk-arc-logo img, .bk-logo img, .bk-others-logo img, .vrpop-logos img').forEach((img) => {
            const key = brokerKey(img.getAttribute('alt') || img.closest('[aria-label]')?.getAttribute('aria-label'));
            const logo = brokerLogos[key];
            if (!logo) return;
            img.dataset.staticFallback = '';
            img.dataset.localBrokerLogo = 'true';
            img.removeAttribute('srcset');
            img.removeAttribute('sizes');
            if (img.parentElement?.tagName === 'PICTURE') {
                img.parentElement.querySelectorAll('source').forEach((source) => source.remove());
            }
            img.src = logo;
        });
    };

    const applyImageFallback = (img) => {
        if (!img) return;
        const src = img.getAttribute('src') || '';
        if (img.dataset.staticFallback === 'true' && src.startsWith('data:image/svg+xml;base64,')) return;
        img.dataset.staticFallback = 'true';
        markFallbackHost(img);
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        if (img.parentElement?.tagName === 'PICTURE') {
            img.parentElement.querySelectorAll('source').forEach((source) => source.remove());
        }
        img.src = fallbackLogo(img.getAttribute('alt') || img.closest('a')?.getAttribute('aria-label'));
    };

    const scanBrokenImages = () => {
        document.querySelectorAll('img').forEach((img) => {
            if (img.complete && img.naturalWidth === 0) {
                applyImageFallback(img);
            }
        });
    };

    const applyHoanNhanhBrand = () => {
        document.title = 'Hoàn phí giao dịch FX là gì? Cách nhận | HOÀN NHANH';
        document.querySelectorAll('.toolbar-brand').forEach((brand) => {
            brand.setAttribute('aria-label', 'HOÀN NHANH - Về trang chủ');
            brand.innerHTML = '<img class="hoan-nhanh-logo" src="assets/hoan-nhanh-logo.png?v=20261121-transparent-logo-v3" alt="Logo HOÀN NHANH" fetchpriority="high" decoding="async">';
        });
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach((node) => {
            node.nodeValue = node.nodeValue
                .replace(/maofast/gi, 'HOÀN NHANH')
                .replace(/(^|[^@\/\w.])backcom\s*fx(?![\w.])/gi, '$1HOÀN NHANH');
        });
        document.querySelectorAll('[aria-label]').forEach((el) => {
            el.setAttribute('aria-label', el.getAttribute('aria-label')
                .replace(/maofast/gi, 'HOÀN NHANH')
                .replace(/(^|[^@\/\w.])backcom\s*fx(?![\w.])/gi, '$1HOÀN NHANH'));
        });
    };

    window.addEventListener('error', (event) => {
        if (event.target && event.target.tagName === 'IMG') {
            applyImageFallback(event.target);
        }
    }, true);

    document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.classList.remove('vrpop-lock');
        document.querySelectorAll('a[href="index.php"]').forEach((a) => a.setAttribute('href', '#top'));
        document.querySelectorAll('a[href="vrace.php"]').forEach((a) => a.setAttribute('href', '#exchanges'));
        applyHoanNhanhBrand();
        setTimeout(applyHoanNhanhBrand, 900);
        setTimeout(applyHoanNhanhBrand, 2400);
        applyLocalBrokerLogos();
        setTimeout(applyLocalBrokerLogos, 900);
        setTimeout(applyLocalBrokerLogos, 2400);
        scanBrokenImages();
        setTimeout(scanBrokenImages, 700);
        setTimeout(scanBrokenImages, 1800);
        setTimeout(scanBrokenImages, 3600);
        setTimeout(scanBrokenImages, 6500);
        const imageFallbackTimer = setInterval(scanBrokenImages, 1200);
        setTimeout(() => clearInterval(imageFallbackTimer), 30000);

        const observer = new MutationObserver((mutations) => {
            let shouldScan = false;
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node && node.nodeType === 1 && (node.tagName === 'IMG' || node.querySelector?.('img'))) {
                        shouldScan = true;
                    }
                });
            });
            if (shouldScan) setTimeout(scanBrokenImages, 250);
        });
        observer.observe(document.body, { childList: true, subtree: true });
    });

    window.addEventListener('load', () => {
        scanBrokenImages();
    });
})();
