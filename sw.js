// Кэш ограничен текущей витриной. Внешние файлы и прошивки сюда не попадают.
const key = 'agriswarm-guide-08424cdf3f77a96c';
const paths = ["index.html", "index-en.html", "system.html", "system-en.html", "prototype.html", "prototype-en.html", "interfaces.html", "interfaces-en.html", "guide.html", "guide-en.html", "downloads.html", "downloads-en.html", "greenhouse.html", "greenhouse-en.html", "network.html", "network-en.html", "builder.html", "builder-en.html", "labs.html", "labs-en.html", "aeon.html", "aeon-en.html", "history.html", "history-en.html", "tour.html", "tour-en.html", "estate.html", "estate-en.html", "studio.html", "studio-en.html", "404.html", "404-en.html", "assets/qr-index.svg", "assets/qr-index-en.svg", "assets/qr-system.svg", "assets/qr-system-en.svg", "assets/qr-prototype.svg", "assets/qr-prototype-en.svg", "assets/qr-interfaces.svg", "assets/qr-interfaces-en.svg", "assets/qr-guide.svg", "assets/qr-guide-en.svg", "assets/qr-downloads.svg", "assets/qr-downloads-en.svg", "assets/qr-greenhouse.svg", "assets/qr-greenhouse-en.svg", "assets/qr-network.svg", "assets/qr-network-en.svg", "assets/qr-builder.svg", "assets/qr-builder-en.svg", "assets/qr-labs.svg", "assets/qr-labs-en.svg", "assets/qr-aeon.svg", "assets/qr-aeon-en.svg", "assets/qr-history.svg", "assets/qr-history-en.svg", "assets/qr-tour.svg", "assets/qr-tour-en.svg", "assets/qr-estate.svg", "assets/qr-estate-en.svg", "assets/qr-studio.svg", "assets/qr-studio-en.svg", "assets/qr-404.svg", "assets/qr-404-en.svg", "assets/sd-study.svg", "assets/sd-study-en.svg", "assets/logic.svg", "assets/logic-en.svg", "assets/thresholds.svg", "assets/thresholds-en.svg", "assets/memory.svg", "assets/memory-en.svg", "assets/plot.svg", "assets/plot-en.svg", "assets/icon-144.png", "assets/android-map-demo.png", "assets/android-overview.png", "assets/desktop-overview.png", "assets/desktop-settings.png", "assets/module-exploded-concept.webp", "assets/modules-concept.webp", "assets/prototype-design-board.webp", "assets/prototype-design-board.png", "styles.css", "pages.css", "motion.css", "garden.css", "luxury.css", "esp32.css", "site.js", "pages.js", "boot.js", "garden.js", "luxury.js", "greenhouse.js", "site.webmanifest", "assets/vis-symbol.png", "studio.css", "studio.js", "project.css", "home.js", "visit.css", "visit.js", "topics.js", "topics-en.js", "scene.js", "tour.js", "estate.js"];
const root = self.registration.scope;
const urls = new Set(paths.map(path => new URL(path, root).href));
self.addEventListener('install', event => event.waitUntil((async () => {
    const cache = await caches.open(key);
    await cache.addAll([...urls].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
    for (const k of await caches.keys()) {
        if (k.startsWith('agriswarm-guide-') && k !== key) await caches.delete(k);
    }
    await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    // Параметры и якорь описывают учебный опыт. В кэше лежит одна страница для всех вариантов.
    url.search = '';
    url.hash = '';
    const target = url.href === root ? root + 'index.html' : url.href;
    if (!urls.has(target)) return;
    event.respondWith((async () => {
        const cached = await (await caches.open(key)).match(target);
        return cached || fetch(event.request);
    })());
});
