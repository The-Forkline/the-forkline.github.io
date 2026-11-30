# Microservices API Mesh
Production-grade microservices gateway with dynamic canary traffic routing and telemetry.

## Architecture
- **Ingress Port**: 8082
- **Blue Cluster**: `http://localhost:8082` (Stable v1)
- **Green Cluster**: `http://localhost:8083` (Candidate v2)
- **Prometheus Scraper**: `cadvisor`, `node-exporter`
- **CI/CD Pipeline**: Jenkins `microservices-pipeline`

## Deployment
```bash
docker-compose -f docker-compose.mesh.yml up -d
```
