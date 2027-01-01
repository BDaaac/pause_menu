<a href="https://github.com/BDaaac/pause_menu/releases/latest"><img src="docs/readme/hero-ru.webp" alt="PAUSE: меню паузы для Windows, как в JRPG" width="100%"></a>

<p align="center">
  <a href="https://github.com/BDaaac/pause_menu/releases/latest"><img src="docs/readme/badge-release.webp" alt="Скачай" height="44"></a>
  <a href="LICENSE"><img src="docs/readme/badge-license.webp" alt="MIT" height="44"></a>
  <a href="#install"><img src="docs/readme/badge-platform.webp" alt="Windows 10 / 11" height="44"></a>
  <a href="https://github.com/BDaaac/pause_menu/issues"><img src="docs/readme/badge-feedback.webp" alt="Issues" height="44"></a>
  <a href="https://github.com/BDaaac/pause_menu"><img src="docs/readme/badge-star.webp" alt="Star" height="44"></a>
</p>

<p align="center">
  <a href="README.md"><img src="docs/readme/lang-en.webp" alt="English" height="36"></a>
  <a href="README.ru.md"><img src="docs/readme/lang-ru-on.webp" alt="Русский" height="36"></a>
  <a href="README.zh-CN.md"><img src="docs/readme/lang-zh.webp" alt="简体中文" height="36"></a>
  <a href="README.ja.md"><img src="docs/readme/lang-ja.webp" alt="日本語" height="36"></a>
  <a href="README.ko.md"><img src="docs/readme/lang-ko.webp" alt="한국어" height="36"></a>
</p>

<p align="center">Нажми <kbd>Alt</kbd> + <kbd>Ё</kbd>. Рабочий стол замирает и уходит под воду, а поверх открывается игровое меню.<br>Внутри всё настоящее: твои файлы, окна, программы, устройства и чаты с ИИ.</p>

<a href="docs/demo.mp4"><img src="docs/demo.webp" alt="Смотреть видео" width="100%"></a>

<p align="center"><sub>Рабочий стол, файлы и разговоры в демо вымышленные.</sub></p>

<p align="center">
  <a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><img src="docs/readme/download.webp" alt="Скачать PAUSE.exe" height="62"></a>
  <a href="https://bdaaac.github.io/pause_menu/demo/?lang=ru"><img src="docs/readme/try.webp" alt="Попробовать в браузере" height="62"></a>
  <a href="docs/demo.mp4"><img src="docs/readme/video.webp" alt="Смотреть видео" height="62"></a>
</p>

<br>

<a name="install"></a>
<img src="docs/readme/head-install.webp" alt="Установка" width="100%">

<p align="center"><b>Установка</b></p>

<a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><img src="docs/readme/windows.webp" alt="Скачать PAUSE.exe" width="100%"></a>

<sub>※ Бесплатно · один файл · без установки · Windows 10 и 11 · клавиатура, мышь и геймпад</sub>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-download.webp" alt="Скачай" width="134"></td>
<td><a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><b>PAUSE.exe</b></a> для 64-битной Windows 10 или 11, ещё есть <a href="https://github.com/BDaaac/pause_menu/releases">все версии</a>.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-run.webp" alt="Запусти" width="134"></td>
<td>Открой файл. Маленькое окно подскажет сочетание клавиш, дальше PAUSE ждёт в фоне.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-open.webp" alt="Открой меню" width="134"></td>
<td>Нажми <kbd>Alt</kbd> + <kbd>Ё</kbd> (клавиша под Esc).</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-quit.webp" alt="Выход" width="134"></td>
<td>Нажми <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>Q</kbd>.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-autostart.webp" alt="Запускать PAUSE вместе с Windows" width="134"></td>
<td>Нажми <kbd>Win</kbd> + <kbd>R</kbd>, введи <code>shell:startup</code> и создай в открывшейся папке ярлык на <code>PAUSE.exe</code>. В свойствах ярлыка допиши к полю «Объект» через пробел <code>-quiet</code>: тогда PAUSE запустится молча и покажет окно, только если что-то не получилось или сочетание Alt + Ё занято.</td>
</tr>
</table>

> [!WARNING]
> Подписи у файла нет, поэтому Windows или антивирус могут предупредить при первом запуске. Не хочешь доверять готовому файлу, [собери программу сам](#build).

<sub>※ Для Windows 10 может понадобиться <a href="https://developer.microsoft.com/microsoft-edge/webview2/">WebView2 Runtime</a>. В Windows 11 он уже есть.</sub>

<br>

<a name="sections"></a>
<img src="docs/readme/head-sections.webp" alt="Разделы" width="100%">

<p align="center"><b>Разделы</b></p>

<p align="center">Все экраны ниже сняты с самого меню, данные в них вымышленные.</p>

<img src="docs/readme/menu-status-ru.webp" alt="STATUS" width="100%">

Процессор, память, видеокарта, диск и батарея с графиками за последний час. Открывает диспетчер задач или нужные настройки.

<img src="docs/readme/menu-inventory-ru.webp" alt="INVENTORY" width="100%">

Последние файлы из «Загрузок». Открыть, показать в папке или убрать в корзину.

<img src="docs/readme/menu-equipment-ru.webp" alt="EQUIPMENT" width="100%">

Звук, мышь, клавиатура, экран и геймпад с их зарядом. Открывает настройки устройства.

<img src="docs/readme/menu-skills-ru.webp" alt="SKILLS" width="100%">

Программы, закреплённые на панели задач. Запустить, перейти к окну или закрыть.

<img src="docs/readme/menu-party-ru.webp" alt="PARTY" width="100%">

Последние разговоры с Claude Code, Codex, Gemini и Qwen. Продолжить, начать новый или открыть папку.

<img src="docs/readme/menu-map-ru.webp" alt="MAP" width="100%">

Открытые окна слоями. Перейти, свернуть или закрыть.

<img src="docs/readme/menu-music-ru.webp" alt="MUSIC" width="100%">

Плеер, следующий трек и громкость каждой программы.

<img src="docs/readme/menu-calendar-ru.webp" alt="CALENDAR" width="100%">

Месяц, события дня и напоминания. PAUSE вовремя покажет уведомление Windows.

<img src="docs/readme/menu-notes-ru.webp" alt="NOTES" width="100%">

Быстрые заметки. Записать, закрепить, скопировать или удалить, не выходя из меню.

<img src="docs/readme/menu-save-ru.webp" alt="SAVE" width="100%">

Три слота с расстановкой окон. Сохрани окна и потом верни их на места.

<img src="docs/readme/menu-system-ru.webp" alt="SYSTEM" width="100%">

Громкость, яркость, звук, микрофон и сеть. На второй странице: тема, цвет, наклон, часы, язык и клавиша меню.

<img src="docs/readme/menu-return-ru.webp" alt="RETURN" width="100%">

Где ты прервался и сколько длится пауза. Вернуться, заблокировать или усыпить.

<details>
<summary><b>Все экраны целиком</b></summary>
<br>
<table>
<tr><td width="50%"><img src="docs/menu.jpg" alt="MENU" width="100%"></td><td width="50%"><img src="docs/status.jpg" alt="STATUS" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/inventory.jpg" alt="INVENTORY" width="100%"></td><td width="50%"><img src="docs/equipment.jpg" alt="EQUIPMENT" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/skills.jpg" alt="SKILLS" width="100%"></td><td width="50%"><img src="docs/party.jpg" alt="PARTY" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/map.jpg" alt="MAP" width="100%"></td><td width="50%"><img src="docs/music.jpg" alt="MUSIC" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/calendar.jpg" alt="CALENDAR" width="100%"></td><td width="50%"><img src="docs/notes.jpg" alt="NOTES" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/save.jpg" alt="SAVE" width="100%"></td><td width="50%"><img src="docs/system.jpg" alt="SYSTEM" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/theme.jpg" alt="SYSTEM" width="100%"></td><td width="50%"><img src="docs/return.jpg" alt="RETURN" width="100%"></td></tr>
</table>
</details>

<br>

<a name="controls"></a>
<img src="docs/readme/head-controls.webp" alt="Управление" width="100%">

<p align="center"><b>Управление</b></p>

<img src="docs/readme/controls-ru.webp" alt="Клавиатура" width="100%">

<img src="docs/readme/sub-keys.webp" alt="Клавиатура, Геймпад" width="100%">

<table>
<tr>
<td width="160"><img src="docs/readme/chip-open.webp" alt="Открыть и закрыть меню" width="134"></td>
<td>Открыть и закрыть меню</td>
<td><kbd>Alt</kbd> + <kbd>Ё</kbd></td>
<td>закрыть: Start</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-move.webp" alt="Двигаться" width="134"></td>
<td>Двигаться</td>
<td>стрелки или WASD</td>
<td>крестовина, левый стик</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-select.webp" alt="Выбрать / назад" width="134"></td>
<td>Выбрать / назад</td>
<td>Enter / Esc</td>
<td>A / B</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-section.webp" alt="Другой раздел" width="134"></td>
<td>Другой раздел</td>
<td>Q и E</td>
<td>LB и RB</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-quit.webp" alt="Выйти из программы" width="134"></td>
<td>Выйти из программы</td>
<td>Ctrl + Alt + Q</td>
<td></td>
</tr>
</table>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-mouse.webp" alt="Mouse" width="134"></td>
<td>Мышью: наведение выбирает, щелчок открывает, правая кнопка возвращает назад. F3 показывает частоту кадров.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-busy-key.webp" alt="Busy key" width="134"></td>
<td>Если <kbd>Alt</kbd> + <kbd>Ё</kbd> занято другой программой, PAUSE возьмёт Alt + Пробел, Ctrl + Alt + Пробел или Ctrl + Shift + Пробел и при запуске скажет, какое сочетание выбрала.</td>
</tr>
</table>

<img src="docs/readme/sub-language.webp" alt="Language" width="100%">

Меню говорит по-русски, по-английски, по-китайски, по-японски и по-корейски. При первом запуске PAUSE смотрит на язык Windows: с русским, белорусским и казахским откроется русское меню. Переключить можно на второй странице раздела SYSTEM. Выбор сохраняется.

<br>

<a name="data"></a>
<img src="docs/readme/head-data.webp" alt="Твои данные" width="100%">

<p align="center"><b>Твои данные</b></p>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-network.webp" alt="Network" width="134"></td>
<td>PAUSE ничего о тебе не отправляет в интернет. Раз в день она спрашивает у GitHub номер последней версии, это выключается в SYSTEM. Меню открывается с локального адреса <code>127.0.0.1</code> со случайным ключом в пути.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-screen.webp" alt="Screen" width="134"></td>
<td>Снимок экрана и картинки окон живут в памяти, пока меню открыто.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-chats.webp" alt="Chats" width="134"></td>
<td>Для PARTY программа читает файлы разговоров в <code>.claude</code>, <code>.codex</code>, <code>.gemini</code> и <code>.qwen</code> в папке пользователя.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-slots.webp" alt="Slots" width="134"></td>
<td>Слоты SAVE лежат в <code>.pause-menu</code> в папке пользователя: список окон и маленький снимок экрана для каждого слота. Там же хранятся события, заметки и настройки. Удалишь папку, и всё это пропадёт, а язык снова будет выбран по Windows.</td>
</tr>
</table>

<br>

<a name="build"></a>
<img src="docs/readme/head-build.webp" alt="Сборка" width="100%">

<p align="center"><b>Сборка</b></p>

Нужны Windows 10 или 11, [Go 1.27.5](https://go.dev/dl/) или новее и WebView2 Runtime.

```powershell
cd app
$env:CGO_ENABLED = "0"
go build -trimpath -ldflags "-H windowsgui" -o PAUSE.exe .
```

Получится один файл `PAUSE.exe`.

<img src="docs/readme/sub-inside.webp" alt="Как всё устроено, тесты и демо" width="100%">

<details>
<summary><b>Как всё устроено, тесты и демо</b></summary>

- `app/*.go`: окно, горячая клавиша, снимок экрана и данные Windows. Go без CGO, WebView2.
- `app/web`: само меню. Вода, луна и окна нарисованы шейдерами в three.js, текст и плашки сделаны на HTML.
- `app/lang_windows.go`, `app/web/lang.js`: язык. Русский и английский тексты записаны рядом, прямо там, где они нужны: `tr("Закрыть", "Close")` в Go и `L('Закрыть','Close')` в JavaScript. `go test` найдёт русский текст, у которого нет английской пары.
- `app/web/texts.json`: китайские, японские и корейские тексты.
- `demo`: меню как веб-страница на выдуманных данных.
- `app/test/film.ps1`: снимает меню поверх настоящего рабочего стола, файлы и разговоры внутри вымышленные.
- `app/test/run.cjs`: проверяет меню в браузере на выдуманных данных.
- `app/test/demo.cjs`: записывает демо для этой страницы.
- `app/test/clip.py`: вырезает из этого видео короткую живую картинку.
- `app/test/art.cjs`: рисует обложку, заголовки и кнопки этой страницы.

Для тестов и картинок нужен [Playwright](https://playwright.dev/), для демо и картинок ещё и ffmpeg. Без `PAUSE_LANG` первые две команды берут русское меню:

```powershell
$env:PAUSE_LANG = "ru"
node app/test/run.cjs 1280 720 out
node app/test/demo.cjs out
node app/test/art.cjs out out/art
```

</details>

<br>

<a name="credits"></a>
<img src="docs/readme/head-credits.webp" alt="Авторы и лицензии" width="100%">

<p align="center"><b>Авторы и лицензии</b></p>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-inspired-by.webp" alt="Inspired by" width="134"></td>
<td>Вдохновлено меню из <i>Persona 3 Reload</i>. Это неофициальный фанатский проект, он не связан с Atlus и Sega. Файлов из игры внутри нет.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-code.webp" alt="Code" width="134"></td>
<td>Код под <a href="LICENSE">лицензией MIT</a>: его можно использовать, менять и распространять, если сохранить указание автора.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-3d.webp" alt="3D" width="134"></td>
<td><a href="https://threejs.org/">three.js</a>, под лицензией MIT</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-fonts.webp" alt="Fonts" width="134"></td>
<td><a href="https://github.com/lettersoup/Sofia-Sans">Sofia Sans</a>, шрифты под SIL Open Font License. Тексты лицензий лежат рядом с файлами в <code>app/web</code>.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-libraries.webp" alt="Библиотеки Go" width="134"></td>
<td><a href="https://github.com/jchv/go-webview2">go-webview2</a> (MIT, внутри загрузчик Microsoft WebView2 под лицензией типа BSD), <a href="https://github.com/jchv/go-winloader">go-winloader</a> (ISC), <a href="https://pkg.go.dev/golang.org/x/sys">golang.org/x/sys</a> (BSD)</td>
</tr>
</table>

<br>

<img src="docs/readme/end-ru.webp" alt="PAUSE IS OVER" width="100%">

<p align="center">Нашёл ошибку или есть идея? <a href="https://github.com/BDaaac/pause_menu/issues">Напиши в Issues</a>. Если PAUSE понравилась, поставь звезду: так её найдут другие.</p>

<p align="center"><a href="https://github.com/BDaaac/pause_menu/issues"><img src="docs/readme/bug.webp" alt="Report a bug" height="52"></a></p>
