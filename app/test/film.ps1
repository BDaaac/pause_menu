# Films the menu over the real desktop. Close or move away everything private first: the desktop and the open windows are in the video.
# Files, talks, notes and music in the menu are made up. Nothing has to be pressed, the menu walks through the sections by itself (about 45 seconds).
# Usage: powershell -ExecutionPolicy Bypass -File film.ps1 -Exe PAUSE.exe [-Lang ru|en] [-Out film.mp4]      needs ffmpeg
param([Parameter(Mandatory)][string]$Exe, [string]$Lang = 'ru', [string]$Out = 'film.mp4')
$Exe = (Resolve-Path $Exe).Path
$demo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\demo')).Path
$Out = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Out)
$i = New-Object System.Diagnostics.ProcessStartInfo 'ffmpeg', "-v error -y -f lavfi -i ddagrab=framerate=60:draw_mouse=0 -t 90 -vf hwdownload,format=bgra,format=yuv420p -c:v libx264 -preset ultrafast -crf 16 -movflags +faststart `"$Out`""
$i.UseShellExecute = $false; $i.RedirectStandardInput = $true
$rec = [System.Diagnostics.Process]::Start($i)
Start-Sleep -Milliseconds 800
if ($rec.HasExited) { throw 'ffmpeg could not film the screen' }
$app = Start-Process $Exe -ArgumentList '-film', "`"$demo`"", $Lang -PassThru
if (-not $app.WaitForExit(80000)) { $app.Kill() }
$rec.StandardInput.Write('q'); $rec.StandardInput.Close(); $rec.WaitForExit()
"$Out"
