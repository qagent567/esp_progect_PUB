document.documentElement.classList.add('js');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));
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
    let current = 0;
    document.querySelectorAll('[data-slide]').forEach(button => {
        button.addEventListener('click', () => {
            current = (current + Number(button.dataset.slide) + views.length) % views.length;
            const [src, caption, alt] = views[current];
            concept.src = src;
            concept.alt = alt;
            document.querySelector('#concept-name').textContent = caption;
        });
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
    profile.addEventListener('change', selectProfile);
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
