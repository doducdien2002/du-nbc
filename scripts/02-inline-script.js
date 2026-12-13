                (function() {
                    var root = document.querySelector('.bc-broker-marquee');
                    if (!root)
                        return;
                    var rows = Array.from(root.querySelectorAll('.bc-broker-marquee-row'));
                    if (!rows.length)
                        return;

                    function prepareRow(row) {
                        if (!row || row.dataset.marqueePrepared === '1')
                            return;
                        var track = row.querySelector('.bc-broker-marquee-track');
                        var first = track && track.querySelector('.bc-broker-marquee-set');
                        if (!track || !first)
                            return;
                        var sourceItems = Array.from(first.children);
                        if (!sourceItems.length)
                            return;
                        if (sourceItems.length === 1) {
                            track.classList.add('is-static');
                            row.classList.add('is-single');
                            row.setAttribute('data-logo-count', '1');
                            row.dataset.marqueePrepared = '1';
                            return;
                        }
                        var originals = sourceItems.map(function(n) {
                            return n.cloneNode(true)
                        });
                        var target = Math.max(row.clientWidth || 0, root.clientWidth || 0, window.innerWidth || 0) * 1.15;
                        var guard = 0;
                        while (first.scrollWidth < target && guard < 12) {
                            originals.forEach(function(n) {
                                var c = n.cloneNode(true);
                                c.setAttribute('aria-hidden', 'true');
                                c.setAttribute('tabindex', '-1');
                                c.querySelectorAll && c.querySelectorAll('img').forEach(function(img) {
                                    img.setAttribute('alt', '')
                                });
                                first.appendChild(c)
                            });
                            guard++;
                        }
                        var clone = first.cloneNode(true);
                        clone.setAttribute('aria-hidden', 'true');
                        clone.querySelectorAll('a').forEach(function(a) {
                            a.setAttribute('tabindex', '-1')
                        });
                        clone.querySelectorAll('img').forEach(function(img) {
                            img.setAttribute('alt', '');
                            img.removeAttribute('loading')
                        });
                        track.appendChild(clone);
                        row.dataset.marqueePrepared = '1';
                    }

                    function activate(index) {
                        if (!rows.length)
                            return 0;
                        index = ((index % rows.length) + rows.length) % rows.length;
                        rows.forEach(function(row, i) {
                            var active = i === index;
                            row.classList.toggle('is-active', active);
                            row.hidden = !active;
                            row.setAttribute('aria-hidden', active ? 'false' : 'true');
                        });
                        requestAnimationFrame(function() {
                            prepareRow(rows[index]);
                            // Force a reflow so a freshly revealed track starts its marquee animation reliably.
                            var track = rows[index] && rows[index].querySelector('.bc-broker-marquee-track');
                            if (track && !track.classList.contains('is-static')) {
                                track.style.animation = 'none';
                                void track.offsetWidth;
                                track.style.animation = '';
                            }
                        });
                        return index;
                    }

                    var rotate = root.classList.contains('bc-rotate-rows') && rows.length > 1;
                    if (!rotate) {
                        rows.forEach(function(row) {
                            row.hidden = false;
                            row.classList.add('is-active');
                            row.setAttribute('aria-hidden', 'false');
                            prepareRow(row)
                        });
                        return;
                    }

                    var interval = Math.max(60000, parseInt(root.getAttribute('data-rotate-ms') || '300000', 10) || 300000);
                    var signature = rows.map(function(row) {
                        return row.getAttribute('data-marquee-row') || ''
                    }).join('-');
                    var key = 'bcfx_marquee_row_rotation_v3';
                    var now = Date.now()
                      , state = {
                        index: 0,
                        nextAt: now + interval,
                        count: rows.length,
                        interval: interval,
                        signature: signature
                    };
                    try {
                        var saved = JSON.parse(localStorage.getItem(key) || 'null');
                        if (saved && saved.count === rows.length && saved.interval === interval && saved.signature === signature && Number.isFinite(saved.index) && Number.isFinite(saved.nextAt))
                            state = saved;
                    } catch (e) {}
                    if (state.nextAt <= now) {
                        var steps = Math.floor((now - state.nextAt) / interval) + 1;
                        state.index = (state.index + steps) % rows.length;
                        state.nextAt += steps * interval;
                    }
                    state.index = activate(state.index);
                    function save() {
                        try {
                            localStorage.setItem(key, JSON.stringify(state))
                        } catch (e) {}
                    }
                    save();
                    function schedule() {
                        var delay = Math.max(250, state.nextAt - Date.now());
                        setTimeout(function() {
                            var t = Date.now()
                              , steps = Math.max(1, Math.floor((t - state.nextAt) / interval) + 1);
                            state.index = (state.index + steps) % rows.length;
                            state.nextAt += steps * interval;
                            activate(state.index);
                            save();
                            schedule();
                        }, delay);
                    }
                    schedule();
                }
                )();
