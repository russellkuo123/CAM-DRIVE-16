@echo off
start "" http://localhost:8080/
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8080
