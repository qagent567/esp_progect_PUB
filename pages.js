// Учебная модель показывает только результат сравнения двух показаний.
const form = document.querySelector('#greenhouse');
if (form) {
    const temperature = document.querySelector('#temperature');
    const humidity = document.querySelector('#humidity');
    const threshold = document.querySelector('#threshold');
    const humidityLimit = document.querySelector('#humidity-limit');
    const stale = document.querySelector('#stale');
    const tempTest = document.querySelector('#temp-test');
    const humTest = document.querySelector('#hum-test');
    const result = document.querySelector('#result');
    const fan = result.querySelector('.rotor svg');
    let updateRotation;

    // Ползунок и отметка порога опираются на одну и ту же шкалу.
    function paintScale(control, limit) {
        const percent = value => 100 * (value - control.min) / (control.max - control.min) + '%';
        control.style.setProperty('--reading', percent(control.valueAsNumber));
        control.style.setProperty('--limit', percent(limit.valueAsNumber));
    }

    function showDecision() {
        const both = form.elements.logic.value === 'and';
        const hot = temperature.valueAsNumber > threshold.valueAsNumber;
        const humid = !stale.checked && humidity.valueAsNumber > humidityLimit.valueAsNumber;
        const allow = both ? hot && humid : hot || humid;
        paintScale(temperature, threshold);
        paintScale(humidity, humidityLimit);
        document.querySelector('#temp-value').value = temperature.value + ' °C';
        document.querySelector('#hum-value').value = stale.checked ? tr('Нет данных','No data') : humidity.value + ' %';
        humidity.disabled = stale.checked;
        const degrees = threshold.value + ' °C';
        const percent = humidityLimit.value + ' %';
        document.querySelector('#threshold-text').value = degrees;
        document.querySelector('#humidity-text').value = percent;
        tempTest.textContent = (hot ? tr('Выше ','Above ') : tr('Не выше ','Not above ')) + degrees;
        tempTest.dataset.pass = String(hot);
        humTest.textContent = (humid ? tr('Выше ','Above ') : tr('Не выше ','Not above ')) + percent;
        if (stale.checked) humTest.textContent = tr('Прошло более 65 секунд с последнего показания','More than 65 seconds since the last reading');
        humTest.dataset.pass = String(humid);
        if (result.dataset.active !== String(allow)) {
            result.dataset.active = String(allow);
            updateRotation?.();
            markChange(result.querySelector('[role="status"]'));
        }
        document.querySelector('#matched').textContent = tr('Выполнено ','Conditions met — ') + (Number(hot) + Number(humid)) + tr(' из 2',' of 2');
        document.querySelector('#verdict').textContent = allow ? tr('Условие запуска выполнено','Start condition met') : tr('Условие запуска не выполнено','Start condition not met');
        const explanation = both
            ? tr('Для связки «И» нужны два свежих показания выше порогов.','AND requires two recent readings above their thresholds.')
            : tr('Для связки «ИЛИ» достаточно одного свежего показания выше порога.','OR requires at least one recent reading above its threshold.');
        document.querySelector('#reason').textContent = stale.checked
            ? tr('Старое значение влажности исключено. ','Stale humidity reading excluded. ') + explanation
            : explanation;
    }

    // При смене решения сохраняем угол лопастей. Кадры нужны только на время разгона и остановки.
    if (fan.animate) {
        const spin = fan.animate([{transform: 'rotate(0deg)'}, {transform: 'rotate(360deg)'}],
            {duration: 1200, iterations: Infinity});
        spin.pause();
        spin.playbackRate = 0;
        let frame;
        let visible = true;
        updateRotation = () => {
            cancelAnimationFrame(frame);
            if (reducedMotion.matches || !visible || document.hidden) {
                spin.pause();
                spin.playbackRate = 0;
                return;
            }
            const target = result.dataset.active === 'true' ? 1 : 0;
            const initial = spin.playbackRate;
            if (initial === target) return;
            const start = performance.now();
            spin.play();
            function accelerate(time) {
                const fraction = Math.max(0, Math.min(1, (time - start) / 680));
                spin.updatePlaybackRate(initial + (target - initial) * fraction);
                if (fraction < 1) frame = requestAnimationFrame(accelerate);
                else if (!target) spin.pause();
            }
            frame = requestAnimationFrame(accelerate);
        };
        reducedMotion.addEventListener('change', updateRotation);
        document.addEventListener('visibilitychange', updateRotation);
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
                updateRotation();
            }).observe(result);
        }
    }
    form.addEventListener('input', showDecision);
    form.addEventListener('reset', () => requestAnimationFrame(showDecision));
    showDecision();
}

const descriptions = {
    cover: tr('Через крышку видны растения. Механизм её открытия и расположение вентиляции пока проектируются.','The plants are visible through the cover. The opening mechanism and vent positions are still being designed.'),
    tray: tr('Лоток отделяет грунт и корни от корпуса. При сборке предстоит продумать отвод воды и доступ к датчикам.','The tray separates soil and roots from the enclosure. The design must allow drainage and sensor access.'),
    service: tr('В боковом отсеке запланировано место для ESP32 и подключений. Электроника требует защиты от влаги.','The side bay is intended for an ESP32 and its connections. The electronics need moisture protection.')
};
const parts = document.querySelectorAll('[data-part]');
parts.forEach(button => {
    button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        const key = button.dataset.part;
        parts.forEach(part => part.setAttribute('aria-pressed', String(part.dataset.part === key)));
        const description = document.querySelector('#part-description');
        description.textContent = descriptions[key];
        markChange(description);
    });
});
