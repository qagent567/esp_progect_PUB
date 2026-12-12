// Плавное движение объёмного концепта. Цикл останавливается вне экрана.
document.querySelectorAll('.luxury-stage').forEach(stage => {
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    const precisePointer = matchMedia('(hover: hover) and (pointer: fine)');
    const pauseButton = stage.querySelector('.motion-toggle');
    let paused = false;
    let visible = true;
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let lastTime = 0;
    let phase = 0;

    function draw(time) {
        const delta = Math.min((time - lastTime) / 1000 || 0, .05);
        lastTime = time;
        phase += delta;
        currentX += (targetX - currentX) * .055;
        currentY += (targetY - currentY) * .055;
        stage.style.setProperty('--model-yaw', `${-24 + Math.sin(phase * .4) * 7 + currentX * 13}deg`);
        stage.style.setProperty('--model-pitch', `${-13 + currentY * 7}deg`);
        stage.style.setProperty('--model-lift', `${Math.sin(phase * .75) * 7}px`);
        frame = requestAnimationFrame(draw);
    }
    function updateMotion() {
        const running = visible && !paused && !motionPreference.matches && !document.hidden;
        stage.dataset.paused = String(!running);
        if (running && !frame) { lastTime = 0; frame = requestAnimationFrame(draw); }
        if (!running && frame) { cancelAnimationFrame(frame); frame = 0; }
        if (motionPreference.matches && !paused) {
            stage.style.setProperty('--model-yaw', '-24deg');
            stage.style.setProperty('--model-pitch', '-13deg');
            stage.style.setProperty('--model-lift', '0px');
        }
        pauseButton.disabled = motionPreference.matches;
        pauseButton.textContent = motionPreference.matches ? tr('Статичный вид','Static view') : paused ? tr('Продолжить ↗','Resume ↗') : tr('Пауза ↙','Pause ↙');
        pauseButton.setAttribute('aria-pressed', String(paused));
        pauseButton.setAttribute('aria-label', paused ? tr('Продолжить движение 3D-концепта','Resume 3D model') : tr('Приостановить движение 3D-концепта','Pause 3D model'));
    }
    stage.addEventListener('pointermove', event => {
        if (!precisePointer.matches || paused || motionPreference.matches) return;
        const bounds = stage.getBoundingClientRect();
        targetX = (event.clientX - bounds.left) / bounds.width - .5;
        targetY = (event.clientY - bounds.top) / bounds.height - .5;
    });
    stage.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; });
    pauseButton.addEventListener('click', () => { paused = !paused; updateMotion(); });
    const reveal = stage.querySelector('.x-ray');
    if (reveal) {
        const module = document.createElement('div');
        module.className = 'inner-board';
        module.textContent = 'ESP32';
        stage.querySelector('.module-base').append(module);
        reveal.onclick = () => {
            const open = stage.classList.toggle('transparent');
            reveal.setAttribute('aria-pressed', String(open));
            reveal.textContent = open ? tr('Вернуть корпус','Restore enclosure') : tr('Показать электронику','Show electronics');
        };
    }
    if (stage.id === 'board') {
        const control = id => document.getElementById(id);
        const yaw = control('yaw'), zoom = control('zoom');
        const scene = stage.querySelector('.model-scene');
        const device = control('sample-device');
        const info = control('board-info');
        const descriptions = {
            none: info.textContent,
            'rf-shield': tr('Модуль ESP32 обрабатывает показания и проверяет условия.','The ESP32 module processes readings and checks conditions.'),
            'pcb-pins': tr('Контакты связывают плату с датчиками и индикаторами. Набор линий зависит от модели.','Pins connect the board to sensors and indicators. Available lines depend on the board.'),
            'pcb-usb': tr('USB нужен для связи с компьютером и загрузки прошивки.','USB provides the link to the computer for flashing.'),
            'pcb-antenna': tr('Антенна для беспроводной связи находится на краю модуля.','The wireless antenna sits at the edge of the module.'),
            probe: tr('Учебное показание 24 °C. Подсвечены разъёмы для периферии.','Sample reading 24 °C. The peripheral headers are highlighted.'),
            led: tr('Световая индикация подтверждает действие в учебной модели.','The indicator confirms an action in this model.')
        };
        function highlight(key) {
            const part = key === 'probe' ? 'pcb-pins' : key === 'led' ? 'pcb-led' : key;
            stage.querySelectorAll('.lit-part').forEach(el => el.classList.remove('lit-part'));
            stage.querySelectorAll('.'+part).forEach(el => el.classList.add('lit-part'));
            document.querySelectorAll('#board-pick button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.focus === part)));
            info.textContent = descriptions[key];
        }
        document.querySelectorAll('#board-pick button').forEach(b => b.onclick = () => {
            device.value = 'none';
            highlight(b.dataset.focus);
        });
        device.onchange = () => highlight(device.value);
        function angle() {
            paused = true;
            updateMotion();
            stage.style.setProperty('--model-yaw',yaw.value+'deg');
            control('yaw-text').value = yaw.value+'°';
        }
        yaw.oninput = angle;
        zoom.oninput = () => {
            stage.style.setProperty('--board-zoom',zoom.valueAsNumber / 100);
            control('zoom-text').value = zoom.value+'%';
        };
        let drag;
        scene.onpointerdown = e => {
            if (!e.isPrimary || e.button !== 0) return;
            scene.setPointerCapture(e.pointerId);
            const current = parseFloat(stage.style.getPropertyValue('--model-yaw'));
            drag = [e.clientX,Number.isFinite(current) ? current : yaw.valueAsNumber];
        };
        scene.onpointermove = e => {
            if (!drag || !scene.hasPointerCapture(e.pointerId)) return;
            yaw.value = Math.round(drag[1] + (e.clientX - drag[0]) * 360 / scene.clientWidth);
            angle();
        };
        scene.onlostpointercapture = () => { drag = null; };
        control('board-reset').onclick = () => {
            device.value = 'none';
            highlight('none');
            zoom.value = '100'; zoom.oninput();
            yaw.value = '-24'; angle();
            targetX = targetY = currentX = currentY = phase = 0;
            paused = false;
            updateMotion();
        };
    }
    motionPreference.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateMotion);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => { visible = entries[0].isIntersecting; updateMotion(); }, {threshold:.05}).observe(stage);
    }
    updateMotion();
});
