// Метки относятся только к иллюстрации разобранного модуля.
(() => {
    const pins = all('.markers .pin');
    const popover = $('#piece');
    const copy = [
        [tr('Свет над растениями','Light above the plants'),tr('В эскизе подсветка встроена в крышку. В симуляторе можно увидеть, как меняется освещение в течение дня.','The concept places lights in the lid. Explore changes over a day in the simulator.'),'greenhouse','#demo',tr('Перевести часы','Move the clock')],
        [tr('Лоток для рассады','Seedling tray'),tr('Один лоток — одна учебная зона. Попробуйте задать разные пороги для рассады и зелени.','One tray represents one simulated zone. Try setting separate thresholds for seedlings and herbs.'),'greenhouse','#challenges',tr('Открыть задания','Try the challenges')],
        [tr('Отсек с ESP32','ESP32 compartment'),tr('Контроллер сверяет показания с правилами на самой плате. Расположение электроники на рисунке условное.','The controller checks readings locally. The positions of the electronics are illustrative.'),'system','#board',tr('Повернуть плату в 3D','Rotate the 3D board')]
    ];
    let current;
    function close() {
        popover.hidden=true;
        current?.setAttribute('aria-expanded','false');
        current=null;
    }
    function refresh() {
        close();
        $('.markers').hidden=!$('#concept').getAttribute('src').includes('exploded');
    }
    refresh();
    new MutationObserver(refresh).observe($('#concept'),{attributes:true,attributeFilter:['src']});
    pins.forEach((pin,i)=>pin.onclick=()=>{
        const closing=current===pin;
        close();
        if (closing) return;
        current=pin;
        pin.setAttribute('aria-expanded','true');
        const [name,body,page,hash,cta]=copy[i];
        popover.querySelector('strong').textContent=name;
        popover.querySelector('p').textContent=body;
        const link=popover.querySelector('a');
        link.href=page+tr('','-en')+'.html'+hash;
        link.textContent=cta+' →';
        popover.hidden=false;
        markChange(popover);
        popover.querySelector('button').focus({preventScroll:true});
    });
    const dismiss=()=>{current?.focus({preventScroll:true});close();};
    popover.querySelector('button').onclick=dismiss;
    document.addEventListener('keydown',event=>{ if(event.key==='Escape' && current)dismiss(); });
    for (const name of ['click','focusin']) document.addEventListener(name,event=>{
        if (!event.target.closest('.markers')) close();
    });
})();
