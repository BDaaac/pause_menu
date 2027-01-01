<a href="https://github.com/BDaaac/pause_menu/releases/latest"><img src="docs/readme/hero.webp" alt="PAUSE：JRPG 风格的 Windows 暂停菜单" width="100%"></a>

<p align="center">
  <a href="https://github.com/BDaaac/pause_menu/releases/latest"><img src="docs/readme/badge-release.webp" alt="下载" height="44"></a>
  <a href="LICENSE"><img src="docs/readme/badge-license.webp" alt="MIT" height="44"></a>
  <a href="#install"><img src="docs/readme/badge-platform.webp" alt="Windows 10 / 11" height="44"></a>
  <a href="https://github.com/BDaaac/pause_menu/issues"><img src="docs/readme/badge-feedback.webp" alt="Issues" height="44"></a>
  <a href="https://github.com/BDaaac/pause_menu"><img src="docs/readme/badge-star.webp" alt="Star" height="44"></a>
</p>

<p align="center">
  <a href="README.md"><img src="docs/readme/lang-en.webp" alt="English" height="36"></a>
  <a href="README.ru.md"><img src="docs/readme/lang-ru.webp" alt="Русский" height="36"></a>
  <a href="README.zh-CN.md"><img src="docs/readme/lang-zh-on.webp" alt="简体中文" height="36"></a>
  <a href="README.ja.md"><img src="docs/readme/lang-ja.webp" alt="日本語" height="36"></a>
  <a href="README.ko.md"><img src="docs/readme/lang-ko.webp" alt="한국어" height="36"></a>
</p>

<p align="center">按下 <kbd>Alt</kbd> + <kbd>&#96;</kbd>，桌面会定格并沉入水中，游戏菜单随即在上方展开。<br>菜单里的一切都是真实的：你的文件、窗口、程序、设备和 AI 对话。</p>

<a href="docs/en/demo.mp4"><img src="docs/en/demo.webp" alt="观看视频" width="100%"></a>

<p align="center"><sub>演示中的桌面、文件和对话均为虚构。</sub></p>

<p align="center">
  <a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><img src="docs/readme/download.webp" alt="下载 PAUSE.exe" height="62"></a>
  <a href="https://bdaaac.github.io/pause_menu/demo/?lang=zh"><img src="docs/readme/try.webp" alt="在浏览器中试用" height="62"></a>
  <a href="docs/en/demo.mp4"><img src="docs/readme/video.webp" alt="观看视频" height="62"></a>
</p>

<br>

<a name="install"></a>
<img src="docs/readme/head-install.webp" alt="安装" width="100%">

<p align="center"><b>安装</b></p>

<a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><img src="docs/readme/windows.webp" alt="下载 PAUSE.exe" width="100%"></a>

<sub>※ 免费 · 单个文件 · 无需安装 · Windows 10 和 11 · 支持键盘、鼠标和手柄</sub>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-download.webp" alt="下载" width="134"></td>
<td><a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><b>PAUSE.exe</b></a>，适用于 64 位 Windows 10 或 11，也可以查看<a href="https://github.com/BDaaac/pause_menu/releases">所有版本</a>。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-run.webp" alt="运行" width="134"></td>
<td>打开该文件。会有一个小窗口告诉你快捷键，之后 PAUSE 在后台等待。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-open.webp" alt="打开菜单" width="134"></td>
<td>按 <kbd>Alt</kbd> + <kbd>&#96;</kbd>（Esc 下方的按键）。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-quit.webp" alt="退出" width="134"></td>
<td>按 <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>Q</kbd>。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-autostart.webp" alt="让 PAUSE 随 Windows 启动" width="134"></td>
<td>按 <kbd>Win</kbd> + <kbd>R</kbd>，输入 <code>shell:startup</code>，在打开的文件夹中为 <code>PAUSE.exe</code> 创建快捷方式。在快捷方式属性的“目标”末尾加一个空格和 <code>-quiet</code>。这样 PAUSE 会静默启动，只有在出错或默认快捷键被占用时才显示窗口。</td>
</tr>
</table>

> [!WARNING]
> 该文件没有数字签名，首次启动时 Windows 或杀毒软件可能会发出警告。如果不放心现成的文件，可以[自行构建](#build)。

<sub>※ Windows 10 可能需要安装 <a href="https://developer.microsoft.com/microsoft-edge/webview2/">WebView2 Runtime</a>，Windows 11 已自带。</sub>

<br>

<a name="sections"></a>
<img src="docs/readme/head-sections.webp" alt="菜单栏目" width="100%">

<p align="center"><b>菜单栏目</b></p>

<p align="center">下面的画面均为菜单本身，其中的数据是虚构的。</p>

<img src="docs/readme/menu-status.webp" alt="STATUS" width="100%">

CPU、内存、显卡、存储和电池，并带有最近一小时的曲线图。可打开任务管理器或对应的设置。

<img src="docs/readme/menu-inventory.webp" alt="INVENTORY" width="100%">

“下载”文件夹中最近的文件。可打开、在文件夹中显示或移到回收站。

<img src="docs/readme/menu-equipment.webp" alt="EQUIPMENT" width="100%">

声音、鼠标、键盘、屏幕和手柄及其电量。可打开设备设置。

<img src="docs/readme/menu-skills.webp" alt="SKILLS" width="100%">

固定在任务栏上的程序。可启动、切换到窗口或关闭。

<img src="docs/readme/menu-party.webp" alt="PARTY" width="100%">

最近与 Claude Code、Codex、Gemini 和 Qwen 的对话。可继续、新建或打开所在文件夹。

<img src="docs/readme/menu-map.webp" alt="MAP" width="100%">

以分层方式显示打开的窗口。可切换、最小化或关闭。

<img src="docs/readme/menu-music.webp" alt="MUSIC" width="100%">

播放控制、下一首，以及每个程序的音量。

<img src="docs/readme/menu-calendar.webp" alt="CALENDAR" width="100%">

月历、当天的日程和提醒。到时间 PAUSE 会弹出 Windows 通知。

<img src="docs/readme/menu-notes.webp" alt="NOTES" width="100%">

快速笔记。无需离开菜单即可书写、置顶、复制或删除。

<img src="docs/readme/menu-save.webp" alt="SAVE" width="100%">

三个窗口布局存档位。保存当前窗口，以后再恢复。

<img src="docs/readme/menu-system.webp" alt="SYSTEM" width="100%">

音量、亮度、声音、麦克风和网络。第二页：主题、强调色、倾斜、时钟、语言和菜单快捷键。

<img src="docs/readme/menu-return.webp" alt="RETURN" width="100%">

显示你停在哪里以及暂停了多久。可返回工作、锁定或睡眠。

<details>
<summary><b>查看全部界面的完整截图</b></summary>
<br>
<table>
<tr><td width="50%"><img src="docs/en/menu.jpg" alt="MENU" width="100%"></td><td width="50%"><img src="docs/en/status.jpg" alt="STATUS" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/en/inventory.jpg" alt="INVENTORY" width="100%"></td><td width="50%"><img src="docs/en/equipment.jpg" alt="EQUIPMENT" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/en/skills.jpg" alt="SKILLS" width="100%"></td><td width="50%"><img src="docs/en/party.jpg" alt="PARTY" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/en/map.jpg" alt="MAP" width="100%"></td><td width="50%"><img src="docs/en/music.jpg" alt="MUSIC" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/en/calendar.jpg" alt="CALENDAR" width="100%"></td><td width="50%"><img src="docs/en/notes.jpg" alt="NOTES" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/en/save.jpg" alt="SAVE" width="100%"></td><td width="50%"><img src="docs/en/system.jpg" alt="SYSTEM" width="100%"></td></tr>
<tr><td width="50%"><img src="docs/en/theme.jpg" alt="SYSTEM" width="100%"></td><td width="50%"><img src="docs/en/return.jpg" alt="RETURN" width="100%"></td></tr>
</table>
</details>

<br>

<a name="controls"></a>
<img src="docs/readme/head-controls.webp" alt="操作方式" width="100%">

<p align="center"><b>操作方式</b></p>

<img src="docs/readme/controls.webp" alt="键盘" width="100%">

<img src="docs/readme/sub-keys.webp" alt="键盘, 手柄" width="100%">

<table>
<tr>
<td width="160"><img src="docs/readme/chip-open.webp" alt="打开和关闭菜单" width="134"></td>
<td>打开和关闭菜单</td>
<td><kbd>Alt</kbd> + <kbd>&#96;</kbd></td>
<td>关闭：Start</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-move.webp" alt="移动" width="134"></td>
<td>移动</td>
<td>方向键或 WASD</td>
<td>十字键、左摇杆</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-select.webp" alt="选择 / 返回" width="134"></td>
<td>选择 / 返回</td>
<td>Enter / Esc</td>
<td>A / B</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-section.webp" alt="切换栏目" width="134"></td>
<td>切换栏目</td>
<td>Q 和 E</td>
<td>LB 和 RB</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-quit.webp" alt="退出程序" width="134"></td>
<td>退出程序</td>
<td>Ctrl + Alt + Q</td>
<td></td>
</tr>
</table>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-mouse.webp" alt="Mouse" width="134"></td>
<td>使用鼠标时：悬停选择，单击打开，右键返回。按 F3 显示帧率。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-busy-key.webp" alt="Busy key" width="134"></td>
<td>如果 <kbd>Alt</kbd> + <kbd>&#96;</kbd> 已被其他程序占用，PAUSE 会改用 Alt + 空格、Ctrl + Alt + 空格或 Ctrl + Shift + 空格，并在启动时告诉你选用了哪一个。</td>
</tr>
</table>

<img src="docs/readme/sub-language.webp" alt="Language" width="100%">

菜单支持英文、俄文、简体中文、日文和韩文。首次启动时 PAUSE 会参考 Windows 的语言。可在 SYSTEM 的第二页切换，选择会被保存。

<br>

<a name="data"></a>
<img src="docs/readme/head-data.webp" alt="你的数据" width="100%">

<p align="center"><b>你的数据</b></p>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-network.webp" alt="Network" width="134"></td>
<td>PAUSE 本身不会向互联网发送任何内容。菜单从本地地址 <code>127.0.0.1</code> 打开，路径中带有随机密钥。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-screen.webp" alt="Screen" width="134"></td>
<td>屏幕截图和窗口图像只在菜单打开期间保留在内存中。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-chats.webp" alt="Chats" width="134"></td>
<td>为了显示 PARTY，程序会读取用户文件夹下 <code>.claude</code>、<code>.codex</code>、<code>.gemini</code> 和 <code>.qwen</code> 中的对话文件。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-slots.webp" alt="Slots" width="134"></td>
<td>SAVE 存档保存在用户文件夹的 <code>.pause-menu</code> 中：每个存档包含窗口列表和一张小截图。日程、笔记和设置也保存在那里。删除该文件夹后，它们都会消失，语言会重新跟随 Windows。</td>
</tr>
</table>

<br>

<a name="build"></a>
<img src="docs/readme/head-build.webp" alt="构建" width="100%">

<p align="center"><b>构建</b></p>

需要 Windows 10 或 11、[Go 1.27.5](https://go.dev/dl/) 或更新版本，以及 WebView2 Runtime。

```powershell
cd app
$env:CGO_ENABLED = "0"
go build -trimpath -ldflags "-H windowsgui" -o PAUSE.exe .
```

构建结果是单个文件 `PAUSE.exe`。

<img src="docs/readme/sub-inside.webp" alt="工作原理、测试与演示" width="100%">

<details>
<summary><b>工作原理、测试与演示</b></summary>

- `app/*.go`: 窗口、快捷键、截图和来自 Windows 的数据。使用不带 CGO 的 Go 和 WebView2。
- `app/web`: 菜单本身。水、月亮和窗口由 three.js 着色器绘制，文字和面板使用 HTML。
- `app/lang_windows.go`, `app/web/lang.js`: 语言。俄文和英文文本并排写在使用处：Go 中为 `tr("Закрыть", "Close")`，JavaScript 中为 `L('Закрыть','Close')`。`go test` 会找出缺少英文对应的俄文文本。
- `app/test/run.cjs`: 使用虚构数据在浏览器中检查菜单。
- `app/test/demo.cjs`: 录制本页的演示。
- `app/test/art.cjs`: 绘制本页的封面、标题和按钮。

测试和绘图需要 [Playwright](https://playwright.dev/)，录制演示和绘图还需要 ffmpeg。不设置 `PAUSE_LANG` 时，前两条命令使用俄文菜单：

```powershell
$env:PAUSE_LANG = "en"
node app/test/run.cjs 1280 720 out
node app/test/demo.cjs out
node app/test/art.cjs out out/art
```

</details>

<br>

<a name="credits"></a>
<img src="docs/readme/head-credits.webp" alt="致谢与许可" width="100%">

<p align="center"><b>致谢与许可</b></p>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-inspired-by.webp" alt="Inspired by" width="134"></td>
<td>灵感来自《女神异闻录3 Reload》的菜单。这是非官方的粉丝项目，与 Atlus 和 Sega 无关，也不包含任何游戏文件。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-code.webp" alt="Code" width="134"></td>
<td>代码采用 <a href="LICENSE">MIT 许可证</a>：保留版权声明即可使用、修改和分发。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-3d.webp" alt="3D" width="134"></td>
<td><a href="https://threejs.org/">three.js</a>, 采用 MIT 许可证</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-fonts.webp" alt="Fonts" width="134"></td>
<td><a href="https://github.com/lettersoup/Sofia-Sans">Sofia Sans</a>, 字体采用 SIL Open Font License. 许可证文本位于 <code>app/web</code> 中对应文件旁边。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-libraries.webp" alt="Go 库" width="134"></td>
<td><a href="https://github.com/jchv/go-webview2">go-webview2</a> (MIT，内含采用 BSD 类许可证的 Microsoft WebView2 加载器), <a href="https://github.com/jchv/go-winloader">go-winloader</a> (ISC), <a href="https://pkg.go.dev/golang.org/x/sys">golang.org/x/sys</a> (BSD)</td>
</tr>
</table>

<br>

<img src="docs/readme/end.webp" alt="PAUSE IS OVER" width="100%">

<p align="center">发现问题或有想法？欢迎<a href="https://github.com/BDaaac/pause_menu/issues">提交 issue</a>。如果喜欢 PAUSE，点个 star 能让更多人看到它。</p>

<p align="center"><a href="https://github.com/BDaaac/pause_menu/issues"><img src="docs/readme/bug.webp" alt="Report a bug" height="52"></a></p>
