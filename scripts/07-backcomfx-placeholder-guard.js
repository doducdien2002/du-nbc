    document.addEventListener('click', e => {
        const a = e.target.closest('a[href="#"]');
        if (!a)
            return;
        if (a.matches('.bc-broker-marquee-item,[data-bk-placeholder-link]') && !a.matches('[data-open-broker-detail],[data-open-exness-detail]'))
            e.preventDefault();
    }
    );
