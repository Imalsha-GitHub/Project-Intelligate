@echo off
echo 🔧 Fixing Project Intelligate TypeScript Issues...

REM Navigate to frontend directory
cd frontend

REM Clear node modules and reinstall (force clean install)
echo 📦 Clearing and reinstalling dependencies...
rmdir /s /q node_modules 2>nul
del package-lock.json 2>nul
npm install

REM Clear TypeScript cache
echo 🧹 Clearing TypeScript cache...
del .tsbuildinfo 2>nul

REM Restart TypeScript in VS Code
echo 🔄 Please restart VS Code or run 'TypeScript: Reload Projects' from Command Palette

echo ✅ Setup complete!
echo.
echo If TypeScript errors persist in VS Code:
echo 1. Press Ctrl+Shift+P
echo 2. Type 'TypeScript: Reload Projects'
echo 3. Press Enter
echo.
echo Or restart VS Code entirely.

pause
