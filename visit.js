(() => {
    const {read,write} = workshop;
    const locale = tr('','-en');
    const pageURL = id => id + locale + '.html';
    const localPages = siteTopics.filter(([,href])=>!href.includes('#'));
    const pageKeys = localPages.map(([,href])=>href.split('-en.')[0].split('.')[0]);
    const previous = read('recent',[]).filter(id=>pageKeys.includes(id) && id!==sitePage).slice(0,5);
    if (pageKeys.includes(sitePage)) write('recent',[sitePage,...previous]);
    if (!read('seen',false)) {
        document.querySelector('.brand').classList.add('first-arrival');
        write('seen',true);
    }
    const vocabulary = {
        ESP32: [tr('Плата с микроконтроллером. Считывает показания и выполняет заданные правила.','A microcontroller board that reads sensors and runs rules.'),
            tr('Семейство микроконтроллеров. Для сборки важны точный вариант чипа, плата и объём Flash.','A microcontroller family. Match the chip variant, board and flash size to the image.')],
        GPIO: [tr('Контакт платы для получения или выдачи сигнала.','A board pin for reading or sending a signal.'),
            tr('Линия ввода или вывода общего назначения. Направление, функции и ограничения зависят от платы.','A general-purpose input or output. Pin functions and constraints vary by board.')],
        Mesh: [tr('Несколько узлов обмениваются показаниями.','A group of nodes sharing readings.'),
            tr('Распределённая сеть узлов. Карта на сайте рассчитывает достижимость по условным связям, без моделирования эфира.','A distributed network. The site calculates graph reachability without simulating radio conditions.')],
        PSRAM: [tr('Дополнительное рабочее пространство для данных. После выключения питания они исчезают.','Extra working memory. Its contents disappear when power is lost.'),
            tr('Внешняя псевдостатическая оперативная память. Для AEON рассматривается отдельно от хранилища Flash и SD.','External pseudo-static RAM considered for AEON, distinct from flash or SD storage.')],
        FreeRTOS: [tr('Помогает плате распределять время между несколькими задачами.','Helps the board divide time among tasks.'),
            tr('Ядро реального времени с планировщиком задач. Предлагаемые службы AEON проектируются поверх него.','A real-time kernel with task scheduling. The proposed AEON services build on it.')],
        DHT: [tr('Один датчик измеряет влажность воздуха и температуру.','One sensor measures air humidity and temperature.'),
            tr('Семейство цифровых датчиков температуры и относительной влажности с общей линией данных.','A family of digital temperature and relative humidity sensors with one data line.')]
    };
    let expert=read('expert',false);
    const normalize=text=>text.toLowerCase().replaceAll('ё','е').replace(/[\s‐‑–-]/g,'');
    function searchPanel() {
        if ($('dialog[open]')) return;
        setMenu(false);
        const dialog=document.createElement('dialog');
        dialog.className='quick-find';
        dialog.setAttribute('aria-label',tr('Поиск по сайту','Search the site'));
        dialog.innerHTML='<div><input type="search" id="query" autocomplete="off"><button type="button">Esc ×</button></div><p role="status"></p><ul></ul>';
        const input=dialog.querySelector('input');
        input.placeholder=tr('Найти раздел или термин','Find a topic or term');
        input.setAttribute('aria-label',input.placeholder);
        const results=dialog.querySelector('ul');
        function find() {
            const words=input.value.trim().split(/\s+/).map(normalize);
            const entries=Object.keys(vocabulary).map(name=>[name,pageURL('guide')+'#term-'+name,tr('Словарь','Glossary')]);
            const pool=input.value.trim() ? siteTopics.concat(entries) : localPages;
            const matches=pool.filter(item=>words.every(w=>normalize(item.join(' ')).includes(w)));
            results.replaceChildren();
            for (const [title,href,context] of matches) {
                const node=document.createElement('li');
                const anchor=document.createElement('a');
                const small=document.createElement('small');
                anchor.href=href;
                anchor.textContent=title;
                small.textContent=context;
                anchor.append(small);
                anchor.onclick=()=>dialog.close();
                node.append(anchor);
                results.append(node);
            }
            dialog.querySelector('p').textContent=matches.length ?
                tr('Результатов — ','Results — ')+matches.length :
                tr('Попробуйте другое слово, например «датчик».','Try a different word such as “sensor”.');
        }
        input.oninput=find;
        dialog.addEventListener('keydown',e=>{
            // В поле поиска браузер может забрать первое нажатие Esc для очистки текста.
            if (e.key==='Escape') {
                e.preventDefault();
                dialog.close();
                return;
            }
            const items=Array.from(results.querySelectorAll('a'));
            if (!items.length) return;
            const i=items.indexOf(document.activeElement);
            if (e.key==='Enter' && document.activeElement===input) items[0].click();
            if (['ArrowUp','ArrowDown'].includes(e.key)) {
                e.preventDefault();
                if (i<=0 && e.key==='ArrowUp') input.focus();
                else items[Math.min(items.length-1,i+(e.key==='ArrowUp'?-1:1))].focus();
            }
        });
        const dismiss=dialog.querySelector('button');
        dismiss.setAttribute('aria-label',tr('Закрыть поиск','Close search'));
        dismiss.onclick=()=>dialog.close();
        dialog.onclick=e=>{ if(e.target===dialog)dialog.close(); };
        // Экранная клавиатура уменьшает видимую область без изменения высоты страницы.
        const viewport=window.visualViewport;
        function fitKeyboard() {
            if (!viewport) return;
            dialog.style.setProperty('--view-height', viewport.height+'px');
            dialog.style.setProperty('--view-top', viewport.offsetTop+'px');
        }
        fitKeyboard();
        viewport?.addEventListener('resize', fitKeyboard);
        viewport?.addEventListener('scroll', fitKeyboard);
        dialog.onclose=()=>{
            viewport?.removeEventListener('resize', fitKeyboard);
            viewport?.removeEventListener('scroll', fitKeyboard);
            dialog.remove();
        };
        document.body.append(dialog);
        find();
        dialog.showModal();
        input.focus();
    }
    $('#find').onclick=searchPanel;
    if ($('#lost-find')) $('#lost-find').onclick=searchPanel;
    document.addEventListener('keydown',e=>{
        if ((e.ctrlKey||e.metaKey) && e.code==='KeyK' && !e.altKey) {
            e.preventDefault(); searchPanel();
        }
    });
    function inlineDefinition(name,button) {
        const old=$('.definition-popup');
        if (old) old.remove();
        const popup=document.createElement('div');
        popup.className='definition-popup';
        popup.textContent=vocabulary[name][Number(expert)];
        const link=document.createElement('a');
        link.textContent=tr('Открыть словарь →','Open glossary →');
        link.href=pageURL('guide')+'#term-'+name;
        popup.append(link);
        document.body.append(popup);
        const box=button.getBoundingClientRect();
        popup.style.left=Math.max(12,Math.min(innerWidth-popup.offsetWidth-12,box.left))+'px';
        popup.style.top=(innerHeight-box.bottom-12>popup.offsetHeight ? box.bottom+5 : Math.max(10,box.top-popup.offsetHeight-8))+'px';
    }
    if (['index','system','aeon','network','builder','history','labs'].includes(sitePage)) {
        const seen=new Set();
        for (const para of all('main .lead, .section > div > p, .story-panel p, .evidence article p, #plan .note')) {
            if (para.childElementCount || para.classList.contains('label')) continue;
            const term=Object.keys(vocabulary).find(x=>!seen.has(x)&&para.textContent.includes(x));
            if (!term)continue;
            seen.add(term);
            const button=document.createElement('button');
            button.className='define'; button.textContent=term;
            button.setAttribute('aria-label',tr('Объяснить ','Explain ')+term);
            button.onclick=()=>inlineDefinition(term,button);
            const [first,...rest]=para.textContent.split(term);
            para.replaceChildren(first,button,rest.join(term));
        }
        const hide=()=>$('.definition-popup')?.remove();
        document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
        document.addEventListener('click',e=>{if(!e.target.closest('.define,.definition-popup'))hide();});
        window.addEventListener('resize',hide);
        window.addEventListener('scroll',hide,{passive:true});
    }
    if (sitePage !== 'guide') return;
    let active='ESP32';
    const terms=$('#vocabulary');
    function showTerm() {
        $('#definition').textContent=vocabulary[active][Number(expert)];
        pressed(all('#level button'),$(expert?'[data-level=engineer]':'[data-level=beginner]'));
        pressed(all('#vocabulary button'),document.getElementById('term-'+active));
    }
    Object.keys(vocabulary).forEach(name=>{
        const button=document.createElement('button');
        button.textContent=name;button.id='term-'+name;
        button.onclick=()=>{active=name;showTerm();};
        terms.append(button);
    });
    const useHash=()=>{
        const name=location.hash.slice(6);
        if (location.hash.startsWith('#term-') && Object.hasOwn(vocabulary,name)) active=name;
        showTerm();
    };
    window.addEventListener('hashchange',useHash);
    useHash();
    all('#level button').forEach(button=>button.onclick=()=>{
        expert=button.dataset.level==='engineer';
        write('expert',expert);
        showTerm();
    });
    const makeLink=(container,text,href)=>{
        const a=document.createElement('a');
        a.href=href; a.textContent=text; container.append(a);
        return a;
    };
    for (const id of previous) {
        const [title,href]=localPages.find(([,url])=>url===pageURL(id));
        makeLink($('#recent'),title,href);
    }
    if (!previous.length) $('#recent').textContent=tr('Здесь появятся посещённые страницы.','Visited pages will appear here.');
    const guides=all('#catalog a');
    const marked=new Set(read('saved',[]).filter(i=>Number.isInteger(i)&&guides[i]));
    function drawSaved() {
        $('#saved-count').textContent=marked.size;
        const list=$('#saved-list');
        list.replaceChildren();
        if (!marked.size) list.textContent=tr('Нажмите звёздочку на карточке руководства.','Select the star on a guide card.');
        for (const i of marked) makeLink(list,guides[i].querySelector('h2').textContent,guides[i].href);
        all('.bookmark').forEach((b,i)=>{
            b.setAttribute('aria-pressed',String(marked.has(i)));
            b.textContent=marked.has(i)?'★':'☆';
        });
    }
    guides.forEach((a,i)=>{
        const card=document.createElement('div');
        card.className='guide-item';
        a.replaceWith(card);card.append(a);
        const b=document.createElement('button');
        b.className='bookmark';
        b.setAttribute('aria-label',tr('В закладки · ','Bookmark · ')+a.querySelector('h2').textContent);
        b.onclick=()=>{
            if(marked.has(i)) marked.delete(i); else marked.add(i);
            write('saved',[...marked]); drawSaved();
        };
        card.append(b);
    });
    drawSaved();
    const steps=all('#quick details');
    const completed=new Set(read('read',[]).filter(i=>Number.isInteger(i)&&steps[i]));
    function updateRead() {
        $('#read-progress').value=completed.size;
        $('#read-count').textContent=completed.size+' / '+steps.length;
        $('#resume').textContent=completed.size===steps.length?tr('Повторить','Review'):completed.size?tr('Продолжить','Continue'):tr('Начать','Start');
    }
    steps.forEach((step,i)=>{
        const label=document.createElement('label');
        const check=document.createElement('input');
        check.type='checkbox';check.checked=completed.has(i);
        label.className='done-step';
        label.append(check,tr('Прочитано','Read'));
        step.append(label);
        check.onchange=()=>{
            if(check.checked)completed.add(i);else completed.delete(i);
            write('read',[...completed]);updateRead();
        };
    });
    updateRead();
    $('#resume').onclick=e=>{
        e.preventDefault();
        const step=steps.find((_,i)=>!completed.has(i))||steps[0];
        step.open=true;
        step.querySelector('summary').focus({preventScroll:true});
        step.scrollIntoView({block:'start'});
    };
})();
