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
    document.querySelectorAll('.flow, .editions, .columns, .section.split > *, .phones, .chooser').forEach(
        element => reveal.observe(element)
    );
}

function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));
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
        [concept.getAttribute('src'), 'Концепт · Устройство модуля', concept.alt],
        ['assets/modules-concept.webp', 'Концепт · Два мини-парника', 'Два закрытых парника на общем стенде']
    ];
    const scene = concept.parentElement;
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
                caption.textContent = 'Не удалось загрузить вид. Повторите попытку.';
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
        phone: ['Classic · HTTP API', 'Выберите профиль с сетевым API для Android и совместимую версию приложения. Для проверки используйте доверенную локальную сеть.'],
        aeon: ['AEON · Концепция', 'Профиль прошёл проверку сборки. Целевая плата и внешняя память ещё выбираются. Установочный образ для пользователей пока отсутствует.']
    };
    function selectProfile() {
        const [title, hint] = choices[profile.value];
        document.querySelector('#match').textContent = title;
        document.querySelector('#hint').textContent = hint;
        const aeon = profile.value === 'aeon';
        link.href = 'https://github.com/qagent567/esp_progect_PUB/blob/main/docs/' + (aeon ? 'editions.md' : 'firmware.md');
        link.textContent = aeon ? 'Замысел AEON →' : 'Сверить совместимость →';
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
    close.textContent = 'Закрыть ×';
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
            ? 'Руководств по запросу — ' + count
            : 'Совпадений нет. Попробуйте другое слово или откройте все материалы.';
    }
    search.addEventListener('input', filterCatalog);
    filterCatalog();
}
