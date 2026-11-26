@echo off
echo ========================================================
echo   Starting Wishluck AI Studio (Frontend + Backend)
echo ========================================================
echo Opening unified server on http://localhost:4000 ...
node --experimental-strip-types backend/src/index.ts
pause
