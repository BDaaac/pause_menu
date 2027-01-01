<a href="https://github.com/BDaaac/pause_menu/releases/latest"><img src="docs/readme/hero.webp" alt="PAUSE: JRPG 스타일의 Windows 일시정지 메뉴" width="100%"></a>

<p align="center">
  <a href="https://github.com/BDaaac/pause_menu/releases/latest"><img src="docs/readme/badge-release.webp" alt="다운로드" height="44"></a>
  <a href="LICENSE"><img src="docs/readme/badge-license.webp" alt="MIT" height="44"></a>
  <a href="#install"><img src="docs/readme/badge-platform.webp" alt="Windows 10 / 11" height="44"></a>
  <a href="https://github.com/BDaaac/pause_menu/issues"><img src="docs/readme/badge-feedback.webp" alt="Issues" height="44"></a>
  <a href="https://github.com/BDaaac/pause_menu"><img src="docs/readme/badge-star.webp" alt="Star" height="44"></a>
</p>

<p align="center">
  <a href="README.md"><img src="docs/readme/lang-en.webp" alt="English" height="36"></a>
  <a href="README.ru.md"><img src="docs/readme/lang-ru.webp" alt="Русский" height="36"></a>
  <a href="README.zh-CN.md"><img src="docs/readme/lang-zh.webp" alt="简体中文" height="36"></a>
  <a href="README.ja.md"><img src="docs/readme/lang-ja.webp" alt="日本語" height="36"></a>
  <a href="README.ko.md"><img src="docs/readme/lang-ko-on.webp" alt="한국어" height="36"></a>
</p>

<p align="center"><kbd>Alt</kbd> + <kbd>&#96;</kbd>를 누르면 바탕 화면이 멈춘 채 물속으로 가라앉고, 그 위로 게임 메뉴가 열립니다.<br>메뉴의 내용은 모두 실제입니다. 내 파일, 창, 프로그램, 장치, AI 대화가 그대로 나옵니다.</p>

<a href="docs/en/demo.mp4"><img src="docs/en/demo.webp" alt="영상 보기" width="100%"></a>

<p align="center"><sub>데모에 나오는 바탕 화면, 파일, 대화는 모두 가상입니다.</sub></p>

<p align="center">
  <a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><img src="docs/readme/download.webp" alt="PAUSE.exe 다운로드" height="62"></a>
  <a href="https://bdaaac.github.io/pause_menu/demo/?lang=ko"><img src="docs/readme/try.webp" alt="브라우저에서 체험하기" height="62"></a>
  <a href="docs/en/demo.mp4"><img src="docs/readme/video.webp" alt="영상 보기" height="62"></a>
</p>

<br>

<a name="install"></a>
<img src="docs/readme/head-install.webp" alt="설치" width="100%">

<p align="center"><b>설치</b></p>

<a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><img src="docs/readme/windows.webp" alt="PAUSE.exe 다운로드" width="100%"></a>

<sub>※ 무료 · 파일 하나 · 설치 불필요 · Windows 10 및 11 · 키보드, 마우스, 게임패드 지원</sub>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-download.webp" alt="다운로드" width="134"></td>
<td>64비트 Windows 10 또는 11용 <a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><b>PAUSE.exe</b></a>. <a href="https://github.com/BDaaac/pause_menu/releases">모든 버전</a>도 볼 수 있습니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-run.webp" alt="실행" width="134"></td>
<td>파일을 엽니다. 작은 창이 단축키를 알려 준 뒤, PAUSE는 백그라운드에서 기다립니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-open.webp" alt="메뉴 열기" width="134"></td>
<td><kbd>Alt</kbd> + <a href="Esc 아래의 키">`</a>를 누릅니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-quit.webp" alt="종료" width="134"></td>
<td><kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>Q</kbd>를 누릅니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-autostart.webp" alt="Windows와 함께 PAUSE 시작하기" width="134"></td>
<td><kbd>Win</kbd> + <kbd>R</kbd>을 누르고 <code>shell:startup</code>을 입력한 뒤, 열린 폴더에 <code>PAUSE.exe</code>의 바로 가기를 만듭니다. 바로 가기 속성의 "대상" 끝에 공백과 <code>-quiet</code>를 추가하세요. 그러면 PAUSE가 조용히 시작되고, 문제가 생기거나 기본 단축키를 쓸 수 없을 때만 창을 표시합니다.</td>
</tr>
</table>

> [!WARNING]
> 파일에 서명이 없어서 처음 실행할 때 Windows나 백신이 경고할 수 있습니다. 완성된 파일이 걱정된다면 [직접 빌드](#build)할 수 있습니다.

<sub>※ Windows 10에서는 <a href="https://developer.microsoft.com/microsoft-edge/webview2/">WebView2 Runtime</a>이 필요할 수 있습니다. Windows 11에는 이미 들어 있습니다.</sub>

<br>

<a name="sections"></a>
<img src="docs/readme/head-sections.webp" alt="메뉴 항목" width="100%">

<p align="center"><b>메뉴 항목</b></p>

<p align="center">아래 화면은 모두 실제 메뉴이며, 안의 데이터는 가상입니다.</p>

<img src="docs/readme/menu-status.webp" alt="STATUS" width="100%">

CPU, 메모리, GPU, 저장 공간, 배터리와 최근 한 시간의 그래프. 작업 관리자나 해당 설정을 엽니다.

<img src="docs/readme/menu-inventory.webp" alt="INVENTORY" width="100%">

다운로드 폴더의 최근 파일. 열기, 폴더에서 보기, 휴지통으로 이동이 가능합니다.

<img src="docs/readme/menu-equipment.webp" alt="EQUIPMENT" width="100%">

소리, 마우스, 키보드, 화면, 게임패드와 충전 상태. 장치 설정을 엽니다.

<img src="docs/readme/menu-skills.webp" alt="SKILLS" width="100%">

작업 표시줄에 고정한 프로그램. 실행하거나 창으로 전환하거나 닫을 수 있습니다.

<img src="docs/readme/menu-party.webp" alt="PARTY" width="100%">

Claude Code, Codex, Gemini, Qwen과의 최근 대화. 이어 하거나 새로 시작하거나 폴더를 열 수 있습니다.

<img src="docs/readme/menu-map.webp" alt="MAP" width="100%">

열린 창을 층으로 표시합니다. 전환, 최소화, 닫기가 가능합니다.

<img src="docs/readme/menu-music.webp" alt="MUSIC" width="100%">

재생 제어, 다음 곡, 프로그램별 음량.

<img src="docs/readme/menu-calendar.webp" alt="CALENDAR" width="100%">

달력, 그날의 일정과 알림. 시간이 되면 PAUSE가 Windows 알림을 띄웁니다.

<img src="docs/readme/menu-notes.webp" alt="NOTES" width="100%">

빠른 메모. 메뉴를 나가지 않고 쓰고, 고정하고, 복사하고, 삭제합니다.

<img src="docs/readme/menu-save.webp" alt="SAVE" width="100%">

창 배치를 위한 슬롯 세 개. 저장해 두었다가 나중에 되돌릴 수 있습니다.

<img src="docs/readme/menu-system.webp" alt="SYSTEM" width="100%">

음량, 밝기, 소리, 마이크, 네트워크. 두 번째 페이지에는 테마, 강조 색, 기울기, 시계, 언어, 메뉴 키가 있습니다.

<img src="docs/readme/menu-return.webp" alt="RETURN" width="100%">

멈춘 위치와 일시정지한 시간. 작업으로 돌아가기, 잠금, 절전이 가능합니다.

<details>
<summary><b>모든 화면을 전체 크기로 보기</b></summary>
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
<img src="docs/readme/head-controls.webp" alt="조작법" width="100%">

<p align="center"><b>조작법</b></p>

<img src="docs/readme/controls.webp" alt="키보드" width="100%">

<img src="docs/readme/sub-keys.webp" alt="키보드, 게임패드" width="100%">

<table>
<tr>
<td width="160"><img src="docs/readme/chip-open.webp" alt="메뉴 열기와 닫기" width="134"></td>
<td>메뉴 열기와 닫기</td>
<td><kbd>Alt</kbd> + <kbd>&#96;</kbd></td>
<td>닫기: Start</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-move.webp" alt="이동" width="134"></td>
<td>이동</td>
<td>방향키 또는 WASD</td>
<td>십자키, 왼쪽 스틱</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-select.webp" alt="선택 / 뒤로" width="134"></td>
<td>선택 / 뒤로</td>
<td>Enter / Esc</td>
<td>A / B</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-section.webp" alt="다른 항목" width="134"></td>
<td>다른 항목</td>
<td>Q와 E</td>
<td>LB와 RB</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-quit.webp" alt="프로그램 종료" width="134"></td>
<td>프로그램 종료</td>
<td>Ctrl + Alt + Q</td>
<td></td>
</tr>
</table>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-mouse.webp" alt="Mouse" width="134"></td>
<td>마우스로는 올려서 선택하고, 클릭해서 열고, 오른쪽 클릭으로 돌아갑니다. F3은 프레임 속도를 표시합니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-busy-key.webp" alt="Busy key" width="134"></td>
<td>다른 프로그램이 <kbd>Alt</kbd> + <kbd>&#96;</kbd>를 쓰고 있으면 PAUSE는 Alt + Space, Ctrl + Alt + Space, Ctrl + Shift + Space 중 하나를 쓰고, 시작할 때 무엇을 골랐는지 알려 줍니다.</td>
</tr>
</table>

<img src="docs/readme/sub-language.webp" alt="Language" width="100%">

메뉴는 영어, 러시아어, 중국어, 일본어, 한국어를 지원합니다. 처음 실행하면 Windows 언어를 따릅니다. SYSTEM의 두 번째 페이지에서 바꿀 수 있고 선택은 저장됩니다.

<br>

<a name="data"></a>
<img src="docs/readme/head-data.webp" alt="데이터 처리" width="100%">

<p align="center"><b>데이터 처리</b></p>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-network.webp" alt="Network" width="134"></td>
<td>PAUSE 자체는 인터넷으로 아무것도 보내지 않습니다. 메뉴는 로컬 주소 <code>127.0.0.1</code>에서 임의의 키가 든 경로로 열립니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-screen.webp" alt="Screen" width="134"></td>
<td>스크린샷과 창 이미지는 메뉴가 열려 있는 동안에만 메모리에 남습니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-chats.webp" alt="Chats" width="134"></td>
<td>PARTY를 위해 사용자 폴더의 <code>.claude</code>, <code>.codex</code>, <code>.gemini</code>, <code>.qwen</code>에 있는 대화 파일을 읽습니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-slots.webp" alt="Slots" width="134"></td>
<td>SAVE 슬롯은 사용자 폴더의 <code>.pause-menu</code>에 저장됩니다. 슬롯마다 창 목록과 작은 스크린샷이 들어 있습니다. 일정, 메모, 설정도 그곳에 저장됩니다. 폴더를 지우면 모두 사라지고 언어는 다시 Windows를 따릅니다.</td>
</tr>
</table>

<br>

<a name="build"></a>
<img src="docs/readme/head-build.webp" alt="빌드" width="100%">

<p align="center"><b>빌드</b></p>

Windows 10 또는 11, [Go 1.27.5](https://go.dev/dl/) 이상, WebView2 Runtime이 필요합니다.

```powershell
cd app
$env:CGO_ENABLED = "0"
go build -trimpath -ldflags "-H windowsgui" -o PAUSE.exe .
```

결과물은 `PAUSE.exe` 파일 하나입니다.

<img src="docs/readme/sub-inside.webp" alt="작동 방식, 테스트, 데모" width="100%">

<details>
<summary><b>작동 방식, 테스트, 데모</b></summary>

- `app/*.go`: 창, 단축키, 스크린샷, Windows 데이터. CGO 없는 Go와 WebView2를 씁니다.
- `app/web`: 메뉴 본체. 물, 달, 창은 three.js 셰이더로 그리고 글자와 패널은 HTML입니다.
- `app/lang_windows.go`, `app/web/lang.js`: 언어. 러시아어와 영어 문구를 쓰는 자리에 나란히 적습니다. Go에서는 `tr("Закрыть", "Close")`, JavaScript에서는 `L('Закрыть','Close')`입니다. 영어 짝이 없는 러시아어 문구는 `go test`가 찾아냅니다.
- `app/test/run.cjs`: 가상 데이터로 브라우저에서 메뉴를 검사합니다.
- `app/test/demo.cjs`: 이 페이지의 데모를 녹화합니다.
- `app/test/art.cjs`: 이 페이지의 표지, 제목, 버튼을 그립니다.

테스트와 그림에는 [Playwright](https://playwright.dev/)가, 데모와 그림에는 ffmpeg도 필요합니다. `PAUSE_LANG`이 없으면 앞의 두 명령은 러시아어 메뉴를 씁니다.

```powershell
$env:PAUSE_LANG = "en"
node app/test/run.cjs 1280 720 out
node app/test/demo.cjs out
node app/test/art.cjs out out/art
```

</details>

<br>

<a name="credits"></a>
<img src="docs/readme/head-credits.webp" alt="크레딧과 라이선스" width="100%">

<p align="center"><b>크레딧과 라이선스</b></p>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-inspired-by.webp" alt="Inspired by" width="134"></td>
<td><i>페르소나 3 리로드</i>의 메뉴에서 영감을 받았습니다. 비공식 팬 프로젝트이며 아틀러스 및 세가와 관련이 없습니다. 게임 파일은 들어 있지 않습니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-code.webp" alt="Code" width="134"></td>
<td>코드는 <a href="LICENSE">MIT 라이선스</a>입니다. 저작권 표시를 유지하면 사용, 수정, 배포할 수 있습니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-3d.webp" alt="3D" width="134"></td>
<td><a href="https://threejs.org/">three.js</a>, MIT 라이선스</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-fonts.webp" alt="Fonts" width="134"></td>
<td><a href="https://github.com/lettersoup/Sofia-Sans">Sofia Sans</a>, 글꼴, SIL Open Font License. 라이선스 전문은 <code>app/web</code>의 해당 파일 옆에 있습니다.</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-libraries.webp" alt="Go 라이브러리" width="134"></td>
<td><a href="https://github.com/jchv/go-webview2">go-webview2</a> (MIT, BSD 계열 라이선스의 Microsoft WebView2 로더 포함), <a href="https://github.com/jchv/go-winloader">go-winloader</a> (ISC), <a href="https://pkg.go.dev/golang.org/x/sys">golang.org/x/sys</a> (BSD)</td>
</tr>
</table>

<br>

<img src="docs/readme/end.webp" alt="PAUSE IS OVER" width="100%">

<p align="center">버그를 찾았거나 아이디어가 있나요? <a href="https://github.com/BDaaac/pause_menu/issues">이슈</a>를 남겨 주세요. PAUSE가 마음에 들면 스타를 눌러 주세요. 다른 사람이 찾는 데 도움이 됩니다.</p>

<p align="center"><a href="https://github.com/BDaaac/pause_menu/issues"><img src="docs/readme/bug.webp" alt="Report a bug" height="52"></a></p>
