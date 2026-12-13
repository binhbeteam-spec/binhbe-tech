@echo off
cd /d "%~dp0"
echo === Kiem tra lint, typecheck va build ===
call npm run check || (echo Loi kiem tra code, DUNG deploy. & pause & exit /b 1)
set /p MSG=Noi dung cap nhat (Enter = "update"):
if "%MSG%"=="" set MSG=update
git add -A
git commit -m "%MSG%"
git push origin main || (echo Push that bai. & pause & exit /b 1)
echo.
echo Da day len GitHub.
pause
