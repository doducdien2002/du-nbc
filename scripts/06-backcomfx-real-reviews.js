    ( () => {
        const API = 'api/reviews.php';
        const brokerNames = {
            exness: 'Exness',
            vantage: 'Vantage',
            vtmarkets: 'VT Markets'
        };

        function setStarsInput(group, value) {
            group.querySelectorAll('button[data-rating]').forEach(btn => {
                const on = Number(btn.dataset.rating) <= Number(value || 0);
                btn.classList.toggle('is-on', on);
                btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            }
            );
        }
        document.querySelectorAll('[data-review-stars]').forEach(group => {
            const form = group.closest('form');
            const hidden = form?.querySelector('input[name="rating"]');
            group.querySelectorAll('button[data-rating]').forEach(btn => btn.addEventListener('click', () => {
                if (hidden)
                    hidden.value = btn.dataset.rating;
                setStarsInput(group, btn.dataset.rating);
            }
            ));
        }
        );

        function reviewContext(slug) {
            if (slug === 'exness')
                return document.querySelector('#exness-backcom-detail');
            return document.querySelector(`[data-broker-page="${slug}"]`);
        }
        function updateHero(slug, avg, count) {
            const ctx = reviewContext(slug);
            if (!ctx || !count)
                return;
            const rating = ctx.querySelector('.bk-hero .bk-rating');
            if (!rating)
                return;
            const num = rating.querySelector('b');
            if (num)
                num.textContent = Number(avg).toFixed(1);
            let rc = rating.querySelector('.bk-rating-count');
            if (!rc) {
                rc = document.createElement('span');
                rc.className = 'bk-muted bk-rating-count';
                rating.appendChild(rc)
            }
            rc.textContent = `· ${count} đánh giá BackComFX`;
            const stars = rating.querySelector('.bk-stars');
            if (stars) {
                stars.replaceChildren();
                for (let i = 1; i <= 5; i++) {
                    const s = document.createElement('span');
                    s.textContent = '★';
                    s.className = 'bk-star';
                    if (avg >= i - .25)
                        s.classList.add('on');
                    else if (avg >= i - .75)
                        s.classList.add('half');
                    stars.appendChild(s);
                }
            }
            const tab = slug === 'exness' ? ctx.querySelector('label[for="bktab3"]') : ctx.querySelector('[data-bc-tab="review"]');
            if (tab)
                tab.textContent = `Review (${count})`;
        }
        function starText(rating) {
            const wrap = document.createElement('span');
            wrap.className = 'bc-review-stars-read';
            for (let i = 1; i <= 5; i++) {
                const s = document.createElement('span');
                s.textContent = '★';
                if (i > rating)
                    s.className = 'off';
                wrap.appendChild(s)
            }
            return wrap;
        }
        function render(section, data) {
            const avg = Number(data.average || 0)
              , count = Number(data.count || 0)
              , dist = data.distribution || {};
            const av = section.querySelector('[data-review-average]');
            if (av)
                av.textContent = count ? avg.toFixed(1) : '—';
            const ct = section.querySelector('[data-review-count]');
            if (ct)
                ct.textContent = count ? `${count} đánh giá thực từ khách BackComFX` : 'Chưa có đánh giá trên BackComFX';
            section.querySelectorAll('[data-review-dist]').forEach(row => {
                const stars = row.dataset.reviewDist;
                const n = Number(dist[stars] || 0)
                  , pct = count ? (n / count * 100) : 0;
                const bar = row.querySelector('i>b');
                if (bar)
                    bar.style.width = pct.toFixed(1) + '%';
                const em = row.querySelector('em');
                if (em)
                    em.textContent = n;
            }
            );
            const list = section.querySelector('[data-review-list]');
            if (list) {
                list.replaceChildren();
                if (!data.reviews?.length) {
                    const empty = document.createElement('div');
                    empty.className = 'bc-review-empty';
                    empty.textContent = 'Chưa có đánh giá. Bạn có thể là người đầu tiên chia sẻ trải nghiệm.';
                    list.appendChild(empty)
                } else
                    data.reviews.forEach(rv => {
                        const item = document.createElement('article');
                        item.className = 'bk-rvitem';
                        const head = document.createElement('div');
                        head.className = 'bk-rvitem-head';
                        const av = document.createElement('span');
                        av.className = 'bk-rvavatar';
                        av.textContent = (rv.display_name || '?').trim().charAt(0).toUpperCase();
                        const meta = document.createElement('div');
                        meta.className = 'bk-rvitem-meta';
                        const name = document.createElement('span');
                        name.className = 'bk-rvname';
                        name.textContent = rv.display_name || 'Khách';
                        const badge = document.createElement('i');
                        badge.className = 'bc-review-verified';
                        badge.textContent = 'ĐÃ GỬI';
                        name.appendChild(badge);
                        const date = document.createElement('span');
                        date.className = 'bk-rvdate bk-muted';
                        try {
                            date.textContent = new Date(rv.created_at).toLocaleString('vi-VN', {
                                dateStyle: 'short',
                                timeStyle: 'short'
                            })
                        } catch (_) {
                            date.textContent = rv.created_at || ''
                        }
                        meta.append(name, date);
                        const score = document.createElement('div');
                        score.className = 'bk-rvscore';
                        score.appendChild(starText(Number(rv.rating || 0)));
                        head.append(av, meta, score);
                        const p = document.createElement('p');
                        p.className = 'bk-rvtext';
                        p.textContent = rv.review_text || '';
                        item.append(head, p);
                        list.appendChild(item);
                    }
                    );
            }
            updateHero(section.dataset.reviewBroker, avg, count);
        }
        async function load(section) {
            const slug = section.dataset.reviewBroker;
            if (!slug)
                return;
            try {
                const res = await fetch(`${API}?broker=${encodeURIComponent(slug)}`, {
                    headers: {
                        Accept: 'application/json'
                    },
                    cache: 'no-store'
                });
                const data = await res.json();
                if (res.ok && data.ok)
                    render(section, data)
            } catch (_) {
                const st = section.querySelector('[data-review-form-status]');
                if (st) {
                    st.textContent = 'Không tải được đánh giá lúc này.';
                    st.className = 'bc-review-form-status is-error'
                }
            }
        }
        document.querySelectorAll('[data-review-section]').forEach(load);
        document.querySelectorAll('form[data-bc-review-form]').forEach(form => form.addEventListener('submit', async e => {
            e.preventDefault();
            const status = form.querySelector('[data-review-form-status]');
            const btn = form.querySelector('button[type="submit"]');
            const fd = new FormData(form);
            const payload = {
                broker: form.dataset.reviewBroker,
                display_name: String(fd.get('display_name') || '').trim(),
                review_text: String(fd.get('review_text') || '').trim(),
                rating: Number(fd.get('rating') || 0),
                website: String(fd.get('website') || '')
            };
            if (!payload.rating) {
                if (status) {
                    status.textContent = 'Vui lòng chọn số sao.';
                    status.className = 'bc-review-form-status is-error'
                }
                return
            }
            if (payload.display_name.length < 2 || payload.review_text.length < 10) {
                if (status) {
                    status.textContent = 'Tên tối thiểu 2 ký tự và nội dung tối thiểu 10 ký tự.';
                    status.className = 'bc-review-form-status is-error'
                }
                return
            }
            if (btn) {
                btn.disabled = true;
                btn.textContent = 'Đang gửi...'
            }
            if (status) {
                status.textContent = '';
                status.className = 'bc-review-form-status'
            }
            try {
                const res = await fetch(API, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (!res.ok || !data.ok)
                    throw new Error(data.error || 'Không gửi được đánh giá');
                if (status) {
                    status.textContent = 'Đã đăng đánh giá thành công.';
                    status.className = 'bc-review-form-status is-ok'
                }
                const stars = form.querySelector('[data-review-stars]');
                form.reset();
                if (stars)
                    setStarsInput(stars, 0);
                const section = form.closest('[data-review-section]');
                if (section)
                    render(section, data);
            } catch (err) {
                if (status) {
                    status.textContent = err?.message || 'Không gửi được đánh giá.';
                    status.className = 'bc-review-form-status is-error'
                }
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.textContent = 'Gửi đánh giá'
                }
            }
        }
        ));
    }
    )();
