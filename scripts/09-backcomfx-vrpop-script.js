    ( () => {
        const pop = document.getElementById('vrpop')
          , close = document.getElementById('vrpop-x');
        if (!pop || !close)
            return;
        const KEY = 'backcomfx_popup_closed_until_admin_v1'
          , WAIT = 30 * 60 * 1000;
        let timer = null;
        const hide = (remember=true) => {
            if (timer) {
                clearTimeout(timer);
                timer = null
            }
            pop.classList.remove('on');
            pop.setAttribute('aria-hidden', 'true');
            pop.style.pointerEvents = 'none';
            document.documentElement.classList.remove('vrpop-lock');
            if (remember)
                try {
                    localStorage.setItem(KEY, String(Date.now() + WAIT))
                } catch (_) {}
        }
        ;
        window.BackComFXPopupClose = hide;
        const show = () => {
            let until = 0;
            try {
                until = Number(localStorage.getItem(KEY) || 0)
            } catch (_) {}
            if (until > Date.now())
                return;
            /* Do not interrupt a broker detail or an open mobile menu. Retry once the user is idle. */
            if (document.querySelector('.bc-detail-modal.is-open') || document.querySelector('#site-toolbar.is-menu-open') || document.querySelector('#vr-site-toolbar.is-menu-open')) {
                timer = setTimeout(show, 1200);
                return;
            }
            pop.style.pointerEvents = '';
            pop.classList.add('on');
            pop.setAttribute('aria-hidden', 'false');
            document.documentElement.classList.add('vrpop-lock');
            setTimeout( () => {
                try {
                    close.focus({
                        preventScroll: true
                    })
                } catch (_) {}
            }
            , 50)
        }
        ;
        const closeEvent = (e) => {
            e.preventDefault();
            e.stopPropagation();
            hide(true)
        }
        ;
        close.addEventListener('pointerdown', closeEvent, true);
        close.addEventListener('click', closeEvent, true);
        pop.addEventListener('click', e => {
            if (e.target === pop)
                hide(true)
        }
        );
        pop.querySelectorAll('[data-vrpop-go]').forEach(a => a.addEventListener('click', () => hide(true)));
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && pop.classList.contains('on'))
                hide(true)
        }
        );
        const autoOpen = document.documentElement.dataset.vrpopAuto === 'true';
        if (autoOpen)
            timer = setTimeout(show, 900);
        else
            hide(false);
    }
    )();
