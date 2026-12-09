@echo off
rem 姓名：【王大军】 | 学号：【24001010306】 |
rem 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
title Wang Music Backend (Port 9306)
cd /d "%~dp0backend"
node server.js
echo.
echo Server stopped. Press any key to close this window.
pause
