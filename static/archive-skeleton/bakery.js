// 首页：作品简介的展开与收起
const buttons = [...document.querySelectorAll('.work-button')];

function detail(b, on) {
    document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    b.setAttribute('aria-expanded', String(on));
}

buttons.forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-expanded') !== 'true';
    buttons.forEach(x => detail(x, false));
    detail(b, on);
    if (on && b.getBoundingClientRect().top < 0) b.scrollIntoView({block: 'start'});
}));

// 汉堡：在作品目录与个人介绍之间切换
const works = document.querySelector('#works-view'),
      info = document.querySelector('#info-view'),
      toggle = document.querySelector('.info-toggle');

let oldScroll = 0;

function switchView(on) {
    if (on) oldScroll = window.scrollY;
    works.hidden = on;
    info.hidden = !on;
    toggle.setAttribute('aria-expanded', String(on));
    toggle.setAttribute('aria-label', on ? '关闭个人信息' : '打开个人信息');
    toggle.title = on ? 'Close' : 'About';
    window.scrollTo(0, on ? 0 : oldScroll);
    toggle.focus({preventScroll: true});
}

toggle.addEventListener('click', () => switchView(info.hidden));

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        if (!info.hidden) switchView(false);
        else buttons.forEach(x => detail(x, false));
    }
});
