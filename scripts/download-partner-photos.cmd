@echo off
setlocal
set "OUT=%USERPROFILE%\Downloads\kickboxing-partners"
if not exist "%OUT%" mkdir "%OUT%"
set "FAILED=0"
curl.exe --fail --location --max-time 40 --retry 1 --output "%OUT%\konovalov.jpg.tmp" "https://madeinkhakassia.ru/img/vokonovalov.jpg"
if errorlevel 1 (
  set "FAILED=1"
  del /q "%OUT%\konovalov.jpg.tmp" 2>nul
  echo Failed: konovalov.jpg
) else (
  move /y "%OUT%\konovalov.jpg.tmp" "%OUT%\konovalov.jpg" >nul
)
curl.exe --fail --location --max-time 40 --retry 1 --output "%OUT%\lemin.jpg.tmp" "https://asdg.ru/upload/medialibrary/0ee/0ee664f697d6a278317967e877d27e27.jpg"
if errorlevel 1 (
  set "FAILED=1"
  del /q "%OUT%\lemin.jpg.tmp" 2>nul
  echo Failed: lemin.jpg
) else (
  move /y "%OUT%\lemin.jpg.tmp" "%OUT%\lemin.jpg" >nul
)
curl.exe --fail --location --max-time 40 --retry 1 --output "%OUT%\zhukov.jpg.tmp" "https://vs19.ru/media/2024/02/zhukov-aleksandr-arkadevich.jpg"
if errorlevel 1 (
  set "FAILED=1"
  del /q "%OUT%\zhukov.jpg.tmp" 2>nul
  echo Failed: zhukov.jpg
) else (
  move /y "%OUT%\zhukov.jpg.tmp" "%OUT%\zhukov.jpg" >nul
)
curl.exe --fail --location --max-time 40 --retry 1 --output "%OUT%\pfau.jpg.tmp" "https://fondnvv.com/thumb/2/vd1kqJkXk8Fzi9xRDhbixg/580c/d/pfau2.jpg"
if errorlevel 1 (
  set "FAILED=1"
  del /q "%OUT%\pfau.jpg.tmp" 2>nul
  echo Failed: pfau.jpg
) else (
  move /y "%OUT%\pfau.jpg.tmp" "%OUT%\pfau.jpg" >nul
)
echo Photos folder: "%OUT%"
if "%FAILED%"=="1" echo Some downloads failed. See sources in PATCH-PARTNERS.txt.
explorer "%OUT%"
exit /b %FAILED%
