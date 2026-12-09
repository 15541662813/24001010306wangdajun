' 姓名：【王大军】 | 学号：【24001010306】 |
' 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
' 说明：开机自启时隐藏窗口启动后端服务（端口 9306）
Option Explicit
Dim wang_fso, wang_shell, wang_root
Set wang_fso = CreateObject("Scripting.FileSystemObject")
Set wang_shell = CreateObject("WScript.Shell")
wang_root = wang_fso.GetParentFolderName(WScript.ScriptFullName)
wang_shell.CurrentDirectory = wang_root & "\backend"
wang_shell.Run """D:\wangyeshejilianxi\node.exe"" server.js", 0, False
