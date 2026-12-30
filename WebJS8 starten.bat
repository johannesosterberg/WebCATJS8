@echo off
rem Doppelklick startet WebJS8 unter Windows. Braucht Python 3 von python.org.
cd /d "%~dp0"
py -3 server.py || python server.py
pause
