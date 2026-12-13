# AgriSwarm · Автоматика для теплиц на ESP32

**Задайте условия на телефоне или ПК. Измерения и локальные решения остаются на плате.** AgriSwarm — инженерный прототип VIS-COMPANY для мини-парников, участков и учебных стендов.

**[Открыть сайт AgriSwarm →](https://qagent567.github.io/esp_progect_PUB/)** · [Экскурсия за минуту](https://qagent567.github.io/esp_progect_PUB/tour.html#player) · [Мастерская правил](https://qagent567.github.io/esp_progect_PUB/studio.html) · [Испытания](https://qagent567.github.io/esp_progect_PUB/labs.html)

**Classic v4.1.0-rc.1 Foundation** проходит испытания. Установочный комплект этой версии ещё не выпущен. [Проверить доступность прошивок](https://qagent567.github.io/esp_progect_PUB/downloads.html#archive) · [Все инструкции](00_Master_Index.md)

[![Два мини-парника, визуализация концепта. Перейти на сайт AgriSwarm](assets/modules-concept.png)](https://qagent567.github.io/esp_progect_PUB/)

*Концепт будущего стенда. На изображении показан замысел корпуса. Результаты работы оборудования приведены [в журнале испытаний](docs/project-status.md).*

## С чего начать

| Хочу | Первый шаг |
|---|---|
| Разобраться за минуту | [Пройти экскурсию от датчика до действия](https://qagent567.github.io/esp_progect_PUB/tour.html#player) |
| Попробовать без платы | [Сравнить две теплицы](https://qagent567.github.io/esp_progect_PUB/studio.html#compare) · [Шесть заданий](https://qagent567.github.io/esp_progect_PUB/greenhouse.html#challenges) · [Демо Android](инструкции/README.md) |
| Подобрать комплект | [Выбрать объект на карте участка](https://qagent567.github.io/esp_progect_PUB/estate.html) → [Подготовить список оборудования](https://qagent567.github.io/esp_progect_PUB/builder.html) |
| Подключить ESP32 | [Выбор комплекта](docs/firmware.md) → [питание и выходы](docs/hardware-safety.md) → [первое правило](docs/getting-started.md) |
| Проверить возможности | [Каталог устройств и функций](docs/features.md) · [ПК и Android](docs/interfaces.md) · [LCD](docs/display.md) |
| Найти причину сбоя | [Диагностика](docs/diagnostics.md) · [Вопросы и ответы](FAQ.md) · [Поддержка](SUPPORT.md) |

## Когда одного датчика мало

В парнике 31 °C, но влажность воздуха всего 56 %. Для учебного правила «выше 28 °C **и** выше 70 %» этого мало. Переключите связку на **ИЛИ**, и одного превышения уже достаточно. Пороги в примере выбраны для демонстрации.

![Три сочетания температуры и влажности. Сравнение результатов И и ИЛИ](assets/logic.svg)

В Classic v4.1.0-rc.1 одно правило учитывает до четырёх условий. Плата проверяет свежесть данных. Если показания устарели, важно отдельно определить поведение уже включённого выхода. [Как работают условия и два порога](docs/automation.md) · [Примеры применения](docs/use-cases.md)

## Две редакции AgriSwarm

**ESP32 Classic** продолжает основную прошивку. Датчики, локальные правила, задачи, алгоритмы и диагностика работают на ESP32. Для локального сценария после настройки достаточно питания, исправной платы и подключённого оборудования.

**ESP32 AEON** — проект расширенной среды управления поверх FreeRTOS. В планах внешняя память, службы с контролем состояния и распределение ресурсов. Сейчас проверена сборка отдельного профиля. Аппаратная платформа и набор служб ещё определяются.

[Сравнить Classic и AEON](docs/editions.md) · [Что изменилось в декабре](CHANGELOG.md) · [План развития](docs/project-roadmap.md)

<a id="status"></a>

## Готовность на 13 декабря 2026 года

В GitHub Releases опубликованы три выпуска документации. На сайте отдельно отмечены архивные файлы. [Новые опыты с SD](https://qagent567.github.io/esp_progect_PUB/labs.html#core-sd) проводились после подготовки RC1. Готовые образы ESP32 будут распространяться по [лицензии проекта](LICENSE). Исходники прошивки и приложений закрыты.

[Проверить выпуски](https://github.com/qagent567/esp_progect_PUB/releases) · [Результаты испытаний](docs/project-status.md) · [Как помочь](CONTRIBUTING.md) · [Безопасность](SECURITY.md)
