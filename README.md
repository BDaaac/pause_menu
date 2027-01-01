# PAUSE

**English** | [Русский](README.ru.md)

A pause menu for Windows in the style of Japanese RPGs. Press <kbd>Alt</kbd> + <kbd>&#96;</kbd>: the desktop freezes and sinks under water, and a menu with real data from your computer opens on top of it.

[![PAUSE demo](docs/en/demo.webp)](docs/en/demo.mp4)

[Full HD video](docs/en/demo.mp4). The desktop, files and chats in the demo are made up.

## Download

[**Download PAUSE.exe**](https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe) for 64-bit Windows 10 or 11, or see [all versions](https://github.com/BDaaac/pause_menu/releases). Run it and press <kbd>Alt</kbd> + <kbd>&#96;</kbd>. There is nothing to install.

The file is not signed, so Windows or your antivirus may warn you on the first start. You can also [build it yourself](#build). Windows 10 may need the [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/), Windows 11 already has it.

## Sections

| Section | What it shows | What you can do |
|---|---|---|
| **STATUS** | CPU, memory, GPU, storage, battery | Open Task Manager or the matching settings |
| **INVENTORY** | The latest files in Downloads | Open, show in folder, move to the Recycle Bin |
| **EQUIPMENT** | Sound, mouse, keyboard, screen, gamepad and their charge | Open the device settings |
| **SKILLS** | Programs pinned to the taskbar | Start, switch to the window, close |
| **PARTY** | Recent chats with Claude Code, Codex, Gemini and Qwen | Continue a chat, start a new one, open its folder |
| **MAP** | Open windows as layers | Switch, minimize, close |
| **SAVE** | Three slots for window layouts | Save your windows and put them back later |
| **SYSTEM** | Volume, brightness, sound, microphone, network, language | Change them right in the menu |
| **RETURN** | Where you stopped and how long the pause has lasted | Go back to work, lock, sleep |

<table>
<tr><td><img src="docs/en/status.jpg" alt="STATUS"></td><td><img src="docs/en/inventory.jpg" alt="INVENTORY"></td></tr>
<tr><td><img src="docs/en/skills.jpg" alt="SKILLS"></td><td><img src="docs/en/party.jpg" alt="PARTY"></td></tr>
<tr><td><img src="docs/en/map.jpg" alt="MAP"></td><td><img src="docs/en/save.jpg" alt="SAVE"></td></tr>
</table>

## Controls

| | Keyboard | Gamepad |
|---|---|---|
| Open and close the menu | <kbd>Alt</kbd> + <kbd>&#96;</kbd> (the key under Esc on a US keyboard) | close: Start |
| Move | arrows or WASD | D-pad, left stick |
| Select / back | Enter / Esc | A / B |
| Another section | Q and E | LB and RB |
| Quit the program | Ctrl + Alt + Q | |

The mouse works too: hover to select, click to open, right-click to go back. F3 shows the frame rate.

If another program already uses <kbd>Alt</kbd> + <kbd>&#96;</kbd>, PAUSE takes Alt + Space, Ctrl + Alt + Space or Ctrl + Shift + Space and tells you at startup which one it chose.

## Language

The menu is in English and Russian. On the first start PAUSE looks at the Windows language: Russian, Belarusian and Kazakh open the Russian menu, all others the English one. To switch, go to SYSTEM and use the last row, "Language". The choice is remembered.

## Build

You need Windows 10 or 11, [Go 1.27.5](https://go.dev/dl/) or newer and the WebView2 Runtime (Windows 11 already has it).

```powershell
cd app
$env:CGO_ENABLED = "0"
go build -trimpath -ldflags "-H windowsgui" -o PAUSE.exe .
```

The result is a single file, `PAUSE.exe`.

## Start with Windows

Press Win + R, type `shell:startup` and create a shortcut to `PAUSE.exe` in the folder that opens. In the shortcut's properties, add a space and `-quiet` to the end of the "Target" field. PAUSE will then start silently and show a window only if something went wrong or the usual shortcut is taken.

## Your data

- PAUSE itself sends nothing to the internet. The menu opens from the local address `127.0.0.1` with a random key in the path.
- The screenshot and the window pictures stay in memory while the menu is open.
- For PARTY the program reads chat files in `.claude`, `.codex`, `.gemini` and `.qwen` in your user folder.
- SAVE slots are kept in `.pause-menu` in your user folder: a list of windows and a small screenshot for each slot. The chosen language is stored there too, in `settings.json`. If you delete the folder, the slots become empty and the language follows Windows again.

## How it works

- `app/*.go`: the window, the hotkey, the screenshot and the data from Windows. Go without CGO, WebView2.
- `app/web`: the menu itself. Water, moon and windows are drawn by shaders in three.js, text and panels are HTML.
- `app/lang_windows.go` and `app/web/lang.js`: the language. Russian and English texts sit side by side where they are used: `tr("Закрыть", "Close")` in Go and `L('Закрыть','Close')` in JavaScript. `go test` finds Russian text that has no English pair.
- `app/test/run.cjs`: checks the menu in a browser on made-up data.
- `app/test/demo.cjs`: records the demo for this page.

The tests need [Playwright](https://playwright.dev/), the demo also needs ffmpeg. Without `PAUSE_LANG` both use the Russian menu:

```powershell
$env:PAUSE_LANG = "en"
node app/test/run.cjs 1280 720 out
node app/test/demo.cjs out
```

## License

[MIT](LICENSE). You can use, change and share the code if you keep the copyright notice.

## Third-party parts

[three.js](https://threejs.org/) under the MIT license, [Sofia Sans](https://github.com/lettersoup/Sofia-Sans) fonts under the SIL Open Font License. The license texts are next to the files in `app/web`.

Go libraries: [go-webview2](https://github.com/jchv/go-webview2) (MIT, includes the Microsoft WebView2 loader under a BSD-style license), [go-winloader](https://github.com/jchv/go-winloader) (ISC) and [golang.org/x/sys](https://pkg.go.dev/golang.org/x/sys) (BSD).
