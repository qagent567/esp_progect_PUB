// Учебная иллюстрация. Время и показания синтетические, связи с оборудованием нет.
(() => {
    const shell = $('#demo');
    const landscape = $('.landscape');
    const sky = $('#drawing');
    const scene = $('#scenario');
    const clock = $('#clock');
    const timer = $('#time');
    const legend = $('#story');
    const power = $('#restore-power');
    const play = $('#play');
    const vent = $('#vent');
    const water = $('#water');
    let zone = workshop.current();
    let manual = {};
    let task = -1;
    let lastView = location.hash==='#lcd' ? 'lcd' : sitePage === 'interfaces' ? 'phone' : 'field';
    const display = $('.lcd-panel');
    let displayPage=0;
    let backlit=true;
    let lastSaved = 0;
    const zones = $('#zone');
    const setup = shell.querySelector('.setup');
    const remote = shell.querySelector('.remote');
    const mission = $('#mission');
    const states = {};
    const readout = (name, on) => {
        const el = $('#'+name);
        el.classList.toggle('on',on);
        el.dataset.state = on ? tr('Вкл','On') : tr('Выкл','Off');
        states[name] = on;
    };
    const art=greenhouseScene(sky,landscape);
    const initial = {
        day: [480,23,49], heat: [780,35,40], night: [1380,15,60],
        dry: [920,27,23], offline: [815,32,32], fault: [630,30,24], power: [850,34,24]
    };
    const notes = {
        day: tr('Солнце нагревает теплицу. Белая лампа дополняет естественный свет утром и вечером.','Sunlight warms the greenhouse. A lamp supplements morning and evening light.'),
        heat: tr('Солнце в зените. Поднимите порог вентиляции и сравните температуру.','Hot midday. Raise the fan threshold and compare temperatures.'),
        night: tr('Ночью воздух остывает. Передвиньте время к 06:00, чтобы увидеть подсветку.','Air cools at night. Move time to 06:00 to see the grow light.'),
        dry: tr('Сухая почва. Вода подаётся до верхнего порога.','Dry soil. Watering continues until the upper threshold.'),
        offline: tr('Интернет пропал. Местные датчики и решения остаются доступны.','Internet down. Local readings and decisions remain available.'),
        fault: tr('Показание почвы пропало. Модель блокирует полив. Другие датчики доступны.','Soil reading missing. This model inhibits watering. Other sensors remain available.'),
        power: tr('Питания нет. Восстановите его, чтобы снова прочитать датчики.','Power lost. Restore it to read the sensors again.')
    };
    let minute, temp, soil, fan, watering, running=false, prev, frame, lastSample, log=[];
    const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
    const day = () => minute%1440;
    const light = () => clamp(Math.sin(Math.PI*(day()-360)/720),0,1);
    const powered = () => scene.value!=='power';
    const fresh = () => powered() && scene.value!=='fault';
    function decide() {
        fan = powered() && (temp>+vent.value || (fan && temp>=vent.valueAsNumber-2));
        watering = fresh() && (soil<+water.value || (watering && soil<=water.valueAsNumber+10));
        if ('fan' in manual) fan = powered() && manual.fan;
        if ('pump' in manual) watering = fresh() && manual.pump;
    }
    function step(dt) {
        minute += dt;
        const target = 17 + 17*light() + (scene.value==='heat'?6:0) - (scene.value==='night'?3:0) - (fan?6:0);
        temp += (target-temp)*(1-Math.exp(-dt/28));
        soil = clamp(soil+dt*(watering ? .55 : -.018-.045*light()),0,100);
        decide();
    }
    function trend() {
        const make = key => {
            let next='M',path='';
            for (const point of log) {
                if (point[key]===null) { next='M'; continue; }
                path += next + ((point.time-minute+180)*4).toFixed(1)+' '+(88-point[key]*.88).toFixed(1);
                next='L';
            }
            return path;
        };
        $('#temp-line').setAttribute('d',make('air'));
        $('#soil-line').setAttribute('d',make('soil'));
    }
    // Авторские страницы для демонстрации. Набор полей не воспроизводит интерфейс устройства.
    function drawDisplay() {
        const online=powered();
        const status=value=>value?'ON':'OFF';
        const fields=[
            ['CLIMATE     '+clock.textContent,'Air    '+temp.toFixed(1)+' C','Hum    '+$('#rh').textContent,'Soil   '+(fresh()?$('#soil').textContent:'---')],
            ['OUTPUTS     '+clock.textContent,'Fan         '+status(states.cool),'Pump        '+status(states.pump),'Light       '+status(states.grow)],
            ['START CONDITIONS','Fan   > '+vent.value+' C','Pump  < '+water.value+'%','Zone  '+(zone+1)],
            ['ZONE '+(zone+1),zone?'Herbs':'Seedlings', 'Clock  '+clock.textContent, 'Soil sensor '+(fresh()?'OK':'---')]
        ];
        const text=online ? fields[displayPage].join('\n') : '';
        if ($('#lcd-rows').textContent!==text) $('#lcd-rows').textContent=text;
        display.classList.toggle('lit',online && backlit);
        $('#backlight').disabled=!online;
        $('#backlight').setAttribute('aria-pressed',String(online && backlit));
        const message=online ? tr('Пример четырёх страниц на данных модели. Реальный вид зависит от экрана и его настройки.','Four example pages using simulated data. The actual display depends on hardware and configuration.') :
            tr('В модели нет питания. Вернитесь к теплице, чтобы восстановить его.','Power is off. Return to the greenhouse view to restore it.');
        if ($('#lcd-state').textContent!==message) $('#lcd-state').textContent=message;
    }
    all('[data-display]').forEach(b=>b.onclick=()=>{
        displayPage=Number(b.dataset.display);
        pressed(all('[data-display]'),b);
        drawDisplay();
    });
    pressed(all('[data-display]'),$('[data-display]'));
    $('#backlight').onclick=()=>{backlit=!backlit; drawDisplay();};
    function render(force=false) {
        const sun=light(), t=day();
        const lit = powered() && (manual.lamp ?? (t>=360 && t<540 || t>=1020 && t<1260));
        clock.textContent = [Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':');
        timer.value=Math.floor(t);
        timer.setAttribute('aria-valuetext',clock.textContent);
        $('#vent-val').value = vent.value+' °C';
        $('#water-val').value = water.value+'%';
        $('#air').textContent=powered()?temp.toFixed(1)+' °C':'—';
        $('#rh').textContent=powered()?Math.round(clamp(77-(temp-18)*1.8+(soil-40)*.3,24,96))+'%':'—';
        $('#soil').textContent=fresh()?Math.round(soil)+'%':'—';
        art.paint({t,sun,lit,fan,watering,online:powered()});
        readout('cool',fan); readout('pump',watering); readout('grow',lit);
        if (!display.hidden) drawDisplay();
        if (!remote.hidden) {
            $('#remote-air').textContent=$('#air').textContent;
            $('#remote-soil').textContent=$('#soil').textContent;
            $('#remote-val').value=$('#vent-val').value;
            $('#remote-water-val').value=$('#water-val').value;
            for (const b of all('[data-force]')) {
                const key=b.dataset.force;
                b.setAttribute('aria-pressed',String(states[key==='fan'?'cool':key==='lamp'?'grow':key]));
                b.disabled=!powered() || key==='pump' && !fresh();
            }
        }
        if (force || minute-lastSample>=1) {
            log.push({time:minute,air:powered()?temp:null,soil:fresh()?soil:null});
            lastSample=minute;
            log=log.filter(point=>point.time>=minute-180);
            trend();
        }
        if (running && performance.now()-lastSaved>1000) persist();
    }
    function resetTrace() {
        log=[];
        fan=watering=false;
        decide();
        render(true);
    }
    function startScenario() {
        manual={};
        [minute,temp,soil]=initial[scene.value];
        power.hidden=powered();
        legend.textContent=notes[scene.value];
        resetTrace();
    }
    function tick(now) {
        if (!running || document.hidden) return;
        const elapsed = now-prev;
        if (elapsed>=80) {
            let delta=Math.min(0.5,elapsed/1000)*Number($('#speed').value)/60;
            while (delta>0) { const stepSize=Math.min(1,delta); step(stepSize); delta-=stepSize; }
            render();
            prev=now;
        }
        frame=requestAnimationFrame(tick);
    }
    function run(yes) {
        cancelAnimationFrame(frame);
        running=yes;
        play.textContent=yes ? tr('Ⅱ Пауза','Ⅱ Pause') : tr('▶ Старт','▶ Play');
        shell.classList.toggle('running',yes);
        prev=performance.now();
        if (yes && !document.hidden) frame=requestAnimationFrame(tick);
    }
    play.onclick=()=>run(!running);
    document.addEventListener('visibilitychange',()=>run(running));
    scene.onchange=()=>{ cancelMission(); startScenario(); persist(); };
    power.onclick=()=>{
        scene.value='day';
        power.hidden=true;
        legend.textContent=tr('Питание восстановлено. Модель заново сверила текущие показания с порогами.','Power restored. The model checked fresh readings against the thresholds.');
        decide(); render(true); persist();
    };
    timer.oninput=()=>{
        minute=timer.valueAsNumber;
        temp=17+light()*17+(scene.value==='heat'?6:0)-(scene.value==='night'?3:0);
        resetTrace();
    };
    const growth=$('#growth');
    function growPlants() {
        const stage=growth.valueAsNumber;
        const name=tr(['Всходы','Рассада','Листья','Куст','Плоды'],['Sprouts','Seedlings','Leaves','Mature','Fruit'])[stage-1];
        $('#growth-val').value=name;
        growth.setAttribute('aria-valuetext',name);
        art.stage(stage);
    }
    growth.oninput=growPlants;
    $('#demo-reset').onclick=()=>{
        cancelMission();
        growth.value='5'; growPlants();
        run(false); scene.value='day'; vent.value=28; water.value=35; $('#speed').value='1200'; startScenario();
        persist();
    };
    const exhibit=$('#exhibit');
    function fullMode() {
        const active=Boolean(document.fullscreenElement) || shell.classList.contains('stage-full');
        exhibit.textContent=active?tr('× Выйти','× Exit'):tr('⛶ Показ','⛶ Present');
        exhibit.setAttribute('aria-pressed',String(active));
        document.body.classList.toggle('is-show',active);
    }
    exhibit.onclick=async()=>{
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (shell.classList.contains('stage-full')) shell.classList.remove('stage-full');
        else {
            try { await shell.requestFullscreen(); }
            catch { shell.classList.add('stage-full'); }
            run(true);
        }
        fullMode();
    };
    document.addEventListener('fullscreenchange',fullMode);
    document.addEventListener('keydown',e=>{
        if (e.key==='Escape') { shell.classList.remove('stage-full'); fullMode(); }
    });
    function persist() {
        lastSaved=performance.now();
        workshop.write('zone'+zone,{
            scene:scene.value, minute:day(), temp, soil, fan, watering,
            growth:+growth.value, vent:+vent.value, water:+water.value
        });
    }
    function syncControls() {
        $('#remote-rule').value=vent.value;
        $('#remote-water').value=water.value;
        $('#remote-zone').textContent=zones.selectedOptions[0].textContent;
        pressed(all('[data-pick]'),all('[data-pick]')[zone]);
        $('#manual-state').textContent=Object.keys(manual).length ?
            tr('Ручной режим до выхода из макета.','Manual mode until you leave this mockup.') :
            tr('Автоматика. Нажмите на устройство для ручного управления.','Automatic. Tap a device for manual control.');
        $('#demo-note').textContent=tr('Обе зоны общие для теплицы и макетов приложений. Управление только в браузере.',
            'Both zones are shared by the greenhouse and app mockups. Controls only affect this browser.');
    }
    function view(mode) {
        lastView=mode;
        shell.dataset.view=mode;
        setup.hidden=mode!=='field';
        remote.hidden=mode!=='phone' && mode!=='desktop';
        display.hidden=mode!=='lcd';
        pressed(all('button[data-view]'),all('button[data-view]').find(b=>b.dataset.view===mode));
        if (remote.hidden) manual={};
        syncControls(); decide(); render();
    }
    function loadZone(index) {
        run(false);
        zone=index;
        zones.value=String(zone);
        const saved=workshop.zone(zone);
        vent.value=saved.vent;
        water.value=saved.water;
        growth.value=saved.growth;
        growPlants();
        scene.value=saved.scene;
        manual={};
        ({minute,temp,soil,fan,watering}=saved);
        power.hidden=powered();
        legend.textContent=notes[scene.value];
        log=[];lastSample=-1;
        view(lastView);
    }
    function pickZone(index) {
        if (task!==4) cancelMission();
        persist();
        workshop.write('active',index);
        loadZone(index);
    }
    zones.onchange=()=>pickZone(+zones.value);
    all('[data-pick]').forEach(b=>b.onclick=()=>pickZone(+b.dataset.pick));
    all('button[data-view]').forEach(b=>b.onclick=()=>{
        if(task!==-1 && b.dataset.view!=='field') cancelMission();
        view(b.dataset.view); persist();
    });
    all('[data-force]').forEach(b=>b.onclick=()=>{
        manual[b.dataset.force]=b.getAttribute('aria-pressed')!=='true';
        syncControls(); decide(); render(); persist();
    });
    $('#automatic').onclick=()=>{ manual={};syncControls();decide();render();persist(); };
    $('#remote-rule').oninput=e=>{vent.value=e.target.value;delete manual.fan;};
    $('#remote-water').oninput=e=>{water.value=e.target.value;delete manual.pump;};
    shell.addEventListener('input',event=>{
        if (!event.target.matches('input[type=range]')) return;
        syncControls();decide();render();persist();
        if (task===0 && event.target===vent && fan && +vent.value<34) award();
        if (task===1 && event.target===water && watering) award();
        if (task===4 && zone===1 && event.target===vent && +vent.value!==workshop.zone(0).vent) award();
    });
    play.addEventListener('click',()=>{
        if(task===2 && running && scene.value==='offline' && fan) award();
        persist();
    });
    const objectives=tr([
        'Рассада перегревается. Задайте порог вентиляции ниже 34 °C.',
        'Почва высохла до 23 %. Поднимите порог полива выше этого значения.',
        'Интернет отключён. Запустите время и проверьте, работает ли местная вентиляция.',
        'Влажность почвы недоступна. Найдите неисправный датчик и замените его.',
        'Перейдите в зону 2. Задайте для зелени порог вентиляции, отличный от первой зоны.'
    ],[
        'Save the seedlings. Set the fan threshold below 34 °C.',
        'Soil moisture is 23%. Raise the watering threshold above this value.',
        'The internet is down. Start the clock and check local ventilation.',
        'Soil moisture is missing. Identify and replace the faulty sensor.',
        'Switch to zone 2 and set a fan threshold different from zone 1.'
    ]);
    function showBadges() {
        if(!$('#score'))return;
        const won=workshop.badges();
        $('#wins').value=won.length;
        $('#score').textContent=won.length+' / 6';
        all('[data-task]').forEach(b=>b.classList.toggle('won',won.includes(+b.dataset.task)));
    }
    function cancelMission() {
        task=-1;
        mission.hidden=true;
        $('#repair').hidden=true;
    }
    function award() {
        workshop.earn(task);
        task=-1;
        $('#repair').hidden=true;
        $('#target').textContent=tr('✓ Задание выполнено. Значок получен.','✓ Challenge complete. Badge earned.');
        showBadges();
    }
    $('#replace-sensor').onclick=()=>{
        if (task!==3) return;
        if ($('#fault-source').value!=='soil') {
            $('#target').textContent=tr('Показания воздуха видны. Проверьте строку почвы.','Air readings are present. Check the soil reading.');
            return;
        }
        scene.value='day';startScenario();persist();award();
    };
    $('#finish-task').onclick=()=>{cancelMission();$('#challenges')?.scrollIntoView();};
    all('button[data-task]').forEach(b=>b.onclick=()=>{
        const requested=+b.dataset.task;
        run(false);
        if(requested===4) pickZone(0);
        task=requested;
        view('field');
        scene.value=['heat','dry','offline','fault','day'][task];
        vent.value=task===0?36:28;
        water.value=task===1?20:35;
        startScenario();
        persist();
        $('#target').textContent=objectives[task];
        mission.hidden=false;
        $('#repair').hidden=task!==3;
        $('#fault-source').value='air';
        shell.scrollIntoView({block:'start'});
        mission.focus({preventScroll:true});
    });
    if ($('#clear-badges')) $('#clear-badges').onclick=()=>{
        workshop.write('badges',[]);showBadges();
    };
    loadZone(zone);showBadges();
    window.addEventListener('hashchange',()=>{
        if (location.hash==='#lcd') {
            cancelMission();
            view('lcd');
        }
    });
    window.addEventListener('pageshow', e=>{
        if(e.persisted) {cancelMission();loadZone(workshop.current());showBadges();}
    });
    window.addEventListener('pagehide',()=>{ if(running)persist(); });
    window.addEventListener('storage', e=>{
        if(e.key==='agrivisit:zone'+zone && !running && task<0) loadZone(zone);
        if(e.key==='agrivisit:badges')showBadges();
    });
})();
