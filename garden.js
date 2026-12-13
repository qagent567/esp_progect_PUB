// Навигация и настройки витрины.
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const more = $('#more');
document.addEventListener('click', event => {
    if (!nav.classList.contains('open') && !more.contains(event.target)) more.open = false;
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && more.open) {
        more.open = false;
        if (!matchMedia('(max-width: 900px)').matches) more.querySelector('summary').focus();
    }
});
document.addEventListener('focusin', event => {
    if (!nav.classList.contains('open') && !more.contains(event.target)) more.open = false;
});
$('#language').addEventListener('click', event => {
    event.currentTarget.hash = location.hash;
    event.currentTarget.search = location.search;
});
// Один векторный значок для ручного и автоматического выбора темы.
const themeButton = $('#theme');
themeButton.innerHTML = `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <g class="sun"><circle cx="12" cy="12" r="4.8"/>
        <path d="M12 1.6v2M12 20.4v2M1.6 12h2M20.4 12h2M4.6 4.6l1.5 1.5M17.9 17.9l1.5 1.5M4.6 19.4l1.5-1.5M17.9 6.1l1.5-1.5"/>
    </g>
    <path class="moon" d="M20.7 14.8A9 9 0 0 1 9.1 3.4a9 9 0 1 0 11.6 11.4Z"/>
    <g class="auto"><circle cx="12" cy="12" r="9"/>
        <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none"/>
    </g>
</svg>`;
function drawTheme() {
    applyTheme();
    const label = {dark: tr('Тёмная','Dark'), light: tr('Светлая','Light'), auto: tr('По времени суток, 07–19','Local time, 07–19')}[colorMode];
    themeButton.dataset.mode = colorMode;
    themeButton.title = tr('Тема — ','Theme — ') + label + tr('. Переключить','. Change theme');
    themeButton.setAttribute('aria-label', themeButton.title);
}
themeButton.onclick = () => {
    colorMode = {dark:'light',light:'auto',auto:'dark'}[colorMode];
    try { localStorage.setItem('agri-site-theme', colorMode); } catch {}
    drawTheme();
};
drawTheme();
setInterval(() => { if (colorMode === 'auto') drawTheme(); },60000);
window.addEventListener('pageshow', () => {
    try { colorMode = localStorage.getItem('agri-site-theme') || colorMode; } catch {}
    drawTheme();
});
const saveSite = $('#store-site');
const offlineNote = $('#offline-status');
const saved = () => {
    saveSite.textContent = tr('Проверить обновления','Check for updates') + ' ↻';
    offlineNote.textContent = tr('Витрина и памятки сохранены в этом браузере. GitHub доступен только по сети.','Site and guides saved in this browser. GitHub still requires a connection.');
};
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.getRegistration('./').then(reg => {
        if (reg?.active?.scriptURL === new URL('sw.js',location.href).href) saved();
    }).catch(() => {});
    saveSite.onclick = async () => {
        saveSite.disabled = true;
        offlineNote.textContent = tr('Сохраняем страницы…','Saving pages…');
        try {
            const reg = await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
            await reg.update();
            const worker = reg.installing || reg.waiting;
            if (worker) await new Promise((resolve,reject) => {
                const check = () => {
                    if (worker.state === 'activated') resolve();
                    if (worker.state === 'redundant') reject();
                };
                worker.addEventListener('statechange',check);
                check();
            });
            await navigator.serviceWorker.ready;
            saved();
        } catch {
            offlineNote.textContent = tr('Не удалось обновить копию. Проверьте интернет и свободное место.','Could not save the site. Check connectivity and storage.');
        } finally { saveSite.disabled = false; }
    };
} else {
    saveSite.hidden = true;
    offlineNote.textContent = tr('Для сохранения откройте сайт через HTTPS в поддерживаемом браузере.','Open the site over HTTPS in a supported browser to save it.');
}
function pressed(buttons, selected) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button === selected));
}
for (const button of all('.filter button')) {
    button.onclick = () => {
        pressed(all('.filter button'),button);
        const filter = button.dataset.filter;
        for (const row of all('[data-kind]')) {
            row.hidden = filter !== 'all' && !row.dataset.kind.split(' ').includes(filter);
        }
        if ($('#empty-release')) $('#empty-release').hidden = filter !== 'stable';
    };
}
if ($('select#board')) {
    const compatibility = () => {
        $('#compat').textContent = $('#board').value !== 'wemos'
            ? tr('Для этой платы проверенного образа нет. Не используйте образ Wemos.','No verified image for this board. Do not use a Wemos image.')
            : $('#profile').value === 'aeon'
                ? tr('Плата AEON пока не определена.','The AEON board is still under evaluation.')
                : tr('Опорная плата Classic. Профиль в разработке — ','Classic reference board. Profile in development — ') + $('#match').textContent;
    };
    $('#board').onchange = compatibility;
    $('#profile').addEventListener('change',compatibility);
    compatibility();
    $('#hash-file').onchange = async event => {
        const input = event.target;
        const file = input.files[0];
        const msg = $('#hash-result');
        msg.textContent = '';
        if (!file) return;
        if (file.size > 16777216 || !file.size) {
            msg.textContent = tr('Нужен непустой файл до 16 МиБ.','Select a non-empty file up to 16 MiB.');
            return;
        }
        try {
            const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()));
            if (file !== input.files[0]) return;
            const hex = Array.from(digest, v => v.toString(16).padStart(2,'0')).join('');
            const pair = all('.digest code').find(node => node.textContent === hex);
            msg.textContent = (pair ? tr('Совпадает с ','Matches ') + pair.dataset.file : tr('Совпадений нет','No match')) + ' · ' + hex;
        } catch { msg.textContent = tr('Не удалось проверить файл.','Unable to check this file.'); }
    };
}
if ($('#board-map')) {
    const map=$('#board-map');
    const wire=document.createElementNS('http://www.w3.org/2000/svg','svg');
    wire.setAttribute('aria-hidden','true');
    map.prepend(wire);
    function routes() {
        const core=$('[data-block="core"]');
        const box=map.getBoundingClientRect();
        const center=el=>{
            const r=el.getBoundingClientRect();
            return [r.left-box.left+r.width/2,r.top-box.top+r.height/2];
        };
        const [x,y]=center(core);
        wire.innerHTML=all('[data-block]').filter(el=>el!==core && el.offsetWidth).map(el=>{
            const [a,b]=center(el);
            const path='M'+x+' '+y+'V'+(b+y)/2+'H'+a+'V'+b;
            return '<path d="'+path+'"/><path class="packet" d="'+path+'"/>';
        }).join('');
    }
    if ('ResizeObserver' in window) new ResizeObserver(routes).observe(map);
    else window.addEventListener('resize',routes);
    routes();
    const notes = {
        phone:tr('Приложение показывает данные и настраивает совместимую плату по Wi-Fi. Нужен профиль с HTTP API.','View readings and configure a compatible board over Wi-Fi with the HTTP API profile.'),
        pc:tr('Через USB можно настроить один узел и проверить показания на ПК.','Use USB to configure a node and inspect readings on a PC.'),
        core:tr('Принимает показания и выполняет локальные правила. Пример — включить индикатор при превышении порога.','Reads sensors and evaluates local rules. For example, turn on an indicator when a threshold is exceeded.'),
        sensor:tr('Температура и влажность поступают с датчика. Важно знать время последнего измерения.','Temperature and humidity arrive from sensors. The time of the most recent reading matters.'),
        memory:tr('Настройки хранятся во Flash. Для журналов можно использовать SD.','Flash stores settings. An SD card can hold logs.'),
        output:tr('Команда на выходе не подтверждает движение привода. Первый опыт проводят с индикатором.','An output signal cannot confirm movement. Start with an indicator.'),
        ram:tr('Внешняя память для обработки больших наборов данных. Выбор платы и проверка ещё впереди.','External working memory for larger data sets. Board selection and verification are pending.'),
        services:tr('Замысел AEON — разделить задачи и отслеживать состояние служб.','AEON aims to split responsibilities and track the health of services.')
    };
    function showBlock(button) {
        pressed(all('[data-block]'),button);
        $('#arch-title').textContent = button.textContent;
        $('#arch-note').textContent = notes[button.dataset.block];
        markChange($('#arch-note'));
    }
    all('[data-block]').forEach(button => button.onclick = () => showBlock(button));
    all('[data-mode]').forEach(button => button.onclick = () => {
        const aeon = button.dataset.mode === 'aeon';
        pressed(all('[data-mode]'),button);
        $('#arch-type').textContent = button.textContent;
        $('#extra-nodes').hidden = !aeon;
        $('#board-map').classList.toggle('extended',aeon);
        $('[data-block="core"]').textContent = aeon ? 'ESP32 AEON' : 'ESP32 Classic';
        showBlock($(aeon ? '[data-block="ram"]' : '[data-block="core"]'));
        routes();
    });
    showBlock($('[data-block="core"]'));
}
if ($('#stack')) {
    const content = [
        tr('В основе знакомые задачи Classic. Для AEON подготовлен отдельный профиль сборки поверх FreeRTOS.','The starting point is Classic. A separate FreeRTOS build profile has compiled.'),
        tr('Внешняя оперативная память могла бы вместить историю нескольких зон на время обработки. После отключения питания она очищается.','External RAM could hold several zones of history for analysis. It loses contents when powered off.'),
        tr('Датчики, журналы и связь предполагается представить как отдельные службы с понятным состоянием.','The concept separates sensing, logging and communications into services with explicit health states.'),
        tr('Планируется отслеживать потребление памяти и доступность ресурсов при одновременной работе служб.','The design calls for monitoring memory and resource availability across concurrent services.'),
        tr('Задача прикладного слоя — сохранить локальные правила доступными при работе с большими журналами.','The goal is to keep local rules available during large log operations.'),
        tr('Идея для проверки — несколько контроллеров обмениваются показаниями. Отказ одного узла нужно проверить на реальном стенде.','A planned trial connects several controllers to exchange readings. Node failure needs a physical test.')
    ];
    const layers = all('#layer-pick button');
    const selectLayer = i => {
        pressed(layers,layers[i]);
        all('.stack-visual i').forEach((el,j) => {
            el.style.setProperty('--level',j);
            el.classList.toggle('built',j <= i);
            el.classList.toggle('current',i === j);
        });
        $('#layer-number').textContent = '0' + (i+1) + ' / 06 · ' + (i ? tr('План','Plan') : tr('Сборка','Build'));
        $('#layer-title').textContent = layers[i].textContent;
        $('#layer-text').textContent = content[i];
        markChange($('#layer-text'));
    };
    layers.forEach((button,i) => button.onclick = () => selectLayer(i));
    selectLayer(0);
}
if ($('#farm')) {
    const rescue=new URLSearchParams(location.search).get('rescue')==='1';
    $('#rescue').hidden=!rescue;
    const names = tr(['Центр','Парник 1','Парник 2','Грядка','Бочка','Насосная','Сад','Рассада'],['Hub','House 1','House 2','Bed','Tank','Pump','Garden','Nursery']);
    const coords = [[50,49],[19,24],[81,24],[50,10],[23,69],[23,90],[80,70],[79,90]];
    const links = [[0,1],[0,2],[1,3],[2,3],[0,4],[4,5],[0,6],[6,7],[7,2]];
    const off = new Set();
    if(rescue)off.add(4);
    let count = 6;
    const buttons = coords.map(([x,y],i) => {
        const b = document.createElement('button');
        b.textContent = names[i];
        b.style.cssText = 'left:'+x+'%;top:'+y+'%';
        b.onclick = () => {
            if (off.has(i)) off.delete(i); else off.add(i);
            drawNetwork();
            if (rescue && off.size===0) {
                workshop.earn(5);
                $('#rescue-goal').textContent=tr('✓ Связь восстановлена. Значок получен.','✓ Network restored. Badge earned.');
            }
        };
        $('#farm').append(b);
        return b;
    });
    function drawNetwork() {
        $('#mesh-clear').disabled=rescue;
        const edges = links.filter(([a,b]) => a<count && b<count);
        const reached = new Set(off.has(0) ? [] : [0]);
        for (const key of reached) for (const [a,b] of edges) {
            if (a === key && !off.has(b)) reached.add(b);
            if (b === key && !off.has(a)) reached.add(a);
        }
        $('#farm svg').innerHTML = edges.map(([a,b]) => {
            const d='M'+coords[a]+'L'+coords[b];
            return reached.has(a) && reached.has(b)
                ? '<path class="online" d="'+d+'"/><path class="packet" d="'+d+'"/>'
                : '<path d="'+d+'"/>';
        }).join('');
        const lost = [];
        buttons.forEach((b,i) => {
            b.hidden = i >= count;
            b.setAttribute('aria-pressed',String(!off.has(i)));
            b.classList.toggle('lost',!reached.has(i));
            if (!b.hidden && !reached.has(i)) lost.push(names[i]);
        });
        $('#reachable').textContent = reached.size + ' / ' + count;
        const snapshots = () => {
            const zones=[0,1].map(i=>{
                const state=workshop.zone(i);
                const value=reached.has(i+1)&&state.scene!=='power'?state.temp.toFixed(1)+' °C':'—';
                return names[i+1]+' · '+value;
            });
            $('#node-readings').textContent=tr('Последние данные модели. ','Last simulated readings. ')+zones.join(' / ');
        };
        snapshots();
        $('#mesh-status').textContent = lost.length ? tr('Без связи — ','Out of reach — ') + lost.join(', ') : tr('Все узлы связаны с центром.','All nodes can reach the hub.');
        $('#add-node').disabled = count===8;
        $('#remove-node').disabled = count===6;
    }
    window.addEventListener('pageshow',drawNetwork);
    window.addEventListener('storage',e=>{if(e.key?.startsWith('agrivisit:zone'))drawNetwork();});
    $('#add-node').onclick = () => { count++; drawNetwork(); };
    $('#remove-node').onclick = () => { off.delete(--count); drawNetwork(); };
    $('#mesh-clear').onclick = () => { count=6; off.clear(); drawNetwork(); };
    drawNetwork();
}

if ($('#kit')) {
    const kit = $('#kit');
    const enabled = name => kit.elements.namedItem(name).checked;
    function estimate() {
        const n = Number($('#zones').value);
        const inputs = [];
        const outputs = [];
        if (enabled('climate') || enabled('fan')) inputs.push(tr('DHT · температура и влажность','DHT · temperature and humidity'));
        if (enabled('soil') || enabled('water')) inputs.push(tr('Аналоговый датчик влажности почвы','Analogue soil moisture sensor'));
        if (enabled('level')) inputs.push(tr('Контактный датчик уровня воды','Water level switch'));
        if (enabled('water')) outputs.push(tr('Канал полива с внешним управлением','Irrigation channel with external driver'));
        if (enabled('fan')) outputs.push(tr('Вентилятор с внешним управлением','Fan with external driver'));
        if (enabled('light')) outputs.push(tr('Канал управления светом','Lighting control channel'));
        const lines = [
            $('#space').selectedOptions[0].textContent + ' · ' + tr('зон ','zones ') + n,
            tr('Входных линий на зону — ','Sensor lines per zone — ') + inputs.length,
            tr('Выходных линий на зону — ','Control lines per zone — ') + outputs.length,
            'ESP32 × ' + n,
            ...inputs.concat(outputs).map(item => item + ' × ' + n)
        ];
        if (n > 1) lines.push(tr('Отдельные узлы. Обмен между ними требует проверки.','Independent nodes. Verify communication separately.'));
        if (enabled('fan') && !enabled('climate') || enabled('water') && !enabled('soil')) {
            lines.push(tr('Учтены датчики, необходимые выбранной автоматике.','Includes the sensors needed by your automation.'));
        }
        if ([1,4,5].includes($('#space').selectedIndex)) lines.push(tr('Для улицы проверьте защиту от воды и допустимую температуру.','Check weather protection and operating temperature.'));
        const profile = enabled('phone') ? 'Classic · HTTP API' : 'Classic · USB';
        const title = document.createElement('h2');
        title.textContent = profile;
        const list = document.createElement('ul');
        for (const line of lines) {
            const li = document.createElement('li');
            li.textContent = line;
            list.append(li);
        }
        $('#estimate').replaceChildren(title,list);
    }
    kit.oninput = estimate;
    const preset = new URLSearchParams(location.search).get('place');
    const places = {
        glass:[0,'climate soil fan water'], bed:[1,'soil water'], home:[3,'climate light'],
        tank:[4,'level'], fruit:[5,'soil water'], coop:[6,'climate light fan'], pots:[7,'soil light']
    };
    if (Object.hasOwn(places,preset)) {
        const [idx,fields]=places[preset];
        $('#space').selectedIndex=idx;
        for (const input of kit.querySelectorAll('input[type=checkbox]')) {
            input.checked=fields.split(' ').includes(input.name);
        }
    }
    kit.onreset = () => requestAnimationFrame(estimate);
    $('#paper').onclick = () => window.print();
    $('#print-plan').onclick = () => {
        const lines = all('#estimate li, #plan .note').map(el => el.textContent);
        saveChecklist($('#estimate h2').textContent, lines);
    };
    estimate();
}

// Страница A4 с локально отрисованной кириллицей. Без отправки данных или внешних шрифтов.
function saveChecklist(title, lines) {
    const canvas = document.createElement('canvas');
    canvas.width=1240;
    canvas.height=1754;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#f4f7ef';
    ctx.fillRect(0,0,1240,1754);
    ctx.fillStyle='#123729';
    ctx.fillRect(0,0,1240,300);
    ctx.fillStyle='#bdf480';
    ctx.font='bold 34px Arial';
    ctx.fillText('AgriSwarm   /   ESP32',80,88);
    ctx.font='bold 62px Arial';
    ctx.fillStyle='#ffffff';
    ctx.fillText(title,80,183);
    ctx.font='29px Arial';
    ctx.fillText(tr('Предварительный список для проверки','Preliminary checklist'),80,250);
    let y=370;
    ctx.fillStyle='#1c3f2c';
    ctx.font='32px Arial';
    for (const item of lines) {
        let line='';
        for (const word of item.split(' ')) {
            if (ctx.measureText(line + word).width > 1020) {
                ctx.fillText(line,104,y); y+=45; line='';
            }
            line+=word+' ';
        }
        ctx.fillText(line,104,y);
        y+=66;
    }
    ctx.font='27px Arial';
    ctx.fillText('https://qagent567.github.io/esp_progect_PUB/guide'+(english?'-en':'')+'.html#quick',80,1660);
    const pixels=atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]);
    const paint='q 595 0 0 842 0 0 cm /Sheet Do Q';
    const bodies=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>',
        '<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+pixels.length+' >>\nstream\n'+pixels+'\nendstream',
        '<< /Length '+paint.length+' >>\nstream\n'+paint+'\nendstream'];
    let pdf='%PDF-1.4\n';
    let table='xref\n0 6\n0000000000 65535 f \n';
    bodies.forEach((body,i) => {
        table+=String(pdf.length).padStart(10,'0')+' 00000 n \n';
        pdf+=(i+1)+' 0 obj\n'+body+'\nendobj\n';
    });
    pdf+=table+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n';
    const bytes=Uint8Array.from(pdf, char => char.charCodeAt(0));
    const anchor=document.createElement('a');
    anchor.download='AgriSwarm-'+(english?'EN':'RU')+'.pdf';
    anchor.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    anchor.click();
    setTimeout(()=>URL.revokeObjectURL(anchor.href),30000);
}
