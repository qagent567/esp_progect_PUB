// Игровой пример для сайта. Только целые учебные показания, без обмена с устройством.
(() => {
    const workshopPage = sitePage === 'studio';
    const ageLimit = 65;
    const fields = [
        [tr('Температура','Temperature'), '°C', -10, 50, 31, 28],
        [tr('Влажность воздуха','Air humidity'), '%', 0, 100, 56, 70],
        [tr('Аналоговый вход','Analogue input'), tr('отсч.','counts'), 0, 1000, 360, 500],
        [tr('Контактный датчик','Contact switch'), '', 0, 1, 1, 1]
    ];
    const ops = ['>', '<', '≥', '≤', '='];
    const tests = [(v,t)=>v>t, (v,t)=>v<t, (v,t)=>v>=t, (v,t)=>v<=t, (v,t)=>v===t];
    const example = i => [fields[i][4], 0, [0,0,1,4][i], fields[i][5]];
    const limits = (n,lo,hi) => Number.isInteger(n) && n>=lo && n<=hi;
    const presets = {
        warm: [[31,0,0,28],[56,0,0,70]],
        wet: [[31,0,0,28],[81,0,0,70]],
        cool: [[22,0,0,28],[60,0,0,70]],
        lost: [[31,0,0,28],[81,66,0,70]]
    };
    const readSetup = value => {
        if (!value || value.length>95 || !/^[\d,.-]+$/.test(value)) return null;
        const input = value.split('.');
        if (!limits(input.length,2,4)) return null;
        const rows = input.map(s=>s.split(',').map(item=>/^-?\d+$/.test(item) ? Number(item) : NaN));
        return rows.every(([reading,age,op,limit,...extra],i)=>{
            const [,,lo,hi] = fields[i];
            return !extra.length && limits(reading,lo,hi) && limits(age,0,90) &&
                limits(op,0,ops.length-1) && limits(limit,lo,hi) && (i!==3 || op===4);
        }) ? rows : null;
    };
    const serialize = rows => rows.map(a=>a.join(',')).join('.');
    const params = new URLSearchParams(location.search);
    let rows = workshopPage && readSetup(params.get('run'));
    if (!rows) rows = presets.warm.map(a=>a.slice());
    const urlFor = (share = false) => {
        const base = share && location.protocol==='file:' ? 'https://qagent567.github.io/esp_progect_PUB/' : document.baseURI;
        const link = new URL(tr('studio.html','studio-en.html'),base);
        link.searchParams.set('run',serialize(rows));
        link.hash = 'compare';
        return link;
    };
    function render() {
        const checks = rows.map(([reading,age,op,limit])=>age>ageLimit ? null : tests[op](reading,limit));
        const met = checks.filter(Boolean).length;
        const stale = checks.filter(x=>x===null).length;
        for (const button of all('[data-run]')) {
            button.setAttribute('aria-pressed',String(serialize(presets[button.dataset.run])===serialize(rows)));
        }
        all('.house').forEach(house=>{
            const every = house.dataset.logic==='and';
            const pass = every ? met===rows.length : met>0;
            house.classList.toggle('passes',pass);
            house.querySelector('b').textContent = pass ? tr('Есть сигнал','Signal') : tr('Нет сигнала','No signal');
            house.querySelector('small').textContent = every ? tr('Нужны все','All required') : tr('Хватит одного','Any one');
        });
        let note = met===rows.length ? tr('Все условия выполнены. Оба индикатора горят.','All conditions hold. Both indicators light up.')
            : met>0 ? tr('Выполнена только часть условий. Сигнал даёт лишь «ИЛИ».','Only some conditions hold. Only OR sends a signal.')
            : tr('Ни одно условие не выполнено. Оба индикатора погашены.','No condition holds. Neither indicator lights up.');
        if (stale) note += tr(' Устаревшие показания не учитываются.',' Stale readings cannot satisfy a condition.');
        $('#reasoning').textContent = note;
        if (!workshopPage) {
            $('#sample-data').textContent = rows[0][0]+' °C  ·  '+rows[1][0]+' %';
            $('#open-workshop').href = urlFor().href;
            return;
        }
        for (const node of all('[data-logic-mini]')) {
            const every=node.dataset.logicMini==='and';
            const pass=every ? met===rows.length : met>0;
            node.classList.toggle('passes',pass);
            node.textContent=(every ? tr('И','AND') : tr('ИЛИ','OR'))+' · '+(pass ? tr('Есть сигнал','Signal') : tr('Нет сигнала','No signal'));
        }
        $('#count-lines').textContent = rows.length+' / 4';
        $('#add-input').disabled = rows.length===fields.length;
        $('#shared').hidden = true;
        all('.entry').forEach((el,i)=>{
            const [reading,age,op,limit]=rows[i];
            const unit=fields[i][1];
            const flag=el.querySelector('.flag');
            el.dataset.check = String(checks[i]);
            flag.textContent = checks[i]===null ? tr('Устарело','Stale') : checks[i] ? tr('Да','Yes') : tr('Нет','No');
            el.querySelector('.measure').value = reading+' '+unit;
            el.querySelector('.how-old').value = age+tr(' с',' s');
            el.querySelector('.condition-read').textContent = reading+' '+ops[op]+' '+limit+' '+unit;
        });
    }
    const label = (i,key)=>fields[i][0]+tr(' · ',' · ')+key;
    function editor() {
        const inputs=$('#inputs');
        inputs.replaceChildren();
        rows.forEach(([reading,age,op,limit],i)=>{
            const [name,unit,lo,hi]=fields[i];
            const el=document.createElement('div');
            el.className='entry';
            el.innerHTML='<div class="entry-name"><strong></strong><span class="flag"></span></div>'+
                '<div class="entry-main"><div><output class="measure"></output><input class="reading" type="range"></div>'+
                '<select class="relation"></select><input class="limit" type="number"></div>'+
                '<label class="age"><span>'+tr('Возраст','Age')+'</span><input type="range" min="0" max="90" class="seconds"><output class="how-old"></output></label>'+
                '<small class="condition-read"></small>';
            const at = selector=>el.querySelector(selector);
            at('strong').textContent=(i+1)+' · '+name;
            if (i>=2 && i===rows.length-1) {
                const remove=document.createElement('button');
                remove.className='drop-line';
                remove.textContent='×';
                remove.setAttribute('aria-label',label(i,tr('Убрать','Remove')));
                remove.onclick=()=>{rows.pop(); editor(); $('#add-input').focus({preventScroll:true});};
                at('.entry-name').append(remove);
            }
            const configure=(node,value,desc,index)=>{
                node.setAttribute('aria-label',label(i,desc));
                node.value=value;
                node.oninput=()=>{
                    if (!node.checkValidity() || node.value==='') return;
                    rows[i][index]=Number(node.value);
                    render();
                };
                node.onblur=()=>{
                    if (!node.checkValidity() || node.value==='') node.value=rows[i][index];
                };
            };
            for (const item of el.querySelectorAll('.reading,.limit')) {
                item.min=lo; item.max=hi; item.step=1;
            }
            const select=at('.relation');
            ops.forEach((symbol,j)=>{if (i!==3 || j===4) select.add(new Option(symbol,j));});
            select.disabled=i===3;
            at('.limit').required=true;
            configure(at('.reading'),reading,tr('Показание','Reading')+' '+unit,0);
            configure(at('.seconds'),age,tr('Возраст в секундах','Age in seconds'),1);
            configure(select,op,tr('Сравнение','Comparison'),2);
            configure(at('.limit'),limit,tr('Порог','Threshold')+' '+unit,3);
            inputs.append(el);
        });
        render();
    }
    function usePreset(id) {
        rows=presets[id].map(r=>r.slice());
        if (workshopPage) editor(); else render();
        markChange($('#pair'));
    }
    for(const b of all('[data-run]')) b.onclick=()=>usePreset(b.dataset.run);
    if (!workshopPage) {render(); return;}
    $('#add-input').onclick=()=>{
        if (rows.length>=4) return;
        rows.push(example(rows.length));
        editor();
        $('.entry:last-child .reading').focus();
    };
    $('#try-age').onclick=()=>usePreset('lost');
    $('#restart-rule').onclick=()=>usePreset('warm');
    $('#share-run').onclick=async()=>{
        const url=urlFor(true);
        $('#shared').hidden=false;
        const input=$('#lesson-url');
        input.value=url.href;
        input.focus(); input.select();
        $('#link-status').textContent=tr('Выделенную ссылку можно скопировать.','Copy the selected link.');
        try {
            await navigator.clipboard.writeText(url.href);
            $('#link-status').textContent=tr('Ссылка скопирована.','Link copied.');
        } catch { /* Поле остаётся доступным для ручного копирования. */ }
    };
    // При смене языка переносим только числовые параметры модели.
    $('#language').addEventListener('click',e=>{
        e.currentTarget.search=urlFor().search;
        e.currentTarget.hash='compare';
    });
    editor();
})();
