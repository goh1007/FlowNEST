@echo off
cd /d "%~dp0"
call npm.cmd run preview -- --port 4174
