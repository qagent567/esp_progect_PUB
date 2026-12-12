// Карта и список управляют одним выбором. Названия объектов совпадают с пресетами конструктора.
(() => {
    const places = [
        ['glass',287,452,tr('Теплица','Greenhouse'),
            tr('В полдень воздух нагрелся, но земля ещё влажная. В учебной теплице можно проверить, почему работает только вентилятор.','At noon the air is hot but the soil is still moist. Try the simulator to see why only the fan runs.'),
            tr('Датчики климата и почвы, вентиляция, полив.','Climate and soil sensors, fan and watering.')],
        ['bed',626,516,tr('Грядки','Beds'),
            tr('После дождя полив можно пропустить. Сравните влажность почвы на солнечной и теневой грядках, прежде чем выбирать порог.','After rain the beds may need no water. Compare soil moisture in sunny and shady spots before choosing a threshold.'),
            tr('Датчик влажности почвы и полив.','Soil moisture sensor and watering.')],
        ['tank',93,389,tr('Бочка','Water tank'),
            tr('Перед поливом полезно узнать, осталась ли вода. Начните с наблюдения за уровнем и проверьте показания на полной и пустой ёмкости.','Is there water left for the garden? Start by comparing level readings with a full and an empty tank.'),
            tr('Датчик уровня воды.','Water level sensor.')],
        ['home',280,169,tr('Дом','House'),
            tr('На подоконнике растения получают разное количество света. Отслеживайте температуру у окна и подберите время подсветки.','Windowsill plants get different amounts of sunlight. Track temperature near the window and plan lighting hours.'),
            tr('Датчик климата и подсветка.','Climate sensor and lighting.')],
        ['fruit',607,180,tr('Сад','Orchard'),
            tr('У молодых деревьев почва высыхает с разной скоростью. Выберите одну зону для наблюдений, прежде чем расширять полив.','Soil around young trees dries at different rates. Observe one zone before extending irrigation.'),
            tr('Датчик влажности почвы и полив.','Soil moisture sensor and watering.')],
        ['coop',754,358,tr('Курятник','Coop'),
            tr('Посмотрите, как меняется температура в течение дня. Нужны отдельная проверка вентиляции и постоянный присмотр за птицей.','Observe how temperature changes during the day. Airflow needs separate validation and birds need regular supervision.'),
            tr('Датчик климата, освещение, вентиляция.','Climate sensor, lighting and fan.')],
        ['pots',161,292,tr('Кашпо','Pots'),
            tr('Земля в небольшом горшке быстро пересыхает. Понаблюдайте за влажностью после полива и подберите время подсветки.','Small pots dry out quickly. Track moisture after watering and plan supplemental lighting.'),
            tr('Датчик влажности почвы и подсветка.','Soil moisture sensor and lighting.')]
    ];
    const plot=$('#plot');
    function select(i) {
        const [key,,,name,description,items]=places[i];
        $('#place-title').textContent=name;
        $('#place-desc').textContent=description;
        $('#place-parts').textContent=items;
        $('#place-status').textContent='0'+(i+1)+' / 07  ·  '+(i===0?tr('Учебная модель','Simulation'):tr('Идея применения','Use case idea'));
        $('#configure-place').href=tr('builder','builder-en')+'.html?place='+key+'#kit';
        for (const el of all('[data-land]')) el.classList.toggle('chosen',el.dataset.land===key);
        for (const el of all('[data-place]')) el.setAttribute('aria-pressed',String(el.dataset.place===key));
        markChange($('#place-card [aria-live]'));
    }
    places.forEach(([key,x,y,name],i)=>{
        const pin=document.createElement('button');
        pin.className='plot-pin';
        pin.textContent=i+1;
        pin.style.left=x/860*100+'%';
        pin.style.top=y/695*100+'%';
        pin.title=name;
        pin.setAttribute('aria-label',name);
        plot.append(pin);
        const tag=document.createElement('button');
        tag.textContent=(i+1)+' · '+name;
        $('#place-list').append(tag);
        pin.dataset.place=tag.dataset.place=key;
        $('[data-land='+key+']').onclick=pin.onclick=tag.onclick=()=>select(i);
    });
    select(0);
})();
