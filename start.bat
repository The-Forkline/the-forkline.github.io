@echo off
REM ===========================================================================
REM Self-Contained Deployment & Startup Script for Cloud Release Platform
REM Starts Blue (8001), Green (8002), and the Gateway / AI Dashboard (8000)
REM without requiring external servers or manual daemon orchestration.
REM ===========================================================================

echo ========================================================================
echo   Starting Cloud Release Platform (Zero-Dependency Local Engine)
echo ========================================================================
echo.

python -m pip install -r app/requirements.txt >nul 2>&1

echo Starting Blue Cluster on http://localhost:8001 ...
echo Starting Green Cluster on http://localhost:8002 ...
echo Starting Gateway & AI Dashboard on http://localhost:8000 ...
echo.
echo Press CTRL+C at any time to terminate all clusters.
echo.

python server.py
