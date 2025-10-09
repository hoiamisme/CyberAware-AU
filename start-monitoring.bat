@echo off
echo Starting CyberAware LMS Monitoring Stack...
echo.

cd /d "%~dp0monitoring"

echo Starting Prometheus and Grafana...
docker-compose -f docker-compose.monitoring.yml up -d

echo.
echo Monitoring Stack Started!
echo.
echo Services:
echo - Prometheus: http://localhost:9090
echo - Grafana: http://localhost:3001 (admin/cyberaware2025)
echo - Node Exporter: http://localhost:9100
echo - Redis Exporter: http://localhost:9121
echo.
echo To stop the monitoring stack, run: docker-compose -f monitoring/docker-compose.monitoring.yml down
echo.
pause