@echo off
setlocal
cd /d "%~dp0"
for /d %%J in ("..\.tools\jdk-21*") do set "JAVA_HOME=%%~fJ"
if not defined JAVA_HOME goto missing
"%JAVA_HOME%\bin\javac.exe" -version 2>&1 | findstr /b /c:"javac 21." >nul || goto missing
call mvnw.cmd %*
exit /b %errorlevel%
:missing
echo Set JAVA_HOME to JDK 21 or extract it under .tools\jdk-21...
exit /b 1
