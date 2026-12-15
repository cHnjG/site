(() => {
    'use strict';

    // 旧版三栏目录的移动端切换及滚动位置
    const grid = document.querySelector('.archive-grid');

    if (grid) {
        const mq = matchMedia('(max-width:760px)'),
              panels = [...grid.querySelectorAll('[data-panel]')],
              profile = grid.querySelector('.profile'),
              toggles = [...grid.querySelectorAll('[data-open]')];
        let active = '', last = null;

        function sync() {
            const mobile = mq.matches;
            panels.forEach(p => {
                const on = mobile && p.dataset.panel === active;
                p.classList.toggle('is-open', on);
                p.inert = mobile && !on;
            });
            grid.classList.toggle('has-panel', mobile && !!active);
            profile.inert = mobile && !!active;
            toggles.forEach(b => b.setAttribute('aria-expanded', String(mobile && b.dataset.open === active)));
        }

        function open(name, focus = true) {
            active = name;
            sync();
            if (focus) panels.find(p => p.dataset.panel === name)?.querySelector('.panel-close')?.focus();
        }

        function close(focus = true) {
            active = '';
            sync();
            if (focus) last?.focus();
        }

        toggles.forEach(b => b.addEventListener('click', () => {
            last = b;
            open(b.dataset.open);
        }));
        grid.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => close()));
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && active && mq.matches) close();
        });
        mq.addEventListener('change', () => {
            if (!mq.matches) active = '';
            sync();
        });

        const key = 'archive-state:' + location.pathname;
        try {
            const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
            if (saved) {
                active = mq.matches && panels.some(p => p.dataset.panel === saved.active) ? saved.active : '';
                [profile, ...panels].forEach(p => {
                    p.scrollTop = saved.scroll?.[p.id] || 0;
                });
            }
        } catch {}
        sync();

        addEventListener('pagehide', () => {
            try {
                sessionStorage.setItem(key, JSON.stringify({
                    active,
                    scroll: Object.fromEntries([profile, ...panels].map(p => [p.id, p.scrollTop]))
                }));
            } catch {}
        });
    }

    // 阅读页：目录浮层的显示、隐藏与键盘操作
    const book = document.querySelector('.book');

    if (book) {
        const btn = book.querySelector('[data-toc-toggle]'),
              toc = book.querySelector('.book-toc'),
              content = book.querySelector('.book-content'),
              home = book.querySelector('.book-home'),
              symbol = btn?.querySelector('.book-menu-symbol');
        if (!btn || !toc) return;

        function show(on, focus = true) {
            toc.hidden = !on;
            btn.setAttribute('aria-expanded', String(on));
            if (symbol) symbol.textContent = on ? '×' : '≡';
            btn.setAttribute('aria-label', on ? '关闭目录' : '打开目录');
            book.classList.toggle('is-toc-open', on);
            content.inert = on;
            if (home) home.inert = on;
            if (on) {
                toc.scrollTop = 0;
                if (focus) (toc.querySelector('[aria-current=page]') || toc.querySelector('a'))?.focus({preventScroll: true});
            } else if (focus) btn.focus({preventScroll: true});
        }

        book.setContents = show;
        btn.addEventListener('click', () => show(toc.hidden));
        if (book.dataset.defaultToc === 'true' || location.hash === '#contents') show(true, false);
        toc.querySelectorAll('[data-toc-close]').forEach(b => b.addEventListener('click', () => show(false)));

        toc.addEventListener('click', e => {
            if (e.target === toc || e.target.closest('a')) show(false);
        });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && !toc.hidden) show(false);
            if (e.key === 'Tab' && !toc.hidden) {
                const items = [btn, ...[...toc.querySelectorAll('a,button,summary')].filter(el => el.getClientRects().length)],
                      i = items.indexOf(document.activeElement);
                if (e.shiftKey && i <= 0) {
                    e.preventDefault();
                    items.at(-1)?.focus();
                } else if (!e.shiftKey && i === items.length - 1) {
                    e.preventDefault();
                    btn.focus();
                }
            }
        });
    }
})();
