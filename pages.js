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

    function showDecision() {
        const both = form.elements.logic.value === 'and';
        const hot = temperature.valueAsNumber > threshold.valueAsNumber;
        const humid = !stale.checked && humidity.valueAsNumber > humidityLimit.valueAsNumber;
        const allow = both ? hot && humid : hot || humid;
        document.querySelector('#temp-value').value = temperature.value + ' °C';
        document.querySelector('#hum-value').value = stale.checked ? 'Нет данных' : humidity.value + ' %';
        humidity.disabled = stale.checked;
        const degrees = threshold.value + ' °C';
        const percent = humidityLimit.value + ' %';
        document.querySelector('#threshold-text').value = degrees;
        document.querySelector('#humidity-text').value = percent;
        tempTest.textContent = (hot ? 'Выше ' : 'Не выше ') + degrees;
        tempTest.dataset.pass = String(hot);
        humTest.textContent = (humid ? 'Выше ' : 'Не выше ') + percent;
        if (stale.checked) humTest.textContent = 'Прошло более 65 секунд с последнего показания';
        humTest.dataset.pass = String(humid);
        document.querySelector('#result').dataset.active = String(allow);
        document.querySelector('#matched').textContent = 'Выполнено ' + (Number(hot) + Number(humid)) + ' из 2';
        document.querySelector('#verdict').textContent = allow ? 'Условие запуска выполнено' : 'Условие запуска не выполнено';
        const explanation = both
            ? 'Для связки «И» нужны два свежих показания выше порогов.'
            : 'Для связки «ИЛИ» достаточно одного свежего показания выше порога.';
        document.querySelector('#reason').textContent = stale.checked
            ? 'Старое значение влажности исключено. ' + explanation
            : explanation;
    }

    form.addEventListener('input', showDecision);
    form.addEventListener('reset', () => requestAnimationFrame(showDecision));
    showDecision();
}

const descriptions = {
    cover: 'Через крышку видны растения. Механизм её открытия и расположение вентиляции пока проектируются.',
    tray: 'Лоток отделяет грунт и корни от корпуса. При сборке предстоит продумать отвод воды и доступ к датчикам.',
    service: 'В боковом отсеке запланировано место для ESP32 и подключений. Электроника требует защиты от влаги.'
};
const parts = document.querySelectorAll('[data-part]');
parts.forEach(button => {
    button.addEventListener('click', () => {
        const key = button.dataset.part;
        parts.forEach(part => part.setAttribute('aria-pressed', String(part.dataset.part === key)));
        document.querySelector('#part-description').textContent = descriptions[key];
    });
});
