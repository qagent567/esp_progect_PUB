// При медленной загрузке браузер может перейти к странице без анимации.
document.activeViewTransition?.ready.catch(error => {
    if (error.name !== 'AbortError' && error.name !== 'TimeoutError') throw error;
});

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
    document.documentElement.dataset.period = hour < 6 || hour >= 21 ? 'night' : hour >= 16 ? 'evening' : 'day';
    const light = colorMode === 'auto' ? hour >= 7 && hour < 19 : colorMode === 'light';
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    document.querySelector('meta[name="theme-color"]').content = light ? '#f1f6ef' : '#0a1210';
}
applyTheme();

// Только учебные настройки и прогресс текущего браузера.
const workshop = (() => {
    const prefix = 'agrivisit:';
    const fallback = new Map();
    function read(key, defaultValue) {
        try {
            const data = JSON.parse(localStorage.getItem(prefix + key));
            if (data != null && typeof data === typeof defaultValue &&
                Array.isArray(data) === Array.isArray(defaultValue)) return data;
        } catch {}
        return fallback.get(key) ?? defaultValue;
    }
    function write(key, value) {
        fallback.set(key, value);
        try { localStorage.setItem(prefix + key, JSON.stringify(value)); } catch {}
    }
    function zone(index) {
        const data = read('zone'+index, {});
        const safe = (field, min, max, preset) => Number.isFinite(data[field]) ?
            Math.max(min,Math.min(max,data[field])) : preset;
        return {
            vent: safe('vent',20,36,index ? 26 : 28), water: safe('water',20,65,35),
            growth: safe('growth',1,5,index ? 3 : 5), minute: safe('minute',0,1440,480),
            temp: safe('temp',0,50,23), soil: safe('soil',0,100,49),
            scene: ['day','heat','night','dry','offline','fault','power'].includes(data.scene) ? data.scene : 'day',
            fan: data.fan === true, watering: data.watering === true
        };
    }
    const current = () => read('active',0)===1 ? 1 : 0;
    const badges = () => Array.from(new Set(read('badges',[]).filter(n=>Number.isInteger(n)&&n>=0&&n<6)));
    const earn = n => { if (!badges().includes(n)) write('badges',[...badges(),n]); };
    return {read,write,zone,current,badges,earn};
})();
