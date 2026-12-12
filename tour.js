// Восемь эпизодов по 7,5 секунды. Выставочный режим добавляет главы и повтор.
(() => {
    const player=$('#player');
    const art=greenhouseScene($('#drawing'),$('.film-art'));
    const limit=$('#tour-limit');
    const title=$('#chapter-title');
    const action=$('#tour-next');
    const stepTime=7500;
    const slides=[
        ['greenhouse',tr('Утро в парнике','Morning in the greenhouse'),tr('Солнце поднимается. Рассада остаётся одна на весь день. Кто заметит, что стало жарко?','The sun is rising. Your seedlings are alone all day. Who will notice when it gets too hot?')],
        ['guide',tr('Сначала измеряем','First, a reading'),tr('Датчик у растений измеряет температуру воздуха. Сейчас комфортные 24 °C в нашем учебном примере.','A sensor near the plants measures air temperature. In this example it is a comfortable 24 °C.')],
        ['system',tr('Плата рядом','A local controller'),tr('Показание приходит на ESP32. Здесь хранится правило. Телефону не нужно постоянно оставаться рядом.','The reading goes to the ESP32. It stores the rule locally. Your phone can leave the greenhouse.')],
        ['greenhouse',tr('Полдень. Уже 34 °C','Noon. Already 34 °C'),tr('Датчик сообщает о жаре. Без правила плата только показывает число. Выберите, когда запускать вентилятор.','The sensor reports heat. Without a rule it is just a reading. Decide when the fan should start.')],
        ['system',tr('Задайте порог','Pick a threshold'),tr('Условие строгое — температура должна быть выше порога. Попробуйте 34 °C, затем 28 °C.','The reading must be strictly above the threshold. Try 34 °C and then 28 °C.')],
        ['greenhouse',tr('Результат правила','The decision'),''],
        ['interfaces',tr('Проверка с телефона','Check from a phone'),tr('На макете видно то же решение. Откройте теплицу, чтобы изменить порог или посмотреть график.','The mockup shows the same decision. Open the greenhouse to change a threshold or inspect the chart.')],
        ['estate',tr('От рассады к участку','Beyond the seedlings'),tr('Для зелени подойдёт другой режим. Переключите зону в симуляторе или выберите объект на карте участка.','Herbs may need a different setting. Switch zones in the simulator or pick a place on the garden map.')],
        ['prototype',tr('Как устроен модуль','Inside a module'),tr('Крышка, лоток и отсек для электроники. Это эскиз будущего корпуса. На странице стенда можно рассмотреть каждую часть.','Cover, growing tray and electronics bay. This enclosure is a concept. Explore all three parts in the test stand view.')],
        ['builder',tr('Соберите комплект','Plan a kit'),tr('Отметьте нужные функции. Конструктор оценит количество линий и подготовит памятку в PDF.','Pick the functions you want. The planner estimates signal lines and creates a PDF checklist.')],
        ['labs',tr('Опыты на ESP32','ESP32 experiments'),tr('В Labs собраны замеры памяти, проверки соединения и результаты с реальной платы. Они отделены от учебной модели.','Labs separates measurements, reconnection tests and real board results from the simulation.')],
        ['aeon',tr('Следующая идея — AEON','Next up — AEON'),tr('Classic выполняет местные правила. В AEON исследуем внешнюю память и наблюдение за службами. Профиль экспериментальный.','Classic runs local rules. AEON explores external memory and service monitoring. It is experimental.')]
    ];
    let exhibition=false, playing=false, index=0, elapsed=0, last=0, frame=0, idleTimer;
    const length=()=>exhibition?slides.length:8;
    const view=id=>id+tr('','-en')+'.html';
    const progress=$('.film-progress i');
    const heading=$('#shot-number');
    const next=$('#next-step');
    function verdict() {
        const starts=limit.valueAsNumber<34;
        $('#tour-value').value=limit.value+' °C';
        const result=starts?tr('Вентилятор включён','Fan on'):tr('Вентилятор выключен','Fan off');
        $('#tour-result').textContent=result;
        $('#film-output').textContent=index<4?tr('Измерение','Reading'):result;
        $('#film-setting').textContent=limit.value+' °C · '+result;
        $('#film-phone').classList.toggle('fan-on',starts);
        if (index===5) $('#chapter-text').textContent=starts ?
            tr('34 °C выше вашего порога. В модели начинается проветривание. Для остановки предусмотрен отдельный нижний порог.','34 °C exceeds your threshold. Ventilation begins. A separate lower threshold stops the fan.') :
            tr('34 °C не выше вашего порога. Запуска нет. Вернитесь на один шаг и уменьшите значение.','34 °C is at or below the threshold. The fan stays off. Go back one step and lower the value.');
        const sun=[.25,.44,.58,.95,1,1,.76,.5][index]??.6;
        art.paint({t:390+index*84, sun, lit:index===0, fan:index>=4&&starts, watering:false,online:index>=2});
    }
    function dots() {
        $('#chapters').replaceChildren();
        slides.slice(0,length()).forEach(([,name],i)=>{
            const b=document.createElement('button');
            b.title=name;
            b.setAttribute('aria-label',(i+1)+' · '+name);
            b.onclick=()=>go(i);
            $('#chapters').append(b);
        });
    }
    function show(i) {
        index=i;elapsed=0;last=performance.now();
        const [id,caption,body]=slides[index];
        player.dataset.shot=index;
        heading.textContent=String(index+1).padStart(2,'0')+' / '+length();
        pressed(all('#chapters button'),all('#chapters button')[index]);
        $('#chapter-kind').textContent=exhibition?'AgriSwarm · '+(index+1):tr('Шаг ','Step ')+(index+1)+' / 8';
        title.textContent=caption;
        $('#chapter-text').textContent=body;
        next.disabled=index===length()-1 && !exhibition;
        $('#prev-step').disabled=index===0;
        $('#adjust').hidden=index!==4;
        $('#film-phone').hidden=index!==6;
        $('.film-values').hidden=index>=7;
        if(index<7) $('#film-temp').textContent=[21,24,26,34,34,34,34][index]+' °C';
        $('#probe-mark').style.display=index>=1 && index<=4?'':'none';
        $('#core-mark').style.display=index===2?'':'none';
        $('#film-wire').style.display=index>=2 && index<=5?'':'none';
        const special=$('#film-special');
        special.hidden=index<7;
        if (index>=7) {
            special.replaceChildren();
            if(index===10 || index===11) {
                const metric=document.createElement('strong');
                metric.textContent=index===10?'705 / 705':'AEON';
                const note=document.createElement('span');
                note.textContent=index===10?tr('Программные проверки на ПК','Firmware tests on a computer'):'ESP32  /  FreeRTOS  /  PSRAM';
                special.append(metric,note);
            } else {
                const img=new Image();
                img.src=index===7?'assets/plot'+tr('','-en')+'.svg':index===8?'assets/module-exploded-concept.webp':'assets/prototype-design-board.webp';
                img.alt=index===7?tr('План участка','Garden map'):tr('Концепт AgriSwarm','AgriSwarm concept');
                special.append(img);
            }
        }
        action.hidden=index<4 || exhibition;
        action.href=index===7?view('estate'):view(index===6?'interfaces':'greenhouse')+'#demo';
        action.textContent=index===7?tr('На карту участка →','Garden map →'):index===6?tr('Проверить на смартфоне →','Try the phone →'):tr('Применить в теплице →','Apply in greenhouse →');
        if (exhibition) $('#scan img').src='assets/qr-'+id+tr('','-en')+'.svg';
        progress.style.transform='scaleX('+index/length()+')';
        verdict();
        markChange($('.film-copy'));
    }
    function waitForVisitor() {
        clearTimeout(idleTimer);
        if (exhibition && !playing) {
            idleTimer=setTimeout(()=>{limit.value='28';show(0);setPlay(true);},Number($('#idle').value)*1000);
        }
    }
    function tick(now) {
        if (!playing || document.hidden) return;
        elapsed+=Math.max(0,now-last);last=now;
        if(elapsed>=stepTime) {
            if (index+1===length() && !exhibition) {
                progress.style.transform='scaleX(1)';
                setPlay(false);
                return;
            }
            show((index+1)%length());
        }
        if(!reducedMotion.matches)progress.style.transform='scaleX('+((index+elapsed/stepTime)/length())+')';
        frame=requestAnimationFrame(tick);
    }
    function setPlay(state) {
        playing=state;
        player.classList.toggle('playing',playing);
        cancelAnimationFrame(frame);
        $('#film-play').textContent=playing?tr('Пауза','Pause'):elapsed>=stepTime?tr('Повторить','Replay'):tr('Продолжить','Play');
        last=performance.now();
        if (playing && !document.hidden) frame=requestAnimationFrame(tick);
        waitForVisitor();
    }
    function go(i) { show(i);setPlay(false); }
    action.onclick=()=>{
        if(index===7)return;
        workshop.write('zone0',{minute:780,temp:34,soil:48,vent:+limit.value,water:35,growth:3,scene:'heat',fan:+limit.value<34});
        workshop.write('active',0);
    };
    limit.oninput=()=>{setPlay(false);verdict();};
    function toggle() {
        if(!playing && elapsed>=stepTime)show(0);
        setPlay(!playing);
    }
    $('#film-play').onclick=toggle;
    $('#replay').onclick=()=>{limit.value='28';show(0);setPlay(true);};
    $('#prev-step').onclick=()=>go(Math.max(0,index-1));
    next.onclick=()=>go((index+1)%length());
    $('.film-art').onclick=()=>{if(!exhibition)toggle();};
    $('#idle').onchange=waitForVisitor;
    player.addEventListener('pointerdown',e=>{
        if(exhibition && !e.target.closest('#cinema,#film-play,#replay')) setPlay(false);
    });
    player.addEventListener('keydown',e=>{
        if(exhibition)waitForVisitor();
        if(e.target.matches('select,input')) return;
        if(e.key==='ArrowRight') next.click();
        if(e.key==='ArrowLeft') $('#prev-step').click();
    });
    function mode(value) {
        exhibition=value;
        player.classList.toggle('cinema',value);
        document.body.classList.toggle('is-show',value);
        $('#scan').hidden=$('#idle-select').hidden=!value;
        $('#skip-film').hidden=value;
        $('#cinema').textContent=value?tr('× Выйти','× Exit'):tr('⛶ Выставка','⛶ Exhibit');
        dots();show(0);setPlay(value || !reducedMotion.matches);
    }
    $('#cinema').onclick=async()=>{
        if(exhibition) {
            mode(false);
            if(document.fullscreenElement)await document.exitFullscreen();
        } else {
            mode(true);
            try { await player.requestFullscreen(); } catch { /* Остаётся полноэкранная вёрстка. */ }
        }
    };
    document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement && exhibition) mode(false);});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&exhibition)mode(false);});
    document.addEventListener('visibilitychange',()=>setPlay(playing));
    reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)setPlay(false);});
    dots();show(0);setPlay(!reducedMotion.matches);
})();
