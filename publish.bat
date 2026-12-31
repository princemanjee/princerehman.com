@echo off
rem ---------------------------------------------------------------------------
rem  publish.bat: put the latest site and blog live.
rem
rem  Double-click this file, or run it from a terminal in this folder.
rem  It pulls the latest from GitHub (so it has any posts added elsewhere and
rem  the newest publish script), then runs "npm run ship", which installs,
rem  builds, checks the blog, publishes to GitHub Pages and pushes main.
rem  Details: docs\deploy.md and scripts\ship.mjs
rem ---------------------------------------------------------------------------
setlocal
cd /d "%~dp0"

rem Never let git open an editor for a merge message.
set GIT_MERGE_AUTOEDIT=no

echo.
echo  Publishing princerehman.com
echo  ---------------------------
echo.

git pull --no-edit --no-rebase origin main
if errorlevel 1 goto failed

call npm run ship
if errorlevel 1 goto failed

goto done

:failed
echo.
echo  PUBLISH DID NOT FINISH.
echo  The lines above name the step that stopped and why. Nothing new went live
echo  unless a line above says "The site IS live".
echo.

:done
echo.
pause
endlocal
