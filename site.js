document.documentElement.classList.add('js');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Содержимое остаётся видимым даже без поддержки анимаций.
function markChange(element) {
    if (reducedMotion.matches || !element.animate) return;
    element.animate([
        {opacity: .65, transform: 'translateY(5px)'},
        {opacity: 1, transform: 'translateY(0)'}
    ], {duration: 260, easing: 'ease-out'});
}

if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
            if (!isIntersecting) continue;
            target.classList.add('in-view');
            reveal.unobserve(target);
        }
    }, {rootMargin: '0px 0px -5% 0px'});
    document.querySelectorAll('.flow, .editions, .columns, .section.split > *, .phones, .chooser, .duet').forEach(
        element => reveal.observe(element)
    );
}

// Мягкая кромка только у интерактивных карточек. Кадры запрашиваются при движении мыши.
const preciseLight = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
for (const card of document.querySelectorAll('.hub a, #catalog a, .editions article, .results > a')) {
    let frame = 0;
    let x, y;
    card.addEventListener('pointermove', event => {
        if (!preciseLight.matches || event.pointerType === 'touch') return;
        x = event.clientX;
        y = event.clientY;
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--spot', Math.round(x - rect.left) + 'px ' + Math.round(y - rect.top) + 'px');
        });
    }, {passive: true});
}

function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    // На узком экране вложенные ссылки видны сразу, в том числе без ::details-content.
    document.querySelector('#more').open = open && matchMedia('(max-width:900px)').matches;
    if (open) nav.scrollTop = 0;
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !event.target.closest('header')) setMenu(false);
});
document.addEventListener('focusin', event => {
    if (nav.classList.contains('open') && !event.target.closest('header')) setMenu(false);
});
window.addEventListener('pageshow', () => setMenu(false));
matchMedia('(min-width: 901px)').addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        menu.focus();
    }
});

const concept = document.querySelector('#concept');
if (concept) {
    const views = [
        [concept.getAttribute('src'), tr('Концепт · Устройство модуля','Concept · Inside the module'), concept.alt],
        ['assets/modules-concept.webp', tr('Концепт · Два мини-парника','Concept · Two greenhouses'), tr('Два закрытых парника на общем стенде','Two closed greenhouses on a shared stand')]
    ];
    const scene = concept.parentElement;
    for (const pin of scene.querySelectorAll('.pin')) {
        const light = document.createElement('i');
        light.className = 'part-light';
        light.setAttribute('aria-hidden', 'true');
        pin.after(light);
    }
    const caption = document.querySelector('#concept-name');
    let current = 0;
    let request = 0;

    // Дождаться загрузки нового изображения. При быстрых нажатиях побеждает последнее.
    async function changeView(direction) {
        const token = ++request;
        current = (current + direction + views.length) % views.length;
        const [src, title, alt] = views[current];
        if (concept.getAttribute('src') === src) return;
        const next = new Image();
        next.src = src;
        try {
            await next.decode();
        } catch {
            if (token === request) {
                current = views.findIndex(([path]) => path === concept.getAttribute('src'));
                caption.textContent = tr('Не удалось загрузить вид. Повторите попытку.','Could not load the view. Try again.');
            }
            return;
        }
        if (token !== request) return;
        scene.querySelector('.previous-view')?.remove();
        if (!reducedMotion.matches && concept.animate) {
            const previous = concept.cloneNode();
            previous.removeAttribute('id');
            previous.alt = '';
            previous.className = 'previous-view';
            scene.append(previous);
            const fade = previous.animate([{opacity: 1}, {opacity: 0}], {
                duration: 480, easing: 'ease-in-out', fill: 'forwards'
            });
            fade.onfinish = () => previous.remove();
        }
        concept.src = src;
        concept.alt = alt;
        caption.textContent = title;
        markChange(caption);
    }
    document.querySelectorAll('[data-slide]').forEach(button => {
        button.addEventListener('click', () => changeView(Number(button.dataset.slide)));
    });
    let start;
    scene.addEventListener('pointerdown', event => {
        start = event.isPrimary && event.pointerType === 'touch' ? event : null;
    });
    scene.addEventListener('pointercancel', () => { start = null; });
    scene.addEventListener('pointerup', event => {
        if (!start || event.pointerId !== start.pointerId) return;
        const dx = event.clientX - start.clientX;
        const dy = event.clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) changeView(Math.sign(-dx));
    });
}

const profile = document.querySelector('#profile');
if (profile) {
    const link = document.querySelector('#match-link');
    const choices = {
        usb: [document.querySelector('#match').textContent, document.querySelector('#hint').textContent],
        phone: ['Classic · HTTP API', tr('Выберите профиль с сетевым API для Android и совместимую версию приложения. Для проверки используйте доверенную локальную сеть.','Choose the network API profile for Android and a compatible app version. Use a trusted local network for testing.')],
        aeon: [tr('AEON · Концепция','AEON · Concept'), tr('Профиль прошёл проверку сборки. Целевая плата и внешняя память ещё выбираются. Установочный образ для пользователей пока отсутствует.','The profile has compiled. Board selection and external memory are under evaluation. No user image is available.')]
    };
    function selectProfile() {
        const [title, hint] = choices[profile.value];
        document.querySelector('#match').textContent = title;
        document.querySelector('#hint').textContent = hint;
        const aeon = profile.value === 'aeon';
        link.href = aeon ? tr('aeon.html','aeon-en.html') : 'https://github.com/qagent567/esp_progect_PUB/blob/main/docs/firmware.md';
        link.textContent = aeon ? tr('Замысел AEON →','Explore AEON →') : tr('Сверить совместимость →','Check compatibility →');
    }
    profile.addEventListener('change', () => {
        selectProfile();
        markChange(link.parentElement);
    });
    selectProfile();
}

const pictures = document.querySelectorAll('.magnify');
if (pictures.length && typeof HTMLDialogElement !== 'undefined') {
    const viewer = document.createElement('dialog');
    const image = document.createElement('img');
    const close = document.createElement('button');
    close.textContent = tr('Закрыть ×','Close ×');
    close.addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => {
        if (event.target === viewer) viewer.close();
    });
    viewer.append(close, image);
    document.body.append(viewer);
    pictures.forEach(anchor => {
        anchor.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            image.src = anchor.href;
            image.alt = anchor.querySelector('img').alt;
            viewer.setAttribute('aria-label', image.alt);
            viewer.showModal();
        });
    });
}

const search = document.querySelector('#search');
if (search) {
    const articles = document.querySelectorAll('#catalog a');
    function normalize(text) {
        return text.toLowerCase().replaceAll('ё', 'е').replace(/[\s-]+/g, '');
    }
    function filterCatalog() {
        const words = search.value.trim().split(/\s+/).map(normalize);
        let count = 0;
        for (const article of articles) {
            const content = normalize(article.textContent);
            article.hidden = !words.every(word => content.includes(word));
            if (!article.hidden) count++;
        }
        document.querySelector('#found').textContent = count
            ? tr('Руководств по запросу — ','Guides found — ') + count
            : tr('Совпадений нет. Попробуйте другое слово или откройте все материалы.','No matches. Try a different term or open all materials.');
    }
    search.addEventListener('input', filterCatalog);
    filterCatalog();
}
