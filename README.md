# Automated Blue-Green Deployment & Cloud Monitoring Platform

Production-ready, highly available Cloud Release Engineering platform featuring automated zero-downtime Blue/Green deployments, reverse proxy traffic switching, automated smoke testing, failure circuit-breaking, Prometheus/Grafana observability, and Infrastructure as Code.

---

## 🏗️ High-Level Cloud Architecture

```
                 [Internet / Client Traffic]
                             │
                             ▼
              [AWS Application Load Balancer / Nginx (Port 80/443)]
                             │
            ┌────────────────┴────────────────┐
            │ Active Ingress Route (Zero Downtime)
            ▼                                 ▼
   [Blue Environment: Port 8001]     [Green Environment: Port 8002]
        (Flask + Gunicorn)                (Flask + Gunicorn)
            │                                 │
            └────────────────┬────────────────┘
                             │
                             ▼
         [Prometheus & Grafana Observability / Nagios Monitoring]
```

---

## 🚀 Key Platform Components

1. **Application Layer (`/app`)**:
   - Python Flask production application serving `/health`, `/version`, and `/metrics` (Prometheus client).
   - Embedded fault injection endpoint (`/simulate-failure` and `/simulate-recovery`) for automated rollback testing.
   - Run via Gunicorn WSGI multi-worker architecture.

2. **Unified Dashboard & Control Gateway (`/gateway.py`)**:
   - Liquid glassmorphism, skeuomorphic switches, and real-time telemetry.
   - Dual-cluster health monitoring, live release audit trail, and instant traffic switcher.

3. **Infrastructure as Code (`/terraform`)**:
   - Modular AWS VPC with public/private subnets, Internet Gateway, and NAT Gateway.
   - Security groups with least privilege.
   - AWS ECR registry with automated image vulnerability scanning.
   - EC2 instance profiles and IAM least-privilege roles.
   - Validated against AWS Provider `~> 5.0`.

4. **Configuration Management (`/ansible`)**:
   - Automated server provisioning, Docker engine lifecycle, Nginx reverse proxy configuration, and dynamic traffic routing.

5. **CI/CD Automation (`Jenkinsfile`)**:
   - Complete 10-stage declarative pipeline: checkout, test, code quality, ECR image push, candidate deployment, smoke tests, traffic promotion, and automatic rollback on failure.

---

## ⚡ Deployment Instructions

### 1. Local Development / Simulation
```bash
# Start Blue, Green, and Unified Gateway
python server.py
# Access dashboard at: http://localhost:8000
```

### 2. Cloud Provisioning with Terraform
```bash
cd terraform/environments/dev
terraform init
terraform plan
# terraform apply (requires explicit cloud deployment approval)
```

### 3. Traffic Promotion & Verification
```bash
# Switch traffic to candidate environment
bash scripts/switch-traffic.sh green

# Run automated smoke test suite
bash scripts/smoke-test.sh green
```
