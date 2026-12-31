# Индекс проекта «Снежные истории»

Статический срез: 30.12.2026. Корень: `/home/user/сайт-игра`.
Индекс составлен по существующим исходникам, документации и журналам; код, сборка и тесты не изменялись и не запускались. Анализ рисков — в [ANALYSIS.md](ANALYSIS.md).

## 1. Быстрая навигация

| Задача | Где искать |
|---|---|
| Запуск и публикация | `README.md`, `package.json`, `index.html` |
| Актуальные требования | `ТЗ.md`, включая последние уточнения в конце |
| Архитектура и псевдокод | `ARCHITECTURE.md` |
| Первоначальный замысел | `промпт.md`, `стиль-сайта.md`, `список-ассетов.md` |
| Архив первоначальной архитектуры, не текущий стек | `ARCHITECTURE.original.md` |
| Переходы между экранами | `src/App.jsx` |
| Письма, названия, инструкции, похвала | `src/content.js` |
| Правила результатов, ловли, коридора | `src/domain.js` |
| Темп, хитбоксы, края спавна | `src/games/catchConfig.js` |
| Жесты и коробка | `src/games/packingGesture.js`, `PackingBox.jsx`, `packing.css` |
| Сохранения | `src/services/progress.js` |
| Музыка и эффекты | `src/services/audio.js`, `public/audio/` |
| Фоны, персонажи, координаты | `src/art/images.js`, `src/art/scenes.js` |
| Игрушки и ретро-телевизор | `src/art/pixels.js` |
| Исторические результаты проверок | `TESTING.md`, `test-results/` |
| Готовая публикация | `dist/` |

При конфликте старых и новых требований учитывать последовательные дополнения в `ТЗ.md`: ускорение ловли отменено, добавлены края спавна 150px и направленные взмахи упаковки.

## 2. Стек и окружение

Статическое React-приложение без backend, аккаунтов, маршрутизатора и аналитики. JavaScript ESM/JSX, Vite, Canvas2D, HTML/CSS и Pointer Events. Python применяется только для подготовки изображений.

Фактические версии прямых зависимостей по lock-файлу и установленным package.json:

| Runtime | Версия | Роль |
|---|---|---|
| react / react-dom | 19.3.1 / 19.3.1 | Интерфейс |
| howler | 2.2.4 | Музыка, эффекты |
| idb | 8.0.4 | IndexedDB |
| zod | 4.6.7 | Валидация сохранений |
| lucide-react | 0.468.0 | UI-иконки |

| Инструменты | Версия |
|---|---|
| vite | 6.4.6 |
| vitest | 5.1.2 |
| @playwright/test | 1.66.1 |
| esbuild | 0.25.12 |
| fake-indexeddb | 6.2.9 |
| postcss | 8.5.35 |

Для текущего Vitest требуется Node `^22.12.0 || ^24.0.0 || >=26.0.0`, а не произвольный Node 22+. Python-утилите нужны Pillow, NumPy, SciPy; отдельного файла зависимостей Python нет.

Существующие команды: `npm ci`, `npm run dev`, `npm run build`, `npm run preview`, `npm test`. Здесь они не выполнялись. `npm test` запускает только Vitest, не браузерные `.mjs`-сценарии. Vite-конфигурации нет; ресурсы адресуются от корня домена.

## 3. Карта исходников — все 20 файлов src

### Координатор и данные

- `src/main.jsx` — `createRoot(#root).render(<App/>)`, подключение `styles.css` и `game.css`.
- `src/App.jsx` — основной координатор. Состояния `screen`: menu/game/video; `phase`: instruction/playing/saving/result. Внутренние операции: `choose(id)`, `start()`, `finish(value)`, `menu()`, `exit()`, `bonus()`, переключение звука. Загружает прогресс, сохраняет завершённый запуск, показывает диалоги и `<video>`.
- `src/content.js` — экспортирует `games`, `children`, `praise`. Восемь постоянных пар ребёнок/подарок; тексты не встроены в изображения.
- `src/domain.js` — React/DOM-независимые правила:
  - `ids`, `emptyProgress()`;
  - `isUnlocked(progress)`, `tier(id,value)`, `mergeResult(progress,id,value)`, `videoFor(progress)`;
  - `shuffle(list, random=Math.random)`;
  - `createCatch()`, `updateCatch(model,dt,keys,random)`;
  - `createCorridor()`, `updateCorridor(model,dt,keys,random)`.
  Модели игр изменяются на месте; mergeResult возвращает новый объект прогресса.

### Компоненты

- `src/components/Menu.jsx` — `Menu({progress,onChoose,onBonus,ready})`: двор, три hotspot-кнопки, карточки, галочки и телевизор. Игры заблокированы до загрузки сохранения.
- `src/components/Overlay.jsx` — `Overlay({title,children,onClose,wide})`: role=dialog, aria-modal, начальный фокус, циклический Tab, Escape при наличии onClose, попытка вернуть фокус.
- `src/components/PixelIcon.jsx` — `PixelIcon({type,size})`: декоративный Canvas 100×100, игрушки/телевизор или миниатюры новых PNG.
- `src/components/Scene.jsx` — `Scene({kind,active,run,onFinish,unlocked})`: Canvas 960×540, ожидание изображений, RAF, Set клавиш, очистка ввода при blur, шаги симуляции до 0.05s, HUD примерно раз в 100ms, однократный onFinish.

### Мастерская и конфигурация

- `src/games/Workshop.jsx` — `Workshop({onFinish})`: отдельные перемешивания писем/полки, выбор и pointer drag/drop игрушки, подсчёт совпадений, восемь посылок. Внутренние операции `put`, `close`, `start`, `move`, `end`.
- `src/games/PackingBox.jsx` — `PackingBox({toyId,onPacked})`: четыре последовательных шага, pointer capture, клавиатурная альтернатива, блокировка на 320ms между сгибами, вызов onPacked через 700ms после крышки; очистка таймера при unmount. Внутренние обработчики `complete/down/move/up/cancel`.
- `src/games/packingGesture.js` — `foldDirections`, `gestureProgress(dx,dy,step,distance)`: проекция по направлению и clamp 0..1. Порог принятия .65 находится в PackingBox.
- `src/games/catchConfig.js` — замороженный объект: интервал 1.7s, края 150px, падение 70px/s, половины хитбокса подарка 26px, игрока 25px, линия ловли y=426.
- `src/games/packing.css` — геометрия клапанов, CSS 3D-повороты, ленты, бант, sealed-анимация, responsive/reduced-motion.

### Сервисы

- `src/services/progress.js` — публичные `onStorageWarning(fn)`, `loadProgress()`, `saveResult(id,value)`; внутренние `db()`, `validated(value)`. База `snowy-stories`, версия 1, store `progress`, ключ `player`; Zod-схема; readwrite-транзакция; fallback в модульную память.
- `src/services/audio.js` — объект `audio`: `unlock()`, `toggle()`, `effect(name)`, `dispose()`; внутренний `init()`. По умолчанию muted, настройка только в памяти, Howler.mute управляет Howler-источниками.

### Графика и общие стили

- `src/art/images.js` — общий Image-кэш и Promise; `loadArtwork()`, `drawBackground(ctx,key)`, `drawCharacter(ctx,key,x,feet,height,hidden,walk)`, `drawThumbnail(ctx,type)`. Фон contain без обрезки; скрытый персонаж имеет alpha=.28.
- `src/art/scenes.js` — публичные `courtyard(ctx,t,unlocked)`, `render(ctx,kind,t,model)`; внутренние `doorLight`, `corridor`. Здесь координаты персонажей, двери, телевизора и восьми пойманных подарков.
- `src/art/pixels.js` — `rect`, `poly`, `gift`, `tree`, `house`, `moroz`, `mother`, `television`, `toy`; внутренний `windowPane`. После замены графики текущие сцены используют прежде всего примитивы, подарки, игрушки и телевизор; старые дерево/дома/персонажи сохранены в коде.
- `src/styles.css` — шрифты, палитра, шапка, меню, hotspots, карточки, footer, адаптация и reduced-motion.
- `src/game.css` — игровые страницы, HUD, диалоги, видеоплеер, письма/полка/drag/drop; остались старые `.fold-buttons`-стили.

## 4. Потоки данных

```text
index.html → main.jsx → App
                       ├─ Menu → Scene(menu), PixelIcon
                       ├─ Scene(catch/corridor) → domain → onFinish(value)
                       ├─ Workshop → PackingBox → onPacked → onFinish(value)
                       ├─ progress service → Zod + idb → IndexedDB / RAM
                       ├─ audio service → Howler → локальные WAV
                       └─ HTML video → /video/{winter|magic|wonder}.mp4

Scene → loadArtwork → RAF → update*(dt, keys) → render → Canvas
PackingBox → pointer delta → gestureProgress → step → sealed → callback
```

### Контракт прогресса

```text
{ version: 1,
  games: {
    catch?:    {last: integer>=0, best: integer>=0, completed: boolean},
    workshop?: {last: integer 0..8, best: integer 0..8, completed: boolean},
    corridor?: {last: integer>=0, best: integer>=0, completed: boolean}
  },
  unlocked: boolean }
```

Ловля: успех при value>0, best=max. Мастерская: завершение восьми писем всегда успех, best=max. Коридор: value — провалы до победы, best=min. Отметки прохождения и unlocked монотонны при обычном merge.

Похвала: catch 0..3/4..7/8+, workshop 0..3/4..6/7..8, corridor 4+/1..3/0 → уровни 0/1/2. Сумма уровней best: 0..2 → winter, 3..4 → magic, 5..6 → wonder. Доступ к плееру отдельно проверяет isUnlocked.

## 5. Ресурсы и производные файлы

- `public/images/`: `courtyard.png`, `room.png`, `ded-moroz.png`, `mama.png`.
- `public/audio/`: `winter-loop.wav`, `catch.wav`, `warning.wav`, `complete.wav`.
- `public/fonts/`: `nunito.ttf`, `pixel.ttf`, `nunito-license.txt`, `press-license.txt`.
- `public/favicon.svg`.
- `public/video/` отсутствует; три MP4 пока не предоставлены.
- `tools/prepare_assets.py`: `remove_connected_background(image)`, `prepare(source,destination)`; удаление связного с краями фона через SciPy, PNG через Pillow. В коде указан внешний исходный каталог `/home/user/новые-ассеты`; в этом анализе он не открывался.
- `dist/`: index.html, `assets/index-DkyW6DuN.js` (384128 B), `assets/index-DhsOKjbo.css` (29980 B), копии public. Редактировать следует исходники, не bundle.
- `node_modules/` — установленные пакеты; `__pycache__/` в tests/tools — производный Python-кэш, не исходники.
- Отдельных `.git`, `.gitignore`, CI, tsconfig, eslint/vite/vitest/playwright-конфигов в корне не найдено.

## 6. Индекс проверок и свидетельств

| Файл | Содержание / ограничение |
|---|---|
| `tests/domain.test.js` | 7 тестов: контент/пороги, рекорды, видео, shuffle, ловля, коридор, конкурентное сохранение в fake-indexeddb |
| `tests/catch-tuning.test.js` | 2 теста постоянного темпа и расширенных коллизий |
| `tests/packing.test.js` | 2 теста краёв спавна и проекции жестов |
| `tests/browser.mjs` | Исторический общий Chromium-сценарий, требует сервер 5173; упаковка устарела |
| `tests/artwork.mjs` | Сервер dist:8091, проверка графики; неверный ожидаемый цвет ТВ, старая упаковка |
| `tests/artwork_assets.py` | Проверка прозрачности PNG с внешними исходниками по абсолютному пути |
| `tests/door-tuning.mjs` | Проверка двери на уже запущенном сервере 8080 |
| `tests/packing-browser.mjs` | Сам поднимает dist:8092; жесты, промежуточный угол, sealed, два письма, Enter |

Свидетельства:

- `test-results/terminal-suite.txt`, `browser-report.json` — первый общий прогон, браузерный итог failed; PNG `01-menu`…`05-catch`, `failure.png`.
- `test-results/audit.txt` — историческое «found 0 vulnerabilities», не новый аудит.
- `test-results/artwork/terminal.txt`, `menu.png` — проверка ассетов/сборка и остановка на цвете ТВ.
- `test-results/tuning/terminal.txt`, `door.json`, `open-door.png` — 9/9 unit, сборки, дверь passed.
- `test-results/packing/terminal.txt`, `report.json`, `swipe.png`, `sealed.png` — 11/11 unit, сборка, целевой browser passed.

## 7. Как поддерживать индекс

При следующем изменении сначала обновить образ и псевдокод в `ARCHITECTURE.md` и требования в `ТЗ.md`, затем править небольшие профильные модули. После изменения интерфейсов актуализировать этот индекс. Исторические журналы не перезаписывать и не трактовать как проверку будущих изменений.

## Обновление 31.12.2026
Актуальные дополнения: `MenuScene.jsx` + `menu-scene.css` + `art/viewport.js` (общая вписанная область кнопок/Canvas), `RewardVideo.jsx` (player lifecycle), `services/mediaConfig.js` (MP3/reward MP4 и duck volumes). Медиа: `public/audio/background.mp3`, `public/video/reward.mp4`. App использует mapping единственного ролика поверх сохранённой domain tier-логики. `.github/workflows/android-debug.yml`: packages platform-tools; Android 1.1/code2. Прежние ANALYSIS/MOBILE_REPORT относятся к историческому срезу. Свежий отчёт — MEDIA_UPDATE_REPORT.md.
