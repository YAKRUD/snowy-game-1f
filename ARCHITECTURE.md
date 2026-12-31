# Снежные истории — архитектура реализации

Актуализировано перед кодом. Исходный подробный проектный документ сохранён как ARCHITECTURE.original.md. ТЗ.md и этот файл — основа реализации. Изменения относительно предложения: React + Vite + JavaScript modules; Canvas2D вместо Phaser (четыре простые неподвижные сцены, не нужны физика и загрузчик атласов), небольшой явный React lifecycle вместо XState, native Pointer Events вместо геометрической библиотеки (касание трёх прямоугольных зон, точность не оценивается). Браузерные Canvas/SVG/Pointer Events эффективнее лишних движков здесь. IndexedDB/idb, Zod, Howler, Vitest, Playwright остаются готовыми библиотеками. SVG/Canvas — исходный код авторских иллюстраций. Файлы небольшие, ответственность разделена.

## Файлы и интерфейсы
- src/main.jsx — точка входа и CSS.
- src/App.jsx — переходы menu/instruction/playing/result/video, подтверждение выхода, музыка, асинхронное сохранение.
- src/content.js — неизменные письма, инструкции, похвала и правила выбора ролика.
- src/domain.js — pure mergeResult(progress,id,value), tier(id,value), isUnlocked(progress), videoFor(progress), модели catch/corridor и seeded shuffle.
- src/services/progress.js — loadProgress()/saveResult(id,value), транзакция idb, проверка Zod, fallback RAM, onWarning.
- src/services/audio.js — unlock/toggle/effect, один Howler mute, loop оригинальной музыки.
- src/art/pixels.js — прямоугольные пиксельные спрайты: дерево, Мороз, дома, подарки, мама, телевизор.
- src/art/scenes.js — render(ctx,kind,time,model), композиция 960×540.
- src/components/Scene.jsx — canvas, ResizeObserver через CSS, animation frame, realtime delta, ввод, ссылка на модель; вызывает onFinish один раз.
- src/components/Menu.jsx — семантические интерактивные объекты поверх двора, прогресс без оценки.
- src/components/Overlay.jsx — общий focus-trap диалог с возвратом фокуса и backdrop.
- src/games/Workshop.jsx — drag/drop и клавиатурная упаковка в HTML/SVG.
- src/styles.css, src/game.css — визуальная система и игровые панели.
- tests/domain.test.js — единый набор тестов правил и сохранений.
- tests/browser.mjs — один интеграционный прогон основных сценариев, настоящие 120 секунд первой игры.

## Псевдокод
START:
  load validated progress or empty; on storage error show warning
  show courtyard, all games selectable
  on game object: set game, instruction (simulation disabled)
  on start: audio.unlock; new model; phase=playing
  on each RAF: wall-clock dt, if playing model.update(dt,input)
  if complete: guard duplicate; persist result atomically; phase=result
  praise = content[tier(game, saved.best)]
  if zero catch: friendly retry (old achievements remain)
  on exit request: show confirm over simulation, never pause
  on confirm: discard model, menu; on cancel continue
  if game finishes behind confirmation: result wins, close confirm

CATCH UPDATE(dt):
  elapsed += dt; player.x += direction*speed*dt clamped
  every spawn interval (decreases with floor(elapsed/5)) spawn gift at random x
  gift.y += speed(elapsed)*dt
  crossing catch line with horizontal overlap -> count++, effect, remove
  at 120s finish count; only min(count,8) rendered under tree

WORKSHOP:
  shuffle immutable children and toys at launch
  selected letter fixed until package closes
  pointer drag toy -> if release inside box select toy; same for keyboard buttons
  visit all three fold zones (pointer or keyboard), reveal lid
  close lid -> record matching id, advance letter, clear package
  after eighth -> complete correct count (including zero)

CORRIDOR UPDATE(dt):
  keep key state even while confirm overlays, clear keys on window blur
  phase idle countdown -> warning(2s) -> watching(2.5s) -> idle(random 5–8s)
  no pause if browser loses focus: elapsed dt retained; simulation in small substeps
  warning visual + short effect; entire corridor visible
  watching AND not hidden -> failed++, reset x and schedule, gentle feedback
  not hidden -> x += constant speed*dt; x reaches tree -> complete failed

SAVE:
  validate input and stored schema; open readwrite idb transaction
  read current, merge last; success OR old completed
  best uses max for catch/workshop, min for corridor
  unlock monotonic; put and await tx.done; return new progress
  if persistence unavailable keep RAM and expose warning

VIDEO:
  require isUnlocked; choose sum(tier(best)) to select one of 3 local files
  native video controls; onError show missing-file state with exact path

## Тестирование и сборка
Каждый исходный файл после создания проходит ровно одну синтаксическую проверку: esbuild transform для JS/JSX, JSON.parse для JSON, CSS parser для CSS. Markdown проверяется как UTF-8/структура. После завершения — один terminal suite: Vitest (pure functions и IndexedDB adapter), production build, Playwright (реальные пользовательские сценарии). Повторный прогон не запланирован. Документирование и просмотр экрана не являются повтором функциональных тестов. package-lock создаёт npm. No external analytics/network runtime dependencies. Музыка — оригинальный локальный WAV, без чужих произведений.

## Обновление графики из «новые-ассеты»
Перед реализацией замены: кнопки, CSS, игровые правила и позиции интерактивных зон сохраняются. Источники: winter-menu-1920x1024.png, winter-room-1920x1024.png, ded-moroz-preview.png, mama-preview.png. Вариант mama-preview (1).png остаётся исходным альтернативным материалом, не используется одновременно.

Модули:
- tools/prepare_assets.py: Pillow + scipy.ndimage, обработка RGB-превью персонажей, удаление только связного с краями фона с учётом градиента; tight crop + прозрачный PNG; фоновые изображения копируются без изменения. Игровые текстуры в public/images, исходники остаются в исходной папке.
- src/art/images.js: кэш Image, loadArtwork() Promise, drawBackground(context,key) и drawCharacter(context,key,x,feet,height,hidden,walk). Загрузка один раз; Canvas imageSmoothingEnabled=false. Фон 1920×1024 вписывается в 960×540: размер 960×512, поля сверху/снизу по 14px. drawThumbnail для иконок карточек/результата из тех же картинок.
- src/art/scenes.js: композиция картинок, сохранение старого television из pixels.js; подарки и игрушки остаются программными, их новых ассетов нет. Мама и свет привязаны к единственной двери нового интерьера. Та же позиция x, скорость, скрытие и результаты.
- Scene.jsx: ждать loadArtwork перед началом отсчёта/RAF, при размонтировании отменять запуск, при ошибке загрузки показать сообщение. Иконки также ожидают картинки и перерисовываются после загрузки. Никаких фоновых сетевых запросов к внешним сервисам.

Псевдокод подготовки:
  для каждой строки RGB изображения оценить цвет фона по левому/правому краю
  найти пиксели близкие к цвету фона, label связных областей готовой scipy
  удалить лишь области, соединённые с краями; внутренние детали не затрагивать
  crop по bounding box ненулевой альфы; save PNG RGBA
Псевдокод сцены:
  await loadArtwork -> если mounted: начать часы -> RAF
  menu: картинка двора + новый Мороз (слева от ёлки, на снегу) + старый телевизор в зоне кнопки «Сюрприз»
  catch: картинка двора без меню-персонажа и телевизора + пойманные/падающие подарки + новый управляемый Мороз
  workshop: картинка комнаты под существующей HTML-панелью упаковки
  corridor: картинка комнаты + свет под дверью/щель/поворот ручки + мама при watching + Мороз; hidden уменьшает непрозрачность
  ошибки загрузки: понятный текст вместо бесконечного ожидания

Проверка обновления: синтаксис каждого изменённого файла один раз после записи. Затем один общий terminal suite для правил, обработки изображений и интеграции графики (все сцены, иконки, телевизор, отсутствие непрозрачных краёв, сохранность кнопок, начало раунда после загрузки), production build. Предыдущий длинный браузерный сценарий повторно не запускать. Серверы пользователя не оставлять включёнными после проверки.

## Правка темпа и открытой двери
Перед реализацией: параметры ловли выносятся в src/games/catchConfig.js. Постоянный интервал 1.7s и скорость 70px/s вместо ускорения, длительность 120s сохранена. Хитбокс подарка: половины ширины/высоты 26px вместо 13px; окно пересечения с центром игрока расширено с 38 до 51px (25px игрок + 26px подарок). Проверка swept AABB: |dx|<51 и oldY-26<=426<=newY+26. Подарок удаляется при первом пересечении. Рисунок подарка не увеличивается.
В scenes.js doorLight: при watching поверх закрытого полотна в исходном фоне рисовать открытый проём (x=65,y=195,w=70,h=196), сохранив наружный наличник; мама поверх проёма, ручка только при warning. При idle исходный фон автоматически возвращает дверь.
Псевдокод: spawnTimer-=dt; while timer<=0: spawn; timer+=1.7; gifts.y+=70*dt; swept overlap -> catch. watching -> paint doorway -> light -> mother. Один прогон тестов правил и новых параметров + build + браузерная проверка двери. Затем сервер dist на 8080.

## Жестовая упаковка и границы спавна
Перед изменением: catchConfig.spawnMargin=150 в системе сцены 960×540, центр подарка x=150+random()*660, остальной темп/хитбоксы неизменны.
Новый games/PackingBox.jsx — отдельный интерфейс onPacked(), toyId. Три клапана сгибаются последовательно (левый вправо, правый влево, передний вверх), затем крышка вниз. Pointer Events + CSS 3D transform, без новой библиотеки: браузерный движок достаточен. games/packingGesture.js — чистая проекция жеста на указанное направление с clamp 0..1, порог завершения .65; длина пропорциональна текущему прямоугольнику. Pointer capture; при коротком жесте возврат, при отпускании после порога фиксация. Случайный клик не завершает действие. Enter/Space — только клавиатурная альтернатива. Игрушка остаётся пиксельной; коробка гладкая CSS. После крышки анимация ленты/готовности 700ms и ровно один onPacked, таймер очищается при размонтировании. Workshop хранит результат, письма и drag/drop как раньше, передаёт завершение новому компоненту. CSS отдельным packing.css. Схема: toy chosen -> step0 -> step1 -> step2 -> lid -> sealed animation -> callback -> next letter. Единый прогон правил и браузерного жеста после всех записей, сборка.

## Мобильный этап + GitHub APK (до реализации)
Стек сохранён. Готовые Capacitor 8 core/android/cli/App; Node 22, JDK21, Android SDK36, Gradle Wrapper из шаблона. Новые небольшие модули: components/TouchControls.jsx (удержание pointerId -> Set кодов), components/PhoneShell.jsx (ориентация/fullscreen), hooks/usePlatform.js (document.visibilitychange + Capacitor App appStateChange/backButton с очисткой подписок), mobile.css (ландшафтная viewport-компоновка). Scene принимает общий Set виртуальных клавиш и объединяет его с физическими. Audio получает suspend/resume среды и режим video; нативный mute синхронизируется. Android MainActivity включает immersive system bars, landscape задаётся manifest. Сборка: npm ci -> npm test (один прогон в CI) -> npm run build -> cap sync android -> gradlew assembleDebug -> upload artifact. Исходники android без build/.gradle/local.properties/ключей входят в поставку.
Псевдокод:
 POINTER DOWN: capture(pointerId); add(code); POINTER UP/CANCEL/LOST CAPTURE: remove(code). UNMOUNT/BLUR: clear held input.
 HIDDEN / native !isActive: synchronously clear virtual input, mute audio, pause video; if phase playing -> invalidate unfinished run; screen=menu; show reset notice. Native and DOM events idempotent; finish checks run generation to avoid stale save callbacks. Saving already-completed round may finish in background and only update progress.
 VISIBLE: resume audio only if enabled; no automatic restart of discarded round.
 BACK: close top help/locked/confirm; else playing -> confirm; instruction/result/video -> menu; menu remains.
 PHONE LAYOUT: fixed app shell height=100dvh with safe insets; compact toolbar; game area flex fits remaining height, Canvas object-fit contain; workshop HTML fills play area independently, letter scrolls, right panel toys and full-sized folding workspace. Menu viewport scene with large hotspot labels; redundant desktop cards hidden only on small/coarse screens. Portrait blocks play with rotate hint.
 Проверка: каждый созданный/изменённый текстовый исходник одна синтаксическая/структурная проверка сразу после записи. После сборки один terminal suite: все unit + build + один новый mobile browser сценарий (touch, восемь писем, фон, ориентация, сохранение), без повторов старых browser scripts. APK локально без SDK не собирается; CI сборка должна быть честно отмечена как ещё не выполненная.

Перед финальной правкой по единственному визуальному прогону: полноэкранная кнопка переносится в свободную область шапки рядом с брендом, чтобы не перекрывать справку; значок не должен зависеть от наличия Unicode-глифа. В браузерном сценарии завершающий TouchEnd отправляется только при активном касании. Это исправление инфраструктуры теста; повторного функционального запуска нет. После этих правок повторяется только production build для согласованной поставки dist. При отказе IndexedDB сервис остаётся в RAM до перезагрузки (degraded=true), не подменяет RAM старым содержимым базы; этот сценарий добавлен в unit-набор.

## Коррекция медиа, координат и SDK (до кода, 31.12.2026)
Используем готовые ffmpeg/ffprobe (установлены), Howler volume/fade, ResizeObserver и CSS absolute positioning. Никакой генерации музыки: только конверсия предоставленного файла, награда remux с faststart без реконструкции содержимого.
Новые небольшие модули: art/viewport.js fitScene(w,h) -> {left,top,width,height}; components/MenuScene.jsx измеряет parent ResizeObserver и размещает Canvas+children в общем .menu-artboard; menu-scene.css уточняет anchor-позиции. components/RewardVideo.jsx отвечает за player events и cleanup ducking; services/mediaConfig.js задаёт music source, nominal/duck volumes и единственный reward path; App по-прежнему проверяет разблокировку domain и передаёт выбранный tier-path в resolveRewardVideo. domain.videoFor и его статистические правила не меняются.
Псевдокод:
 MENU resize -> contain=min(w/960,h/540); artboard={x:(w-960s)/2,y:(h-540s)/2,w:960s,h:540s}; children hotspots координаты относительно artboard; canvas заполняет artboard.
 VIDEO playing -> audio.setVideoMode(true) (duck); pause/waiting/ended/error/unmount -> false; video muted управляется sound, native volumechange передаёт явное значение audio.setEnabled, не инверсию toggle. Music sync -> enabled&&foreground => play and volume nominal/duck; иначе pause; WebAudio mute обязателен. Reward path единый для предоставленного ролика, legacy выбор tier остаётся логическим контрактом.
 MEDIA: ffmpeg -map audio -vn libmp3lame q2 -> background.mp3; ffmpeg copy streams +faststart -> reward.mp4; ffprobe после каждого созданного файла один раз, контроль исходников без изменения.
 CI setup-android with packages: platform-tools; SDK36 устанавливается отдельным шагом. Сохранить Gradle Wrapper; versionCode=2/versionName=1.1.
 Проверки: по одной syntax/structure после записи файла. Один общий terminal suite после всех правок: Vitest (включая containment/duck/source), Vite build, целевой browser (меню при разных aspect ratios, реальные MP3/MP4 loading+playing, pause/ended/error/cleanup/mute/background), исправленный mobile сценарий один раз. Проверки прошлого этапа не повторяются отдельно. Нативный Gradle без JDK/SDK не заявляется выполненным.
