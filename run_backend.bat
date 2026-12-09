:: 姓名：【王大军】 | 学号：【24001010306】 |
:: 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
@echo off
cd /d "%~dp0backend"
start "" /min cmd /c "timeout /t 3 >nul && start "" http://localhost:9306"
"D:\wangyeshejilianxi\node.exe" server.js
pause
