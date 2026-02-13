@echo off
REM Sistema de Gestión de Inventarios - Quick Start (Windows)
REM Este script abre la aplicación en el navegador predeterminado

echo.
echo ====================================
echo Sistema de Gestion de Inventarios
echo ====================================
echo.
echo Iniciando aplicacion...
echo.

REM Obtener la ruta del archivo index.html
set "CURRENT_DIR=%~dp0"
set "INDEX_FILE=%CURRENT_DIR%index.html"

REM Abrir en el navegador predeterminado
start "" "%INDEX_FILE%"

echo.
echo Aplicacion abierta en tu navegador
echo.
echo Credenciales de prueba:
echo =======================
echo.
echo ADMIN:
echo   Usuario: admin
echo   Contrasena: admin
echo.
echo EMPLEADO:
echo   Usuario: empleado
echo   Contrasena: empleado
echo.
echo Documentacion disponible:
echo =========================
echo - README.md - Guia general
echo - GUIA_CRUD.md - Detalles tecnico
echo - EJEMPLOS_PRACTICOS.md - Casos de uso
echo.
pause
