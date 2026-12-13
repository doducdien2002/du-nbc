    ( () => {
        const root = document.documentElement;
        const switcher = () => document.querySelector('[data-bc-lang-switcher]');
        const button = () => document.querySelector('[data-bc-lang-toggle]');
        const flag = () => document.querySelector('[data-bc-lang-flag]');
        const code = () => document.querySelector('[data-bc-lang-code]');

        // Saved language is the source of truth. URL ?lang= is only used when explicitly supplied.
        const saved = localStorage.getItem('bcfx_lang');
        const p = new URLSearchParams(location.search);
        const q = p.get('lang');
        let lang = (saved === 'en' || saved === 'vi') ? saved : ((q === 'en' || q === 'vi') ? q : 'vi');

        // If a valid URL language is explicitly supplied, save it immediately.
        if (q === 'en' || q === 'vi')
            lang = q;
        localStorage.setItem('bcfx_lang', lang);

        root.dataset.bcfxLang = lang;
        root.lang = lang;

        const setCookie = (name, value, days=365) => {
            const d = new Date(Date.now() + days * 864e5);
            document.cookie = `${name}=${value};expires=${d.toUTCString()};path=/;SameSite=Lax`;
        }
        ;
        const clearCookie = (name) => {
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;SameSite=Lax`;
        }
        ;

        const syncGoogleCookie = () => {
            if (lang === 'en')
                setCookie('googtrans', '/vi/en');
            else
                clearCookie('googtrans');
        }
        ;
        syncGoogleCookie();

        const updateUI = () => {
            const b = button()
              , f = flag()
              , c = code();
            if (!b)
                return;
            b.setAttribute('aria-label', lang === 'en' ? 'Language selector — English' : 'Language selector — Vietnamese');
            if (c)
                c.textContent = lang.toUpperCase();
            if (f) {
                f.src = lang === 'en' ? 'assets/flags/en.svg' : 'assets/flags/vi.svg';
                f.alt = lang === 'en' ? 'English' : 'Tiếng Việt';
            }
            document.querySelectorAll('[data-bc-lang-option]').forEach(x => {
                x.setAttribute('aria-current', x.dataset.bcLangOption === lang ? 'true' : 'false');
            }
            );
        }
        ;

        const removeGoogleUI = () => {
            document.querySelectorAll('.goog-te-banner-frame,.goog-te-menu-frame,.goog-te-balloon-frame,.goog-tooltip,#goog-gt-tt,.goog-text-highlight').forEach(el => el.remove());
            document.querySelectorAll('body > .skiptranslate').forEach(el => el.remove());
            document.body.style.top = '0px';
        }
        ;

        const applyGoogle = () => {
            syncGoogleCookie();
            // Keep the selected language in both storage and URL so refresh/navigation cannot reset it.
            const u = new URL(location.href);
            u.searchParams.set('lang', lang);
            location.replace(u.toString());
        }
        ;

        const closeMenu = () => {
            const sw = switcher()
              , b = button();
            if (sw)
                sw.classList.remove('is-open');
            if (b)
                b.setAttribute('aria-expanded', 'false');
        }
        ;

        document.addEventListener('DOMContentLoaded', () => {
            updateUI();
            removeGoogleUI();

            // Keep Google UI hidden without observing every DOM mutation. A subtree-wide
            // MutationObserver here makes scroll/reveal and marquee animations lag.
            const googleUiObserver = new MutationObserver(removeGoogleUI);
            googleUiObserver.observe(document.body, {
                childList: true
            });

            const sw = switcher()
              , b = button();
            if (b)
                b.addEventListener('click', e => {
                    e.stopPropagation();
                    const open = sw?.classList.toggle('is-open');
                    b.setAttribute('aria-expanded', open ? 'true' : 'false');
                }
                );

            document.querySelectorAll('[data-bc-lang-option]').forEach(o => {
                o.addEventListener('click', () => {
                    const next = o.dataset.bcLangOption;
                    if (next !== lang) {
                        lang = next;
                        localStorage.setItem('bcfx_lang', lang);
                        applyGoogle();
                    } else
                        closeMenu();
                }
                );
            }
            );

            document.addEventListener('click', e => {
                if (sw && !sw.contains(e.target))
                    closeMenu();
            }
            );
            document.addEventListener('keydown', e => {
                if (e.key === 'Escape')
                    closeMenu();
            }
            );
        }
        );
    }
    )();
