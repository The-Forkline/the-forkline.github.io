"""
GitHub Enterprise & Cloud Release Platform Database Manager.
Stores:
- User Profile & Settings
- Multi-Repository Registry (with default Cloud Release Platform repo)
- Issues & Issue comments
- Pull Requests & Reviews
- GitHub Actions CI/CD Runs
- Releases & Deployment History
"""

import os
import sqlite3
from datetime import datetime, timezone

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "platform.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # User Profile table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS profile (
            id INTEGER PRIMARY KEY,
            username TEXT,
            display_name TEXT,
            email TEXT,
            bio TEXT,
            company TEXT,
            location TEXT,
            avatar_url TEXT,
            ssh_key TEXT
        )
    """)

    # Repositories table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS repositories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE,
            description TEXT,
            visibility TEXT DEFAULT 'public',
            default_branch TEXT DEFAULT 'main',
            stars INTEGER DEFAULT 12,
            forks INTEGER DEFAULT 3,
            created_at TEXT,
            is_active_deployment INTEGER DEFAULT 0
        )
    """)

    # Issues table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS issues (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            repo_name TEXT,
            title TEXT,
            body TEXT,
            author TEXT,
            status TEXT DEFAULT 'open',
            created_at TEXT
        )
    """)

    # Pull Requests table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS pull_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            repo_name TEXT,
            title TEXT,
            body TEXT,
            author TEXT,
            source_branch TEXT,
            target_branch TEXT,
            status TEXT DEFAULT 'open',
            created_at TEXT
        )
    """)

    # Workflows / Actions table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS workflow_runs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            repo_name TEXT,
            name TEXT,
            event TEXT,
            branch TEXT,
            commit_sha TEXT,
            status TEXT,
            conclusion TEXT,
            duration TEXT,
            created_at TEXT
        )
    """)

    # Releases table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS releases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            repo_name TEXT,
            tag TEXT,
            title TEXT,
            target_cluster TEXT,
            version TEXT,
            notes TEXT,
            status TEXT,
            created_at TEXT
        )
    """)

    # Seed Default Profile if empty
    cursor.execute("SELECT COUNT(*) as count FROM profile")
    if cursor.fetchone()["count"] == 0:
        cursor.execute("""
            INSERT INTO profile (id, username, display_name, email, bio, company, location, avatar_url, ssh_key)
            VALUES (1, 'ramlokesh05', 'Ram Lokesh', 'karrilokesh2006@gmail.com', 'Senior Cloud & DevOps Engineer | Kubernetes, Terraform, AI Ops', 'Cloud Engineering Corp', 'San Francisco / Remote', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80', 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI... devops-key')
        """)

    # Seed Repositories if empty
    cursor.execute("SELECT COUNT(*) as count FROM repositories")
    if cursor.fetchone()["count"] == 0:
        now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        cursor.executemany("""
            INSERT INTO repositories (name, description, visibility, default_branch, stars, forks, created_at, is_active_deployment)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, [
            ("cloud-release-platform", "Production Automated Blue/Green Deployment, AWS Terraform, Nginx and AI Pilot", "public", "main", 48, 14, now, 1),
            ("aws-infrastructure-iac", "Reusable Terraform modules for AWS VPC, Multi-AZ subnets, and ECR clusters", "public", "main", 19, 5, now, 0),
            ("microservices-telemetry", "Prometheus exporter mesh & Grafana observability manifests", "private", "main", 7, 2, now, 0)
        ])

    # Seed Sample Issue
    cursor.execute("SELECT COUNT(*) as count FROM issues")
    if cursor.fetchone()["count"] == 0:
        cursor.execute("""
            INSERT INTO issues (repo_name, title, body, author, status, created_at)
            VALUES ('cloud-release-platform', 'Support Canary traffic splitting 90/10 alongside Blue/Green', 'Implement progressive traffic routing via Nginx split clients module.', 'ramlokesh05', 'open', '2 hours ago')
        """)

    # Seed Sample PR
    cursor.execute("SELECT COUNT(*) as count FROM pull_requests")
    if cursor.fetchone()["count"] == 0:
        cursor.execute("""
            INSERT INTO pull_requests (repo_name, title, body, author, source_branch, target_branch, status, created_at)
            VALUES ('cloud-release-platform', 'feat: Candidate v2.0.0 Green Cluster validation', 'Upgrades Gunicorn WSGI workers and adds enhanced health check metrics.', 'ramlokesh05', 'develop', 'main', 'open', '30 minutes ago')
        """)

    # Seed Sample Workflow Run
    cursor.execute("SELECT COUNT(*) as count FROM workflow_runs")
    if cursor.fetchone()["count"] == 0:
        cursor.execute("""
            INSERT INTO workflow_runs (repo_name, name, event, branch, commit_sha, status, conclusion, duration, created_at)
            VALUES ('cloud-release-platform', 'Cloud Blue-Green CI/CD & AI Guardrail Pipeline', 'push', 'main', 'e41e7a7', 'completed', 'success', '42s', 'Just now')
        """)

    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")
