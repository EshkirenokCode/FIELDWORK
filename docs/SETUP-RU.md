# Подключение к Shopify

Магазин уже создан: https://fieldwork-f030ilkk.myshopify.com/ . Это бесплатное тестовое окружение Shopify Dev, защищённое гостевым паролем. Действующая тема — FIELDWORK — Portfolio. Каталог, метаполя, персонализация, корзина и сохранение секции в Theme Editor проверены в Shopify. Checkout открывается и показывает варианты и инициалы; оплата отключена, заказы не создавались.

Гостевой пароль находится в Online Store → Preferences → Password protection. Не используйте и не публикуйте пароль администратора. Точный статус проверок — QA.md.

## Если нужно создать ещё одно окружение

1. Создать Shopify Partner account на https://www.shopify.com/partners и самостоятельно завершить регистрацию.
2. Открыть https://dev.shopify.com → Stores → Create store → **Dev**. Имя, например `fieldwork-portfolio` (если свободно). Для этого проекта не выбирать client transfer: это собственная разработка темы, не передача реальному клиенту.
3. Выбрать обычную конфигурацию без feature preview и без автоматически сгенерированного каталога: каталог FIELDWORK уже подготовлен. Dev store не требует реальных платежей и остаётся защищён паролем. Адрес выбирается при создании; не рассчитывать на возможность сменить myshopify.com URL.
4. Передать ссылку магазина. Пароль администратора передавать не нужно. Для показа посетителям позже настроить отдельный storefront password.

Следующие инструкции предназначены для повторной установки. Данные аккаунта, юридические соглашения и возможную проверку личности заполняет владелец.

## Загрузка темы

Online Store → Themes → Import theme / Upload ZIP → `FIELDWORK-theme.zip`. Открыть Preview. Не включать реальные платежи. Альтернативно из исходников:

```sh
npm install
npx shopify theme push --path theme --unpublished --store YOUR-STORE.myshopify.com
```

CLI запрашивает штатную авторизацию Shopify. Не вставлять токены в исходный код. В текущем Dev store ZIP загружен и опубликован; команда выше приведена для повторной установки.

## Каталог

Products → Import → `data/products.csv`. Проверить предварительный просмотр: 8 товаров / 20 вариантов, Color и Size, USD. В CSV нет фиктивных публичных URL изображений. Цены примерные; товарный вес 700 г — тестовое значение, не измерение физического изделия.

Settings → Store details: установить валюту USD; язык витрины — English.

Затем для каждого товара загрузить два JPEG из `theme/assets/`: HANDLE-olive.jpg и HANDLE-graphite.jpg. Вариантам Olive назначить Olive-фото, Graphite — Graphite-фото; размерам одного цвета назначить то же изображение. Использовать нейтральные alt-тексты, например `Transit Pack in Olive — generated product study`. Изображения вымышленные, не снимки физического товара. SVG-исследования из assets загружать в продукт не нужно.

В Products → Inventory выбрать активную локацию и выставить остатки по `data/inventory-plan.csv` (это таблица задания, НЕ готовый нативный импорт остатков). Для 20 вариантов быстрее применить значения в bulk editor. Для распроданных вариантов — 0, для остальных — 12; Continue selling when out of stock выключить. CSV товаров сознательно не подменяет многолокационные остатки. Обязательно проверить доступность товаров в Online Store sales channel.

## Метаполя без приложения

Settings → Custom data → Products → Add definition. Названия/типы из `data/metafield-definitions.json`:

| Поле | Тип Shopify |
| --- | --- |
| custom.short_description | Single line text |
| custom.dimensions | Multi-line text |
| custom.materials | Multi-line text |
| custom.care | Multi-line text |
| custom.fit_items | JSON |
| custom.personalization_enabled | True or false |

Открыть каждый товар и заполнить поля из `data/metafields/HANDLE.json`. В поле What fits inside вставляется **только массив fit_items**, а не весь объект. JSON выбран для небольшой структурированной таблицы без отдельного приложения; менять текст и числа можно в Admin, код темы менять не нужно. У Transit Pack включить personalization_enabled, у остальных выключить. Данные физических размеров — демонстрационные, не проверка реально произведённой сумки.

Пример содержимого fit_items:

```json
[{"item":"Laptop","dimensions":"36 × 25 × 2 cm","note":"Maximum device dimensions, including its case."}]
```

Вставка метаполей выполняется отдельно от CSV: импорт JSON-полей через штатный product CSV не предполагается. Все 8 наборов значений включены в архив.

## Секции, страницы и фильтры

Theme Editor → Homepage: выбрать Transit Pack в Product spotlight, установить его изображение; Collection edit — Daypack, Crossbody, Weekender, Laptop Sleeve. Compare two bags — Transit Pack и Daypack; проверить мощности 22 L / 16 L и размер ноутбука. Материальный крупный план по умолчанию использует тот же мастер-кадр Transit, без новой конструкции товара.

Product template → Selected accessories: Tech Organizer и Utility Pouch. Cart page и Bag drawer имеют отдельные редактируемые списки рекомендаций; установить те же два аксессуара в обоих. Пустой список не заменяется скрытой автоматической допродажей.

Online Store → Pages: создать `our-story`, `shipping-returns`, `care`, `contact`, содержимое из data/pages.json, шаблон Default page. Условия demo не удалять. Раздел навигации использует эти фиксированные handles; при переименовании сохранять URL или обновить ссылки в секциях.

Фильтры используют нативный `collection.filters`, не клиентскую фильтрацию загруженных карточек. Для выбора набора фильтров понадобится штатная настройка **Shopify Search & Discovery**: Product type, Color (product option), Price, Availability. Это единственное обоснованное официальное приложение, если оно ещё не установлено; никакие платные фильтры не требуются. Его установка может потребовать действия/проверку владельца. Без настроенных фильтров тема не сможет показать отсутствующие в Shopify фильтры.

## Перед показом клиентам

Пройти docs/QA.md в реальном storefront, проверить Theme Editor, стандартный checkout только с тестовым gateway, получить ссылку и отдельный пароль для просмотра, снять пять скриншотов и видео. Не объявлять эти пункты выполненными заранее.

Актуальные источники (проверены 5 декабря 2026):
- https://shopify.dev/docs/storefronts/themes/tools/development-stores
- https://shopify.dev/docs/apps/build/stores/development-stores
- https://help.shopify.com/en/manual/products/import-export/using-csv
- https://help.shopify.com/en/manual/online-store/themes/customizing-themes/common-customizations/storefront-filters
