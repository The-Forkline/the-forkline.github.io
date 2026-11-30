"""
GitHub Enterprise & Cloud Release Platform Database Manager.
Stores:
- User Profile & Settings
- Multi-Repository Registry (with default Blue & Green deployment repo)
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

    # Repositories table with complete per-project DevOps and Mesh configurations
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
            is_active_deployment INTEGER DEFAULT 0,
            ingress_port INTEGER DEFAULT 80,
            blue_port INTEGER DEFAULT 8001,
            green_port INTEGER DEFAULT 8002,
            active_target TEXT DEFAULT 'blue',
            jenkins_job TEXT DEFAULT 'blue-green-deployment',
            git_repo TEXT DEFAULT 'blue-and-green',
            grafana_uid TEXT DEFAULT 'blue-green-production',
            prometheus_job TEXT DEFAULT 'blue-app,green-app',
            cloud_host TEXT DEFAULT '100.58.212.217'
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

    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")
