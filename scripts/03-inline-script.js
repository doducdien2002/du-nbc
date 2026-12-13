                                                        (function() {
                                                            var root = document.getElementById("bcq-1");
                                                            if (!root)
                                                                return;
                                                            var inp = root.querySelector('.bcq-search');
                                                            if (!inp)
                                                                return;
                                                            inp.addEventListener('input', function() {
                                                                var q = this.value.trim().toLowerCase();
                                                                var rows = root.querySelectorAll('.bcq-row');
                                                                rows.forEach(function(r) {
                                                                    r.style.display = (!q || (r.getAttribute('data-sym') || '').indexOf(q) !== -1) ? '' : 'none'
                                                                });
                                                                root.querySelectorAll('.bcq-grow').forEach(function(g) {
                                                                    var n = g.nextElementSibling
                                                                      , vis = !1;
                                                                    while (n && !n.classList.contains('bcq-grow')) {
                                                                        if (n.classList.contains('bcq-row') && n.style.display !== 'none') {
                                                                            vis = !0;
                                                                            break
                                                                        }
                                                                        n = n.nextElementSibling
                                                                    }
                                                                    g.style.display = vis ? '' : 'none'
                                                                })
                                                            })
                                                        }
                                                        )()
