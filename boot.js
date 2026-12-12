const english = document.documentElement.lang === 'en';
const tr = (ru, en) => english ? en : ru;
const sitePage = document.documentElement.dataset.page;
let colorMode = 'dark';
try {
    const saved = localStorage.getItem('agri-site-theme');
    if (['light', 'dark', 'auto'].includes(saved)) colorMode = saved;
} catch {}
function applyTheme() {
    const hour = new Date().getHours();
    const light = colorMode === 'auto' ? hour >= 7 && hour < 19 : colorMode === 'light';
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    document.querySelector('meta[name="theme-color"]').content = light ? '#f1f6ef' : '#0a1210';
}
applyTheme();
