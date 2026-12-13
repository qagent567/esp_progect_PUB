# Путеводитель по AgriSwarm

[Сайт AgriSwarm](https://qagent567.github.io/esp_progect_PUB/) · [Экскурсия](https://qagent567.github.io/esp_progect_PUB/tour.html) · [Статус проекта](docs/project-status.md)

Документация разделена по задачам, а не по внутренним классам закрытой прошивки. Начните с простого сценария и переходите к тонким настройкам только после проверки базового поведения на безопасном стенде.

## Первый маршрут

Для знакомства без оборудования начните с [иллюстрированных инструкций Android](инструкции/README.md). Демо показывает работу интерфейса и не подтверждает действие на плате.

1. [Что такое AgriSwarm](docs/project-overview.md) — идея, компоненты и границы прототипа.
2. [Быстрый старт](docs/getting-started.md) — подготовка совместимого комплекта и первая проверка.
3. [Безопасное подключение](docs/hardware-safety.md) — питание и низковольтные выходы.
4. [Правила и действия](docs/automation.md) — переход от показания к реакции.

## Возможности и интерфейсы

- [Каталог функций](docs/features.md): датчики, выходы, локальная и распределённая автоматика.
- [ПК, Android и консоль](docs/interfaces.md): как выбрать способ настройки и где хранится карта.
- [Тонкая настройка](docs/advanced-settings.md): интервалы, пороги, питание датчиков и безопасное поведение.
- [LCD и пользовательские страницы](docs/display.md): показания на установке, настройка с телефона и контроль сохранения.
- [Журналы и диагностика](docs/diagnostics.md): как расследовать неисправность.
- [Вопросы и ответы](FAQ.md) и [поддержка](SUPPORT.md).

Гид от 13 декабря 2026 года описывает Classic v4.1.0-rc.1. Эксперименты после этого кандидата отмечены отдельно. Для сетевого доступа отдельно проверьте наличие HTTP API и прочитайте [ограничения безопасности](SECURITY.md).

## Готовность и развитие

[Статус компонентов и выпусков](docs/project-status.md) отделяет наличие функции в коде от проверки на плате и доступности в опубликованном комплекте. [Примеры применения](docs/use-cases.md), [демонстрация](docs/demonstration.md) и [план развития](docs/project-roadmap.md) показывают, что можно объяснить сейчас и что ещё требуется испытать. [Методика проверок](AUDIT_AND_TESTING.md) описывает необходимые свидетельства.

[Что нового](CHANGELOG.md) · [Classic и AEON](docs/editions.md) · [Прошивка и совместимость](docs/firmware.md)

## Справочник по задачам

| Тема | Подробные страницы |
|---|---|
| Принцип работы | [Схема системы](01_Architecture_and_Design.md) · [Цикл узла](02_Working_Principles.md) · [Термины](docs/glossary.md) |
| Стенд | [Подготовка платы](05_Agro_Board_Instructions.md) · [Оборудование](03_Hardware_Interaction_and_Node_Lifecycle.md) · [GPIO](docs/hardware-pinout.md) · [Подключение](docs/hardware-wiring.md) |
| Управление | [Консоль](06_CLI_Reference.md) · [Команды по задачам](docs/cli-dictionary.md) · [Примеры](docs/command-examples.md) · [ПК](12_AgriSwarm_Engine_GUI_Guide.md) |
| Сеть | [Несколько плат](04_Mesh_Network_and_Data_Routing.md) · [Подключение клиентов](07_Gateway_Integration.md) · [Обмен данными](docs/network-packets.md) · [Что изменилось в браузере](10_Web_Interface_Guide.md) |
| Восстановление | [Копии настроек](docs/littlefs-structure.md) · [Симптомы](08_Troubleshooting.md) · [Индикатор](docs/led-diagnostics.md) |
| Дополнительно | [Ограничения](09_Security_and_Constraints.md) · [Параметры](docs/reference.md) · [Астрономические сценарии](11_Astro_Engine_Guide.md) · [Презентация](docs/presentation-kit.md) |
