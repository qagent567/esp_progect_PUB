// Общее оформление экскурсии и учебного стенда. Один экземпляр на странице.
function greenhouseScene(sky, landscape) {
    const clamp = (n,min,max)=>Math.min(max, Math.max(min,n));
    const series = (n,render) => Array.from({length:n},(_,i)=>render(i)).join('');
    // Несколько ярусов листьев на стебле, общая точка крепления каждой пары.
    function plant(i, stage=5) {
        const height = [88,117,97,122,91][i]*(.18+.82*stage/5);
        const tiers = Math.min(4,stage);
        const step = (height-20)/tiers;
        return '<g transform="translate('+(187+i*89)+' 341)"><g class="sprout" style="--delay:-'+i*.72+'s">'+
          '<path d="M0 0Q-5 -'+height*.5+' 1 -'+height+'" fill="none" stroke="#6da754" stroke-width="5"/>'+
          series(tiers,j => '<g transform="translate(-1 -'+(22+j*step)+') scale('+((1-j*.13)*(.37+stage*.126))+')">'+
          '<path d="M0 0 Q-28 0 -38 -28 Q-5 -30 0 0" fill="url(#leaf)"/><path d="M0 0L-28 -21" stroke="#d9fa80" opacity=".53"/>'+
          '<path d="M0 -5 Q28 -5 37 -34 Q7 -36 0 -5" fill="url(#leaf2)"/><path d="M0 -5L28 -27" stroke="#edf9ab" opacity=".6"/></g>')+
          '<path d="M1 -'+(height-4)+' q-17 -13 3 -31 q12 14 -3 31" fill="#b0dc67"/>'+
          (i%2 && stage===5 ? '<g fill="#f2a24a"><circle cx="-8" cy="-51" r="7"/><circle cx="7" cy="-58" r="9"/></g>':'')+
          '</g></g>';
    }
    sky.innerHTML = `<svg viewBox="0 0 800 436" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#58a69f"/><stop offset=".72" stop-color="#f8e4ae"/></linearGradient>
        <linearGradient id="glass" x2=".7" y2="1"><stop stop-color="#b6f3f8" stop-opacity=".23"/><stop offset=".55" stop-color="#235950" stop-opacity=".25"/><stop offset="1" stop-color="#153437" stop-opacity=".65"/></linearGradient>
        <linearGradient id="leaf" x2="1" y2=".7"><stop stop-color="#d5f279"/><stop offset="1" stop-color="#407e3d"/></linearGradient>
        <linearGradient id="leaf2" x2=".95" y2=".6"><stop stop-color="#458f4f"/><stop offset="1" stop-color="#bdea6d"/></linearGradient>
        <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#fff4aa" stop-opacity=".77"/><stop offset="1" stop-color="#ffd364" stop-opacity="0"/></linearGradient>
        <radialGradient id="aura"><stop stop-color="#ffea9d" stop-opacity=".75"/><stop offset="1" stop-color="#ffe781" stop-opacity="0"/></radialGradient>
        <pattern id="soilPattern" width="19" height="13" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2" fill="#ad7b49"/><circle cx="15" cy="11" r="1" fill="#edbc86"/></pattern>
      </defs>
      <rect width="800" height="436" fill="#102437"/>
      ${series(56,i=>'<circle cx="'+(i*181%800)+'" cy="'+(i*41%196)+'" r="'+(i%3*.45+.5)+'" fill="#ebffef" opacity=".8"/>')}
      <path d="M684 41a30 30 0 1 0 30 43 36 36 0 0 1-30-43" fill="#fff8cd"/>
      <rect id="daylight" width="800" height="436" fill="url(#dawn)"/>
      <g id="sun"><circle r="119" fill="url(#aura)"/><circle r="30" fill="#fff4ad"/></g>
      <g id="valley"><path d="M0 195L107 142 231 221 398 168 451 193 614 130 800 203V436H0" fill="#56897b"/>
      <path d="M0 210 Q140 115 360 280 Q620 184 800 169V436H0" fill="#3b7763"/>
      <path d="M0 226 Q370 301 800 216V436H0" fill="#326048"/>
      ${series(19,i=>'<path transform="translate('+(i*49-26)+' '+(231+33*Math.sin(i)+i%4*8)+') scale('+(1+i%4*.31)+')" d="M0 0l-18 38h8l-15 25h50L10 38h8Z" fill="#214e3f"/>')}
      <path d="M0 310 Q378 270 800 323V436H0" fill="#224637"/>
      <path d="M0 355 Q160 379 800 338V436H0" fill="#193e31"/></g>
      <ellipse cx="408" cy="390" rx="344" ry="26" fill="#081b19" opacity=".5"/>
      <path d="M116 368V157L335 57H474L682 157V368Z" fill="url(#glass)" stroke="#94c3b0" stroke-width="5"/>
      <path d="M335 57L116 157H566L682 157 474 57ZM570 157L335 57M566 157V372M116 157V368M172 132H610M405 57L628 157V369M225 107H576" stroke="#d7eee1" stroke-opacity=".75" stroke-width="3" fill="none"/>
      <path d="M116 157L216 109H322L217 157L116 263Z" fill="#e0f5d7" opacity=".12"/>
      <g stroke="#1a3834" stroke-width="6"><path d="M154 174H531M178 157V174M504 157V174"/></g>
      <g id="sunlamp"><path d="M169 177H521L580 341H115Z" fill="url(#beam)"/><path d="M169 175H521" stroke="#fff6af" stroke-width="6" stroke-linecap="round"/></g>
      <g transform="translate(623 207)"><circle r="39" fill="#16382f" stroke="#94bcad" stroke-width="5"/>
        <g id="blades" fill="#c6e8df">${series(5,i=>'<path transform="rotate('+i*72+')" d="M0 2Q-21 -28 2 -32Q16 -30 0 2"/>')}</g><circle r="6" fill="#86ab95"/></g>
      <g class="airflow" stroke="#ccfff8" stroke-linecap="round" stroke-width="3" fill="none"><path d="M572 191Q415 235 242 194M567 207Q390 264 296 220M570 223Q501 272 347 238"/></g>
      <rect x="150" y="331" width="404" height="44" rx="9" fill="#684934"/><path d="M152 334H550V362H152Z" fill="url(#soilPattern)"/>
      <g id="plants">${series(5,plant)}</g>
      <path d="M135 316H535Q550 316 550 330V360H613" stroke="#153233" stroke-width="9" fill="none"/>
      <g id="rain">${series(11,i=>'<path d="M'+(158+i*37)+' 318v32" stroke="#70edfa" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 10"/>')}</g>
      <path d="M116 353H566L682 353V383L566 392H116Z" fill="#18332e" stroke="#88a999" stroke-width="3"/>
      <path d="M566 356V390" stroke="#6b8e85" stroke-width="3"/>
      <g transform="translate(584 268)"><rect width="76" height="65" rx="8" fill="#14312a" stroke="#99c1ad" stroke-width="3"/>
        <text x="38" y="26" text-anchor="middle" fill="#e9ffed" font-size="15">ESP32</text><circle id="power-dot" cx="38" cy="46" r="6" fill="#c0ff79"/></g>
      <path d="M116 157V355M566 157V353M682 157V353" stroke="#bad6c9" stroke-width="6"/>
    </svg>`;
    return {
        stage: n => { $('#plants').innerHTML=series(5,i=>plant(i,n)); },
        paint({t, sun, lit, fan, watering, online}) {
        $('#daylight').style.opacity=clamp(sun*3,0,1);
        $('#sun').setAttribute('transform','translate('+(70+660*(t-360)/720)+' '+(184-sun*137)+')');
        $('#sun').style.opacity=clamp(sun*6,0,1);
        $('#valley').style.opacity=.23+.77*sun;
        $('#plants').style.opacity=lit?1:.45+sun*.55;
        $('#sunlamp').style.opacity=Number(lit);
        $('#power-dot').style.opacity=Number(online);
        landscape.classList.toggle('breeze',fan);
        landscape.classList.toggle('watering',watering);
        }
    };
}
