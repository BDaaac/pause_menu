<a href="https://github.com/BDaaac/pause_menu/releases/latest"><img src="docs/readme/hero.webp" alt="PAUSE：JRPG 風の Windows 用ポーズメニュー" width="100%"></a>

<p align="center">
  <a href="https://github.com/BDaaac/pause_menu/releases/latest"><img src="docs/readme/badge-release.webp" alt="ダウンロード" height="44"></a>
  <a href="LICENSE"><img src="docs/readme/badge-license.webp" alt="MIT" height="44"></a>
  <a href="#install"><img src="docs/readme/badge-platform.webp" alt="Windows 10 / 11" height="44"></a>
  <a href="https://github.com/BDaaac/pause_menu/issues"><img src="docs/readme/badge-feedback.webp" alt="Issues" height="44"></a>
  <a href="https://github.com/BDaaac/pause_menu"><img src="docs/readme/badge-star.webp" alt="Star" height="44"></a>
</p>

<p align="center">
  <a href="README.md"><img src="docs/readme/lang-en.webp" alt="English" height="36"></a>
  <a href="README.ru.md"><img src="docs/readme/lang-ru.webp" alt="Русский" height="36"></a>
  <a href="README.zh-CN.md"><img src="docs/readme/lang-zh.webp" alt="简体中文" height="36"></a>
  <a href="README.ja.md"><img src="docs/readme/lang-ja-on.webp" alt="日本語" height="36"></a>
  <a href="README.ko.md"><img src="docs/readme/lang-ko.webp" alt="한국어" height="36"></a>
</p>

<p align="center"><kbd>Alt</kbd> + <kbd>@</kbd> を押すと、デスクトップが静止して水中に沈み、その上にゲームのメニューが開きます。<br>メニューの中身はすべて本物です。あなたのファイル、ウィンドウ、プログラム、デバイス、AI とのチャットが表示されます。</p>

<a href="docs/en/demo.mp4"><img src="docs/en/demo.webp" alt="動画を見る" width="100%"></a>

<p align="center"><sub>デモに映るデスクトップ、ファイル、チャットは架空のものです。</sub></p>

<p align="center">
  <a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><img src="docs/readme/download.webp" alt="PAUSE.exe をダウンロード" height="62"></a>
  <a href="https://bdaaac.github.io/pause_menu/demo/?lang=ja"><img src="docs/readme/try.webp" alt="ブラウザーで試す" height="62"></a>
  <a href="docs/en/demo.mp4"><img src="docs/readme/video.webp" alt="動画を見る" height="62"></a>
</p>

<br>

<a name="install"></a>
<img src="docs/readme/head-install.webp" alt="インストール" width="100%">

<p align="center"><b>インストール</b></p>

<a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><img src="docs/readme/windows.webp" alt="PAUSE.exe をダウンロード" width="100%"></a>

<sub>※ 無料 · ファイル 1 つ · インストール不要 · Windows 10 / 11 · キーボード、マウス、ゲームパッド対応</sub>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-download.webp" alt="ダウンロード" width="134"></td>
<td>64 ビット版 Windows 10 / 11 用の <a href="https://github.com/BDaaac/pause_menu/releases/latest/download/PAUSE.exe"><b>PAUSE.exe</b></a>。<a href="https://github.com/BDaaac/pause_menu/releases">すべてのバージョン</a>もあります。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-run.webp" alt="起動" width="134"></td>
<td>ファイルを開きます。小さなウィンドウがショートカットを知らせ（US 配列の表記）、その後 PAUSE はバックグラウンドで待機します。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-open.webp" alt="メニューを開く" width="134"></td>
<td>日本語配列では <kbd>Alt</kbd> + <kbd>@</kbd>、US 配列では <kbd>Alt</kbd> + <kbd>&#96;</kbd>（Esc の下のキー）を押します。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-quit.webp" alt="終了" width="134"></td>
<td><kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>Q</kbd> を押します。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-autostart.webp" alt="Windows と同時に PAUSE を起動する" width="134"></td>
<td><kbd>Win</kbd> + <kbd>R</kbd> を押して <code>shell:startup</code> と入力し、開いたフォルダーに <code>PAUSE.exe</code> のショートカットを作ります。ショートカットのプロパティで「リンク先」の末尾に半角スペースと <code>-quiet</code> を追加してください。PAUSE は静かに起動し、問題が起きたときか通常のショートカットが使用中のときだけウィンドウを表示します。</td>
</tr>
</table>

> [!WARNING]
> ファイルには署名がないため、初回起動時に Windows やウイルス対策ソフトが警告することがあります。配布ファイルに不安がある場合は、[自分でビルド](#build)できます。

<sub>※ Windows 10 では <a href="https://developer.microsoft.com/microsoft-edge/webview2/">WebView2 Runtime</a> が必要な場合があります。Windows 11 には最初から入っています。</sub>

<br>

<a name="sections"></a>
<img src="docs/readme/head-sections.webp" alt="メニュー項目" width="100%">

<p align="center"><b>メニュー項目</b></p>

<p align="center">以下の画面はすべて実際のメニューです。中のデータは架空のものです。</p>

<img src="docs/readme/menu-status.webp" alt="STATUS" width="100%">

CPU、メモリ、GPU、ストレージ、バッテリーと、直近 1 時間のグラフ。タスク マネージャーや該当する設定を開けます。

<img src="docs/readme/menu-inventory.webp" alt="INVENTORY" width="100%">

「ダウンロード」の最近のファイル。開く、フォルダーで表示、ごみ箱へ移動ができます。

<img src="docs/readme/menu-equipment.webp" alt="EQUIPMENT" width="100%">

サウンド、マウス、キーボード、画面、ゲームパッドとその充電残量。デバイスの設定を開けます。

<img src="docs/readme/menu-skills.webp" alt="SKILLS" width="100%">

タスク バーにピン留めしたプログラム。起動、ウィンドウへの切り替え、終了ができます。

<img src="docs/readme/menu-party.webp" alt="PARTY" width="100%">

Claude Code、Codex、Gemini、Qwen との最近のチャット。続ける、新しく始める、フォルダーを開くことができます。

<img src="docs/readme/menu-map.webp" alt="MAP" width="100%">

開いているウィンドウを層で表示。切り替え、最小化、閉じることができます。

<img src="docs/readme/menu-music.webp" alt="MUSIC" width="100%">

再生操作、次の曲、アプリごとの音量。

<img src="docs/readme/menu-calendar.webp" alt="CALENDAR" width="100%">

月のカレンダー、その日の予定、リマインダー。時間になると PAUSE が Windows の通知を出します。

<img src="docs/readme/menu-notes.webp" alt="NOTES" width="100%">

すばやいメモ。メニューを閉じずに書く、固定、コピー、削除ができます。

<img src="docs/readme/menu-save.webp" alt="SAVE" width="100%">

ウィンドウ配置用の 3 つのスロット。保存して、あとで元の位置に戻せます。

<img src="docs/readme/menu-system.webp" alt="SYSTEM" width="100%">

音量、明るさ、サウンド、マイク、ネットワーク。2 ページ目にはテーマ、アクセントカラー、傾き、時計、言語、メニューのキーがあります。

<img src="docs/readme/menu-return.webp" alt="RETURN" width="100%">

中断した場所とポーズの経過時間。作業に戻る、ロック、スリープができます。

<details>
<summary><b>全画面をフルサイズで見る</b></summary>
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
<img src="docs/readme/head-controls.webp" alt="操作方法" width="100%">

<p align="center"><b>操作方法</b></p>

<img src="docs/readme/controls.webp" alt="キーボード" width="100%">

<img src="docs/readme/sub-keys.webp" alt="キーボード, ゲームパッド" width="100%">

<table>
<tr>
<td width="160"><img src="docs/readme/chip-open.webp" alt="メニューを開く / 閉じる" width="134"></td>
<td>メニューを開く / 閉じる</td>
<td><kbd>Alt</kbd> + <kbd>@</kbd>（US 配列は <kbd>Alt</kbd> + <kbd>&#96;</kbd>）</td>
<td>閉じる：Start</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-move.webp" alt="移動" width="134"></td>
<td>移動</td>
<td>矢印キーまたは WASD</td>
<td>十字キー、左スティック</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-select.webp" alt="決定 / 戻る" width="134"></td>
<td>決定 / 戻る</td>
<td>Enter / Esc</td>
<td>A / B</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-section.webp" alt="別の項目へ" width="134"></td>
<td>別の項目へ</td>
<td>Q と E</td>
<td>LB と RB</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-quit.webp" alt="プログラムを終了" width="134"></td>
<td>プログラムを終了</td>
<td>Ctrl + Alt + Q</td>
<td></td>
</tr>
</table>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-mouse.webp" alt="Mouse" width="134"></td>
<td>マウスでは、カーソルを合わせて選択、クリックで開く、右クリックで戻ります。F3 でフレームレートを表示します。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-busy-key.webp" alt="Busy key" width="134"></td>
<td>このショートカットをほかのプログラムが使っている場合、PAUSE は Alt + Space、Ctrl + Alt + Space、Ctrl + Shift + Space のいずれかを使い、どれを選んだかを起動時にお知らせします。</td>
</tr>
</table>

<img src="docs/readme/sub-language.webp" alt="Language" width="100%">

メニューは英語、ロシア語、中国語、日本語、韓国語に対応しています。初回起動時は Windows の言語に従います。SYSTEM の 2 ページ目で切り替えられ、選択は保存されます。

<br>

<a name="data"></a>
<img src="docs/readme/head-data.webp" alt="データの扱い" width="100%">

<p align="center"><b>データの扱い</b></p>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-network.webp" alt="Network" width="134"></td>
<td>PAUSE 自体はインターネットに何も送信しません。メニューはローカル アドレス <code>127.0.0.1</code> から、ランダムなキーを含むパスで開きます。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-screen.webp" alt="Screen" width="134"></td>
<td>スクリーンショットとウィンドウの画像は、メニューを開いている間だけメモリに保持されます。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-chats.webp" alt="Chats" width="134"></td>
<td>PARTY を表示するため、ユーザー フォルダーの <code>.claude</code>、<code>.codex</code>、<code>.gemini</code>、<code>.qwen</code> にあるチャット ファイルを読み取ります。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-slots.webp" alt="Slots" width="134"></td>
<td>SAVE のスロットはユーザー フォルダーの <code>.pause-menu</code> に保存されます。内容は各スロットのウィンドウ一覧と小さなスクリーンショットです。予定、メモ、設定も同じ場所に保存されます。フォルダーを削除するとすべて消え、言語は再び Windows に従います。</td>
</tr>
</table>

<br>

<a name="build"></a>
<img src="docs/readme/head-build.webp" alt="ビルド" width="100%">

<p align="center"><b>ビルド</b></p>

Windows 10 または 11、[Go 1.27.5](https://go.dev/dl/) 以降、WebView2 Runtime が必要です。

```powershell
cd app
$env:CGO_ENABLED = "0"
go build -trimpath -ldflags "-H windowsgui" -o PAUSE.exe .
```

`PAUSE.exe` という 1 つのファイルができます。

<img src="docs/readme/sub-inside.webp" alt="仕組み、テスト、デモ" width="100%">

<details>
<summary><b>仕組み、テスト、デモ</b></summary>

- `app/*.go`: ウィンドウ、ホットキー、スクリーンショット、Windows からのデータ。CGO なしの Go と WebView2 を使っています。
- `app/web`: メニュー本体。水、月、ウィンドウは three.js のシェーダーで描画し、文字とパネルは HTML です。
- `app/lang_windows.go`, `app/web/lang.js`: 言語。ロシア語と英語の文は使う場所に並べて書いています。Go では `tr("Закрыть", "Close")`、JavaScript では `L('Закрыть','Close')` です。英語の対がないロシア語の文は `go test` が見つけます。
- `app/test/run.cjs`: 架空のデータを使い、ブラウザーでメニューを検査します。
- `app/test/demo.cjs`: このページのデモを録画します。
- `app/test/art.cjs`: このページの表紙、見出し、ボタンを描画します。

テストと画像の描画には [Playwright](https://playwright.dev/)、デモの録画と画像の描画にはさらに ffmpeg が必要です。`PAUSE_LANG` を指定しない場合、最初の 2 つはロシア語メニューを使います。

```powershell
$env:PAUSE_LANG = "en"
node app/test/run.cjs 1280 720 out
node app/test/demo.cjs out
node app/test/art.cjs out out/art
```

</details>

<br>

<a name="credits"></a>
<img src="docs/readme/head-credits.webp" alt="クレジットとライセンス" width="100%">

<p align="center"><b>クレジットとライセンス</b></p>

<table>
<tr>
<td width="160"><img src="docs/readme/chip-inspired-by.webp" alt="Inspired by" width="134"></td>
<td>『ペルソナ3 リロード』のメニューに着想を得ています。非公式のファンプロジェクトであり、アトラスおよびセガとは関係ありません。ゲームのファイルは含まれていません。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-code.webp" alt="Code" width="134"></td>
<td>コードは <a href="LICENSE">MIT ライセンス</a>です。著作権表示を残せば、使用、改変、再配布ができます。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-3d.webp" alt="3D" width="134"></td>
<td><a href="https://threejs.org/">three.js</a>, MIT ライセンス</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-fonts.webp" alt="Fonts" width="134"></td>
<td><a href="https://github.com/lettersoup/Sofia-Sans">Sofia Sans</a>, フォント、SIL Open Font License. ライセンス文は <code>app/web</code> の各ファイルの隣にあります。</td>
</tr>
<tr>
<td width="160"><img src="docs/readme/chip-libraries.webp" alt="Go ライブラリ" width="134"></td>
<td><a href="https://github.com/jchv/go-webview2">go-webview2</a> (MIT、BSD 系ライセンスの Microsoft WebView2 ローダーを含む), <a href="https://github.com/jchv/go-winloader">go-winloader</a> (ISC), <a href="https://pkg.go.dev/golang.org/x/sys">golang.org/x/sys</a> (BSD)</td>
</tr>
</table>

<br>

<img src="docs/readme/end.webp" alt="PAUSE IS OVER" width="100%">

<p align="center">不具合やアイデアは <a href="https://github.com/BDaaac/pause_menu/issues">Issues</a> へどうぞ。PAUSE を気に入ったら、スターを付けてもらえるとほかの人にも見つけてもらいやすくなります。</p>

<p align="center"><a href="https://github.com/BDaaac/pause_menu/issues"><img src="docs/readme/bug.webp" alt="Report a bug" height="52"></a></p>
