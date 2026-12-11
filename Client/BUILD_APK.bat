@echo off
setlocal
cd /d "%~dp0"

echo ==============================================
echo   NXYZC - Build Android APK
echo ==============================================
echo.

REM ---- Set environment variables for Cocos Creator ----
set "JAVA_HOME=D:\android_sdk\jdk18"
set "ANDROID_HOME=D:\android_sdk"
set "ANDROID_SDK_ROOT=D:\android_sdk"
set "NDK_ROOT=D:\android_sdk\ndk\android-ndk-r23c"

echo JAVA_HOME: %JAVA_HOME%
echo ANDROID_HOME: %ANDROID_HOME%
echo NDK_ROOT: %NDK_ROOT%
echo.

REM ---- Step 1: Cocos Creator build (generate jsb-link project) ----
REM NOTE 1: Most params are read from local/builder.json (appABIs, keystore etc.) to avoid WIN32 invalid char issues (brackets [])
REM NOTE 2: Use "%~dp0." (add trailing dot) to prevent %~dp0's trailing backslash from escaping the closing quote!
set "PROJ_DIR=%~dp0"
echo [Step 1] Running Cocos Creator build (this step takes 5-15 minutes)...
"C:\ProgramData\cocos\editors\Creator\2.4.12\CocosCreator.exe" --path "%PROJ_DIR%." --build "platform=android;buildPath=build"
echo.

REM ---- Check if jsb-link was generated ----
set "JSB_LINK=%~dp0build\jsb-link"
if not exist "%JSB_LINK%" (
    echo !! ERROR: jsb-link directory not found: %JSB_LINK%
    echo !! Cocos Creator build may have failed. Please check editor logs.
    pause
    exit /b 1
)
echo [Step 1] Done. jsb-link generated.
echo.

REM ---- Step 2: Gradle assembleRelease ----
echo [Step 2] Running Gradle assembleRelease (this step takes 3-10 minutes)...
set "PROJ=%JSB_LINK%\frameworks\runtime-src\proj.android-studio"
cd /d "%PROJ%"
call gradlew.bat assembleRelease -x :libcocos2dx:extractReleaseAnnotations -x lint -x lintVitalRelease --no-daemon
if errorlevel 1 (
    echo.
    echo !! GRADLE BUILD FAILED. See error above.
    pause
    exit /b 1
)

REM ---- Find APK ----
set "APK_DIR=%PROJ%\app\build\outputs\apk\release"
for %%F in ("%APK_DIR%\*.apk") do (
    echo APK found: %%~nxF  size=%%~zF bytes
    echo Copying to project root...
    copy /Y "%%F" "%~dp0\NXYZC-release.apk" >nul
    echo APK saved to: %~dp0\NXYZC-release.apk
)

echo.
echo ==============================================
echo   BUILD SUCCESS!
echo ==============================================
pause
