# weatherDM — сайт DM-проекта RAGE MP (GTA V)

Лендинг проекта **weatherDM**: собственный логотип (солнце + облако), цветной фон со сменой палитры
каждые 5 секунд и компоненты React Bits — `StrokeText`, `FaultyTerminal`, `FolderFloat`, `LineWaves`,
`Dither`, `ModelViewer`, `ReflectiveCard`, `TearTicket`.

Финальный блок-билет использует фото `public/ticket-photo.png`: талон можно оторвать мышью,
после чего страница прокручивается к разделу подключения.

Фото кейсов лежат в `public/weapon-case.png` (оружейный) и `public/auto-case.png` (автомобильный).
Они показаны в карточках `ReflectiveCard` рядом с 3D-логотипом.

Фон сайта — анимированный `Dither` с цветными палитрами, которые меняются каждые 5 секунд.

У сервера есть собственный **3D-логотип** (`public/assets/3d/weatherdm-logo.gltf`) — солнце с лучами, облако и капля. Он показывается на сайте через компонент `ModelViewer`: модель можно вращать мышью. Файл генерируется скриптом `scripts/gen-logo.py` (`python scripts/gen-logo.py`).

При открытии сайта показывается полноэкранное превью с логотипом и кнопкой «Перейти на weatherDM».

Фото в правой панели первого экрана лежит в `public/hero-promo.jpg`. Текст под ним переписан под DM-сервер.
Кнопка плавно убирает оверлей и оставляет сайт открытым на самом верху.

## Запуск

```bash
npm install
npm run dev
```

Сборка: `npm run build` (результат в `dist/`), предпросмотр: `npm run preview`.

## Фон

1. Фон — не фотография, а анимированные `LineWaves`: они работают и на заднем плане сайта, и внутри правой панели.
2. Цвет линий и оттенки меняются каждые **5 секунд** (интервал в `useColorCycle` в `src/App.tsx`, палитра `WAVE_COLORS`).
3. Файл `public/background.jpg` больше не используется — можно удалить. Запасной `background.svg` тоже не задействован.

Цвет	fона меняется каждые **3 секунды** (`useColorCycle` в `src/App.tsx`) и плавно перетекает
благодаря `transition: opacity 1.2s ease-in-out` на слоях `.site-bg__tint` в `src/index.css`.
Одновременно меняется и виджет погоды — цвет и погода синхронизированы.
Если включён `prefers-reduced-motion`, смена цвета отключается.

Если хочешь другой формат картинки — поменяй путь в `index.html`:

```html
--bg-photo: url('./background.webp');
```

## Что где редактировать

| Что | Где |
|---|---|
| Адрес сервера | `SERVER_ADDRESS` в `src/App.tsx` — `31.77.14.48` |
| Discord | `DISCORD_URL` в `src/App.tsx` — `https://discord.gg/ZPbjMABT` |
| Магазин / оплата | `SHOP_URL` в `src/App.tsx` — `https://funpay.com/users/18099458/` |
| Тексты и разделы | `src/App.tsx` |
| Логотип | `src/components/WeatherLogo.tsx`, `public/favicon.svg` |
| Цвета и анимации фона | `src/index.css`, массив `WEATHER` в `src/App.tsx` |
| Компоненты React Bits | `src/components/FaultyTerminal.tsx`, `StrokeText.tsx`, `FolderFloat.tsx` |

## Использованные компоненты React Bits

- **StrokeText** — анимированное название weatherDM в первом экране (обводка рисуется, затем заливается).
- **FaultyTerminal** — декоративный поток данных в карточке погоды и в блоке «Погода».
- **FolderFloat** — интерактивная папка с быстрыми ссылками в разделе «Сообщество».

Зависимости уже установлены в `package.json`: `gsap` (для StrokeText) и `matter-js` (для FolderFloat).
