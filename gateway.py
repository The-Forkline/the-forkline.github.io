"""
Master Unified DevOps, GitHub & Cloud Release Platform Gateway.
All tools embedded directly into ONE unified, integrated application interface:
- GitHub Core (Repositories, Code Browser, In-Browser Editor, Commits, Pull Requests, Issues)
- Blue/Green Live Deployment Controller (Traffic Switcher, Automated Rollback, Chaos Injection)
- Real-Time HTML / CSS / JS Live Project Preview Sandbox (run any web project in an iframe)
- Integrated DevOps Tooling Grid (Embedded Grafana, Prometheus, Jenkins, Gitea)
- Health & System Telemetry Monitors
"""

import os
import sys
import subprocess
import requests
from datetime import datetime, timezone
from flask import Flask, request, jsonify, render_template_string, send_from_directory, Response

from models import init_db, get_db
from ai_agent.agent import AutonomousDevOpsAgent

init_db()

app = Flask(__name__)
ai_agent = AutonomousDevOpsAgent()

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
PREVIEW_DIR = os.path.join(BASE_DIR, "storage", "previews")

active_target = "blue"
BLUE_URL = "http://127.0.0.1:8001"
GREEN_URL = "http://127.0.0.1:8002"

active_repo = "cloud-release-platform"

# =============================================================================
# Master Unified Portal Template
# =============================================================================
MASTER_TEMPLATE = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Quantum DevOps Fabric | Unified Cloud & GitHub Platform</title>
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <!-- FontAwesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">

    <style>
        :root {
            --bg-deep: #07090e;
            --sidebar-bg: rgba(12, 17, 27, 0.90);
            --card-glass: rgba(18, 24, 38, 0.70);
            --glass-border: rgba(255, 255, 255, 0.08);
            --glass-border-highlight: rgba(255, 255, 255, 0.18);
            --blue-gradient: linear-gradient(135deg, #00d2ff 0%, #0066ff 100%);
            --green-gradient: linear-gradient(135deg, #00ffa3 0%, #00b074 100%);
            --purple-gradient: linear-gradient(135deg, #a855f7 0%, #6366f1 100%);
            --orange-gradient: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
            --text-main: #f0f4fc;
            --text-muted: #8a99b5;
            --skeuo-shadow: 0 20px 45px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.12);
            --skeuo-btn: 0 8px 20px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.3);
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'Plus Jakarta Sans', sans-serif;
            background: radial-gradient(circle at 12% 12%, #151d30 0%, #080a10 50%, #030508 100%);
            min-height: 100vh;
            color: var(--text-main);
            display: flex;
            overflow-x: hidden;
        }

        /* Sidebar Navigation */
        .sidebar {
            width: 270px;
            height: 100vh;
            position: fixed;
            top: 0; left: 0;
            background: var(--sidebar-bg);
            backdrop-filter: blur(35px);
            border-right: 1px solid var(--glass-border);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 24px 16px;
            z-index: 300;
        }

        .sidebar-brand {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 0 12px 20px;
            border-bottom: 1px solid var(--glass-border);
        }

        .brand-icon {
            width: 44px; height: 44px;
            border-radius: 12px;
            background: var(--blue-gradient);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            color: #fff;
            box-shadow: 0 0 25px rgba(0, 136, 255, 0.4);
        }

        .brand-text h2 {
            font-size: 16px;
            font-weight: 800;
        }

        .brand-text span {
            font-size: 10px;
            font-weight: 700;
            color: #00ffaa;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .nav-group {
            display: flex;
            flex-direction: column;
            gap: 4px;
            margin-top: 14px;
            max-height: calc(100vh - 220px);
            overflow-y: auto;
        }

        .nav-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 11px 14px;
            border-radius: 12px;
            color: var(--text-muted);
            text-decoration: none;
            font-size: 13px;
            font-weight: 600;
            transition: all 0.25s ease;
            cursor: pointer;
        }

        .nav-item:hover {
            color: #fff;
            background: rgba(255, 255, 255, 0.05);
        }

        .nav-item.active {
            color: #fff;
            background: rgba(0, 255, 170, 0.12);
            border: 1px solid rgba(0, 255, 170, 0.3);
            box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.15);
        }

        .nav-item.active i { color: #00ffaa; }

        .nav-pill-badge {
            font-size: 10px;
            padding: 2px 7px;
            border-radius: 8px;
            background: rgba(255, 255, 255, 0.1);
        }

        .sidebar-user {
            padding: 14px;
            border-radius: 16px;
            background: rgba(10, 14, 22, 0.7);
            border: 1px solid var(--glass-border);
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
        }

        .user-avatar-mini {
            width: 36px; height: 36px;
            border-radius: 10px;
            object-fit: cover;
        }

        /* Main Workspace Content Area */
        .main-content {
            margin-left: 270px;
            flex: 1;
            padding: 24px 36px;
            position: relative;
            z-index: 1;
            max-width: calc(100vw - 270px);
        }

        /* Top Bar */
        .top-navbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
            background: var(--card-glass);
            backdrop-filter: blur(28px);
            border: 1px solid var(--glass-border);
            border-radius: 18px;
            padding: 12px 24px;
            box-shadow: var(--skeuo-shadow);
        }

        .active-repo-badge {
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 13px;
            font-weight: 700;
        }

        .active-repo-badge select {
            background: rgba(10, 14, 22, 0.8);
            border: 1px solid var(--glass-border-highlight);
            color: #5bb4ff;
            padding: 6px 14px;
            border-radius: 10px;
            font-family: inherit;
            font-size: 13px;
            font-weight: 700;
            outline: none;
            cursor: pointer;
        }

        .btn-skeuo {
            padding: 9px 16px;
            border-radius: 12px;
            border: 1px solid var(--glass-border-highlight);
            font-family: inherit;
            font-size: 12px;
            font-weight: 700;
            color: #fff;
            cursor: pointer;
            box-shadow: var(--skeuo-btn);
            display: inline-flex;
            align-items: center;
            gap: 8px;
            transition: all 0.25s ease;
            text-decoration: none;
        }

        .btn-green { background: var(--green-gradient); color: #07090e; }
        .btn-blue { background: var(--blue-gradient); }
        .btn-purple { background: var(--purple-gradient); }
        .btn-dark { background: rgba(255, 255, 255, 0.05); }

        .btn-skeuo:hover { transform: translateY(-2px); }

        /* Views */
        .view-section { display: none; }
        .view-section.active-view { display: block; }

        .glass-card {
            background: var(--card-glass);
            backdrop-filter: blur(28px);
            border: 1px solid var(--glass-border);
            border-radius: 22px;
            padding: 26px;
            box-shadow: var(--skeuo-shadow);
            margin-bottom: 24px;
        }

        /* Tables */
        .custom-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
        }

        .custom-table th {
            text-align: left;
            padding: 12px 14px;
            color: var(--text-muted);
            font-size: 11px;
            text-transform: uppercase;
            border-bottom: 1px solid var(--glass-border);
        }

        .custom-table td {
            padding: 12px 14px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.03);
        }

        .custom-table tr:hover td { background: rgba(255, 255, 255, 0.02); }

        /* Embedded Tool Frames */
        .embedded-frame {
            width: 100%;
            height: 720px;
            border: 1px solid var(--glass-border);
            border-radius: 16px;
            background: #fff;
        }

        /* Live Web Sandbox */
        .preview-sandbox {
            width: 100%;
            height: 580px;
            border: 1px solid var(--glass-border);
            border-radius: 16px;
            background: #fff;
        }

        .toast {
            position: fixed;
            bottom: 30px; right: 30px;
            background: rgba(18, 24, 38, 0.95);
            backdrop-filter: blur(20px);
            border: 1px solid var(--glass-border-highlight);
            border-radius: 16px;
            padding: 14px 22px;
            color: #fff;
            font-size: 13px;
            font-weight: 600;
            transform: translateY(100px);
            opacity: 0;
            transition: all 0.3s ease;
            z-index: 999;
        }
        .toast.show {
            transform: translateY(0);
            opacity: 1;
        }
    </style>
</head>
<body>
    <!-- Sidebar -->
    <aside class="sidebar">
        <div>
            <div class="sidebar-brand">
                <div class="brand-icon"><i class="fa-brands fa-github"></i></div>
                <div class="brand-text">
                    <h2>DevOps Cloud</h2>
                    <span>Unified Engine</span>
                </div>
            </div>

            <nav class="nav-group">
                <div style="font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; padding: 10px 14px 4px;">Platform Core</div>
                <a class="nav-item active" onclick="showView('home', this)">
                    <div><i class="fa-solid fa-house" style="margin-right: 10px;"></i> Overview Feed</div>
                </a>
                <a class="nav-item" onclick="showView('repositories', this)">
                    <div><i class="fa-solid fa-book-bookmark" style="margin-right: 10px;"></i> Repositories</div>
                    <span class="nav-pill-badge" id="nav-repo-count">3</span>
                </a>
                <a class="nav-item" onclick="showView('code', this)">
                    <div><i class="fa-solid fa-code" style="margin-right: 10px;"></i> Code & Editor</div>
                </a>
                <a class="nav-item" onclick="showView('livepreview', this)">
                    <div><i class="fa-solid fa-laptop-code" style="margin-right: 10px;"></i> HTML/CSS Preview</div>
                    <span class="nav-pill-badge" style="background: rgba(0, 255, 170, 0.2); color: #00ffaa;">SANDBOX</span>
                </a>

                <div style="font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; padding: 14px 14px 4px;">DevOps & Release</div>
                <a class="nav-item" onclick="showView('bluegreen', this)">
                    <div><i class="fa-solid fa-cubes" style="margin-right: 10px;"></i> Blue/Green Live</div>
                    <span class="nav-pill-badge" style="background: rgba(0, 136, 255, 0.2); color: #62b5ff;">ACTIVE</span>
                </a>
                <a class="nav-item" onclick="showView('tool-gitea', this)">
                    <div><i class="fa-brands fa-git-alt" style="margin-right: 10px; color: #f97316;"></i> Git Server (3001)</div>
                </a>
                <a class="nav-item" onclick="showView('tool-jenkins', this)">
                    <div><i class="fa-brands fa-jenkins" style="margin-right: 10px; color: #ef4444;"></i> Jenkins CI/CD</div>
                </a>
                <a class="nav-item" onclick="showView('tool-grafana', this)">
                    <div><i class="fa-solid fa-chart-line" style="margin-right: 10px; color: #f59e0b;"></i> Grafana Metrics</div>
                </a>
                <a class="nav-item" onclick="showView('tool-prometheus', this)">
                    <div><i class="fa-solid fa-fire" style="margin-right: 10px; color: #ea580c;"></i> Prometheus Targets</div>
                </a>

                <div style="font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; padding: 14px 14px 4px;">Account</div>
                <a class="nav-item" onclick="showView('profile', this)">
                    <div><i class="fa-regular fa-user" style="margin-right: 10px;"></i> Profile</div>
                </a>
                <a class="nav-item" onclick="showView('settings', this)">
                    <div><i class="fa-solid fa-gear" style="margin-right: 10px;"></i> Settings</div>
                </a>
            </nav>
        </div>

        <div class="sidebar-user" onclick="showView('profile', null)">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80" class="user-avatar-mini" alt="avatar">
            <div style="overflow: hidden;">
                <strong style="font-size: 12px; color: #fff; display: block; text-overflow: ellipsis; white-space: nowrap;">Ram Lokesh</strong>
                <span style="font-size: 11px; color: var(--text-muted);">@ramlokesh05</span>
            </div>
        </div>
    </aside>

    <!-- Main Workspace -->
    <main class="main-content">
        <!-- Top Ingress Navbar -->
        <header class="top-navbar">
            <div class="active-repo-badge">
                <i class="fa-solid fa-layer-group" style="color: #00ffaa;"></i>
                <span>Active Target Repo:</span>
                <select id="repo-select-box" onchange="switchRepo(this.value)">
                    <!-- Populated dynamically -->
                </select>
            </div>

            <div style="display: flex; gap: 10px; align-items: center;">
                <button class="btn-skeuo btn-blue" onclick="showView('newrepo', null)">
                    <i class="fa-solid fa-plus"></i> New Repo
                </button>
                <button class="btn-skeuo btn-green" onclick="showView('bluegreen', null)">
                    <i class="fa-solid fa-bolt"></i> Nginx Ingress: <strong id="top-ingress-env">BLUE (80)</strong>
                </button>
            </div>
        </header>

        <!-- ================================================================= -->
        <!-- VIEW 1: HOME FEED OVERVIEW -->
        <!-- ================================================================= -->
        <div id="view-home" class="view-section active-view">
            <div class="glass-card" style="background: linear-gradient(135deg, rgba(0, 119, 255, 0.15) 0%, rgba(0, 255, 170, 0.15) 100%), var(--card-glass);">
                <h1 style="font-size: 26px; font-weight: 800; margin-bottom: 8px;">Single Unified Cloud Release & DevOps Fabric</h1>
                <p style="color: var(--text-muted); font-size: 14px; line-height: 1.6; max-width: 800px;">
                    All tools connected into one workspace: Real-time Git server, Blue/Green reverse proxy traffic switching, Prometheus metrics collection, Grafana dashboards, Jenkins CI/CD, and live HTML/CSS/JS sandbox execution.
                </p>
            </div>

            <!-- Stats Ribbon -->
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; margin-bottom: 24px;">
                <div class="glass-card" style="padding: 18px;">
                    <div style="font-size: 11px; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Ingress Status</div>
                    <div style="font-size: 24px; font-weight: 800; color: #00ffaa; margin-top: 4px;" id="stat-active-ingress">BLUE (Port 80)</div>
                </div>
                <div class="glass-card" style="padding: 18px;">
                    <div style="font-size: 11px; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Live Git Server</div>
                    <div style="font-size: 24px; font-weight: 800; color: #5bb4ff; margin-top: 4px;">ACTIVE (3001)</div>
                </div>
                <div class="glass-card" style="padding: 18px;">
                    <div style="font-size: 11px; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Monitoring Mesh</div>
                    <div style="font-size: 24px; font-weight: 800; color: #f59e0b; margin-top: 4px;">PROMETHEUS (9090)</div>
                </div>
                <div class="glass-card" style="padding: 18px;">
                    <div style="font-size: 11px; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Dashboards</div>
                    <div style="font-size: 24px; font-weight: 800; color: #a855f7; margin-top: 4px;">GRAFANA (3000)</div>
                </div>
            </div>

            <!-- Unified Quick Links Grid -->
            <div class="glass-card">
                <h3 style="margin-bottom: 16px; font-size: 17px;"><i class="fa-solid fa-toolbox"></i> Integrated Tools Hub</h3>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
                    <div style="background: rgba(10, 14, 22, 0.7); border: 1px solid var(--glass-border); border-radius: 16px; padding: 18px; cursor: pointer;" onclick="showView('tool-gitea', null)">
                        <div style="font-size: 18px; color: #f97316; margin-bottom: 8px;"><i class="fa-brands fa-git-alt"></i> Self-Hosted Git Server</div>
                        <p style="font-size: 12px; color: var(--text-muted);">Real Git HTTP/SSH server. Store projects, clone, push, pull.</p>
                    </div>
                    <div style="background: rgba(10, 14, 22, 0.7); border: 1px solid var(--glass-border); border-radius: 16px; padding: 18px; cursor: pointer;" onclick="showView('tool-grafana', null)">
                        <div style="font-size: 18px; color: #f59e0b; margin-bottom: 8px;"><i class="fa-solid fa-chart-line"></i> Grafana Monitoring</div>
                        <p style="font-size: 12px; color: var(--text-muted);">Real-time CPU, memory, request latency, and container metrics.</p>
                    </div>
                    <div style="background: rgba(10, 14, 22, 0.7); border: 1px solid var(--glass-border); border-radius: 16px; padding: 18px; cursor: pointer;" onclick="showView('tool-jenkins', null)">
                        <div style="font-size: 18px; color: #ef4444; margin-bottom: 8px;"><i class="fa-brands fa-jenkins"></i> Jenkins Automation</div>
                        <p style="font-size: 12px; color: var(--text-muted);">Declarative CI/CD pipeline server running on port 8085.</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 2: HTML / CSS / JS LIVE PROJECT PREVIEW -->
        <!-- ================================================================= -->
        <div id="view-livepreview" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <div>
                        <h2>HTML / CSS / JS Live Sandbox Preview</h2>
                        <span style="font-size: 12px; color: var(--text-muted);">Instant live rendering of front-end projects without separate servers</span>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn-skeuo btn-green" onclick="refreshPreview()"><i class="fa-solid fa-rotate-right"></i> Reload Sandbox</button>
                        <a href="/preview/sample-web/index.html" target="_blank" class="btn-skeuo btn-blue"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Tab</a>
                    </div>
                </div>

                <!-- Live Iframe Sandbox -->
                <iframe id="sandbox-frame" src="/preview/sample-web/index.html" class="preview-sandbox"></iframe>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 3: BLUE/GREEN LIVE INGRESS CONTROLLER -->
        <!-- ================================================================= -->
        <div id="view-bluegreen" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <div>
                        <h2>Live Blue / Green Traffic Ingress Controller</h2>
                        <p style="color: var(--text-muted); font-size: 13px;">Nginx reverse proxy actively switching live packets on Port 80</p>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn-skeuo btn-blue" onclick="switchTraffic('blue')">Route to Blue (8001)</button>
                        <button class="btn-skeuo btn-green" onclick="switchTraffic('green')">Route to Green (8002)</button>
                        <button class="btn-skeuo" style="background: rgba(255,91,121,0.2); border-color: rgba(255,91,121,0.4); color: #ff5b79;" onclick="toggleChaosFailure()">Inject Chaos Failure</button>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
                    <div style="background: rgba(10, 14, 22, 0.7); border: 1px solid rgba(0, 136, 255, 0.4); border-radius: 18px; padding: 22px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <h3 style="color: #62b5ff;"><i class="fa-solid fa-cube"></i> Blue Cluster (Port 8001)</h3>
                            <span id="bg-blue-tag" style="font-size: 11px; padding: 4px 10px; border-radius: 20px; background: rgba(0, 136, 255, 0.2); color: #62b5ff; font-weight: 700;">ACTIVE INGRESS</span>
                        </div>
                        <div style="font-size: 13px; line-height: 2;">
                            <div>Container: <strong>app-blue</strong></div>
                            <div>Health: <strong id="bg-blue-health" style="color: #00ffaa;">200 OK</strong></div>
                            <div>Uptime: <span id="bg-blue-uptime">--</span></div>
                            <div>Direct Access: <a href="http://localhost:8001" target="_blank" style="color: #62b5ff;">http://localhost:8001</a></div>
                        </div>
                    </div>

                    <div style="background: rgba(10, 14, 22, 0.7); border: 1px solid rgba(0, 230, 153, 0.4); border-radius: 18px; padding: 22px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <h3 style="color: #00ffaa;"><i class="fa-solid fa-cubes"></i> Green Cluster (Port 8002)</h3>
                            <span id="bg-green-tag" style="font-size: 11px; padding: 4px 10px; border-radius: 20px; background: rgba(255, 255, 255, 0.08); color: var(--text-muted); font-weight: 700;">STANDBY</span>
                        </div>
                        <div style="font-size: 13px; line-height: 2;">
                            <div>Container: <strong>app-green</strong></div>
                            <div>Health: <strong id="bg-green-health" style="color: #00ffaa;">200 OK</strong></div>
                            <div>Uptime: <span id="bg-green-uptime">--</span></div>
                            <div>Direct Access: <a href="http://localhost:8002" target="_blank" style="color: #00ffaa;">http://localhost:8002</a></div>
                        </div>
                    </div>
                </div>

                <!-- Autonomous AI Copilot -->
                <div style="background: rgba(10, 14, 22, 0.85); border: 1px solid var(--glass-border); border-radius: 18px; padding: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                        <h4 style="color: #a855f7;"><i class="fa-solid fa-brain"></i> Autonomous DevOps AI Pilot</h4>
                        <span style="font-size: 11px; color: #00ffaa;"><i class="fa-solid fa-shield-halved"></i> Auto Self-Healing Guardrail Active</span>
                    </div>
                    <div id="ai-chat-thread" style="height: 150px; overflow-y: auto; background: #080b11; border-radius: 12px; padding: 12px; margin-bottom: 12px; font-size: 13px; display: flex; flex-direction: column; gap: 8px;">
                        <div style="padding: 8px 12px; border-radius: 10px; background: rgba(168,85,247,0.15); border: 1px solid rgba(168,85,247,0.3); color: #e9d5ff; max-width: 85%;">
                            Autonomous AI Pilot active. You can request traffic promotion, health telemetry, or chaos test evaluation!
                        </div>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <input type="text" id="ai-chat-input" class="form-control" style="background: #080b11; border: 1px solid var(--glass-border-highlight); color: #fff; padding: 10px 14px; border-radius: 10px; font-size: 13px;" placeholder="Ask AI Copilot: 'switch traffic', 'simulate failure', 'status'..." onkeydown="if(event.key==='Enter') sendAiMessage()">
                        <button class="btn-skeuo btn-purple" onclick="sendAiMessage()"><i class="fa-solid fa-paper-plane"></i></button>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 4: REPOSITORIES -->
        <!-- ================================================================= -->
        <div id="view-repositories" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h2>Repositories</h2>
                    <button class="btn-skeuo btn-green" onclick="showView('newrepo', null)"><i class="fa-solid fa-plus"></i> New Repository</button>
                </div>
                <div id="repo-cards-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 18px;">
                    <!-- Populated dynamically -->
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 5: CREATE NEW REPOSITORY -->
        <!-- ================================================================= -->
        <div id="view-newrepo" class="view-section">
            <div class="glass-card" style="max-width: 650px; margin: 0 auto;">
                <h2 style="margin-bottom: 6px;">Create a new repository</h2>
                <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 20px;">Stores real project files locally in your Git workspace.</p>
                <form onsubmit="createNewRepository(event)">
                    <div style="margin-bottom: 16px;">
                        <label style="display: block; font-size: 12px; font-weight: 700; color: var(--text-muted); margin-bottom: 6px;">Repository Name</label>
                        <input type="text" id="new-repo-name" style="width: 100%; background: #080b11; border: 1px solid var(--glass-border-highlight); border-radius: 10px; padding: 10px 14px; color: #fff; outline: none;" required placeholder="e.g. quantum-api">
                    </div>
                    <div style="margin-bottom: 16px;">
                        <label style="display: block; font-size: 12px; font-weight: 700; color: var(--text-muted); margin-bottom: 6px;">Description</label>
                        <input type="text" id="new-repo-desc" style="width: 100%; background: #080b11; border: 1px solid var(--glass-border-highlight); border-radius: 10px; padding: 10px 14px; color: #fff; outline: none;" placeholder="Project summary">
                    </div>
                    <div style="display: flex; gap: 10px; margin-top: 20px;">
                        <button type="submit" class="btn-skeuo btn-green">Create Repository</button>
                        <button type="button" class="btn-skeuo btn-dark" onclick="showView('repositories', null)">Cancel</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 6: CODE EXPLORER & EDITOR -->
        <!-- ================================================================= -->
        <div id="view-code" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <div><strong style="color: #5bb4ff;"><i class="fa-solid fa-code-branch"></i> main</strong> <span style="color: var(--text-muted); font-size: 12px;">/ root</span></div>
                </div>
                <table class="custom-table">
                    <thead>
                        <tr>
                            <th>File Name</th>
                            <th>Type</th>
                            <th>Size / Details</th>
                        </tr>
                    </thead>
                    <tbody id="code-file-table-body">
                        <!-- Populated dynamically -->
                    </tbody>
                </table>

                <div id="code-editor-box" style="margin-top: 24px; display: none;">
                    <div style="background: rgba(10, 14, 22, 0.95); border: 1px solid var(--glass-border); border-radius: 16px 16px 0 0; padding: 12px 18px; display: flex; justify-content: space-between; align-items: center;">
                        <strong id="editor-title" style="color: #fff; font-family: 'JetBrains Mono';">file.txt</strong>
                        <div style="display: flex; gap: 8px;">
                            <button class="btn-skeuo btn-green" onclick="saveActiveFile()"><i class="fa-solid fa-floppy-disk"></i> Commit Changes</button>
                            <button class="btn-skeuo btn-dark" onclick="document.getElementById('code-editor-box').style.display='none'">Close</button>
                        </div>
                    </div>
                    <textarea id="editor-content" style="width: 100%; height: 350px; background: #080b11; border: 1px solid var(--glass-border); border-top: none; border-radius: 0 0 16px 16px; padding: 16px; font-family: 'JetBrains Mono'; font-size: 13px; color: #f0f4fc; outline: none;"></textarea>
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 7: INTEGRATED TOOL: GITEA (3001) -->
        <!-- ================================================================= -->
        <div id="view-tool-gitea" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                    <div>
                        <h2><i class="fa-brands fa-git-alt" style="color: #f97316;"></i> Integrated Production Git Server</h2>
                        <span style="font-size: 12px; color: var(--text-muted);">Real Git HTTP/SSH daemon running inside Docker (Port 3001)</span>
                    </div>
                    <a href="http://localhost:3001" target="_blank" class="btn-skeuo btn-blue"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open in New Tab</a>
                </div>
                <iframe src="http://localhost:3001" class="embedded-frame"></iframe>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 8: INTEGRATED TOOL: GRAFANA (3000) -->
        <!-- ================================================================= -->
        <div id="view-tool-grafana" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                    <div>
                        <h2><i class="fa-solid fa-chart-line" style="color: #f59e0b;"></i> Grafana Metrics & Dashboards</h2>
                        <span style="font-size: 12px; color: var(--text-muted);">Real-time metrics visualization running on Port 3000 (admin / admin123)</span>
                    </div>
                    <a href="http://localhost:3000" target="_blank" class="btn-skeuo btn-blue"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open in New Tab</a>
                </div>
                <iframe src="http://localhost:3000" class="embedded-frame"></iframe>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 9: INTEGRATED TOOL: PROMETHEUS (9090) -->
        <!-- ================================================================= -->
        <div id="view-tool-prometheus" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                    <div>
                        <h2><i class="fa-solid fa-fire" style="color: #ea580c;"></i> Prometheus Targets & TSDB</h2>
                        <span style="font-size: 12px; color: var(--text-muted);">Scraping Blue, Green, Node Exporter, and Nginx (Port 9090)</span>
                    </div>
                    <a href="http://localhost:9090/targets" target="_blank" class="btn-skeuo btn-blue"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open in New Tab</a>
                </div>
                <iframe src="http://localhost:9090/targets" class="embedded-frame"></iframe>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 10: INTEGRATED TOOL: JENKINS (8085) -->
        <!-- ================================================================= -->
        <div id="view-tool-jenkins" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                    <div>
                        <h2><i class="fa-brands fa-jenkins" style="color: #ef4444;"></i> Jenkins Automation Engine</h2>
                        <span style="font-size: 12px; color: var(--text-muted);">CI/CD Pipelines running on Port 8085</span>
                    </div>
                    <a href="http://localhost:8085" target="_blank" class="btn-skeuo btn-blue"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open in New Tab</a>
                </div>
                <iframe src="http://localhost:8085" class="embedded-frame"></iframe>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 11: USER PROFILE & SETTINGS -->
        <!-- ================================================================= -->
        <div id="view-profile" class="view-section">
            <div class="glass-card">
                <div style="display: flex; gap: 20px; align-items: center; margin-bottom: 24px;">
                    <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80" style="width: 80px; height: 80px; border-radius: 18px; object-fit: cover;">
                    <div>
                        <h2 id="prof-name">Ram Lokesh</h2>
                        <span style="color: var(--text-muted);">@ramlokesh05</span>
                    </div>
                </div>
                <div style="font-size: 13px; line-height: 2;">
                    <div>Company: <strong>Cloud Engineering Corp</strong></div>
                    <div>Email: <strong>karrilokesh2006@gmail.com</strong></div>
                    <div>Location: <strong>San Francisco / Remote</strong></div>
                    <div>Active Cloud Role: <strong>Lead DevOps & Release Architect</strong></div>
                </div>
            </div>
        </div>

        <div id="view-settings" class="view-section">
            <div class="glass-card" style="max-width: 600px;">
                <h2 style="margin-bottom: 14px;">Settings</h2>
                <div style="margin-bottom: 14px;">
                    <label style="display: block; font-size: 12px; font-weight: 700; color: var(--text-muted); margin-bottom: 6px;">Jenkins Initial Admin Token</label>
                    <input type="text" value="636a2bb6ac9e4bd1b3591c4332f9cbf4" readonly style="width: 100%; background: #080b11; border: 1px solid var(--glass-border-highlight); border-radius: 10px; padding: 10px 14px; color: #00ffaa; font-family: monospace;">
                </div>
                <div style="margin-bottom: 14px;">
                    <label style="display: block; font-size: 12px; font-weight: 700; color: var(--text-muted); margin-bottom: 6px;">Grafana Default Credentials</label>
                    <input type="text" value="admin / admin123" readonly style="width: 100%; background: #080b11; border: 1px solid var(--glass-border-highlight); border-radius: 10px; padding: 10px 14px; color: #5bb4ff; font-family: monospace;">
                </div>
            </div>
        </div>
    </main>

    <div id="toast" class="toast">Notification</div>

    <script>
        let currentTarget = 'blue';
        let activeRepo = 'cloud-release-platform';
        let currentFile = '';

        function showToast(msg) {
            const t = document.getElementById('toast');
            t.innerText = msg;
            t.classList.add('show');
            setTimeout(() => t.classList.remove('show'), 3500);
        }

        function showView(viewId, el) {
            document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active-view'));
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            
            const targetView = document.getElementById('view-' + viewId);
            if (targetView) targetView.classList.add('active-view');
            if (el) el.classList.add('active');

            if (viewId === 'repositories') loadRepos();
            if (viewId === 'code') loadFiles();
            if (viewId === 'bluegreen') fetchLiveStatus();
        }

        function refreshPreview() {
            const f = document.getElementById('sandbox-frame');
            f.src = f.src;
            showToast('Sandbox refreshed!');
        }

        // ==========================================
        // Repositories
        // ==========================================
        async function loadRepos() {
            try {
                const res = await fetch('/api/platform/repositories');
                const repos = await res.json();
                document.getElementById('nav-repo-count').innerText = repos.length;

                const grid = document.getElementById('repo-cards-grid');
                const select = document.getElementById('repo-select-box');
                grid.innerHTML = '';
                select.innerHTML = '';

                repos.forEach(r => {
                    const opt = document.createElement('option');
                    opt.value = r.name;
                    opt.innerText = r.name;
                    if (r.name === activeRepo) opt.selected = true;
                    select.appendChild(opt);

                    const card = document.createElement('div');
                    card.className = 'glass-card';
                    card.style.cssText = 'padding: 20px; margin-bottom: 0;';
                    card.innerHTML = `
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                            <strong style="font-size: 15px; color: #5bb4ff; cursor: pointer;" onclick="switchRepo('${r.name}'); showView('code', null);">${r.name}</strong>
                            <span style="font-size: 11px; padding: 2px 8px; border-radius: 8px; border: 1px solid var(--glass-border);">${r.visibility}</span>
                        </div>
                        <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">${r.description}</p>
                        <div style="font-size: 11px; color: var(--text-muted);">Default: <code>${r.default_branch}</code></div>
                    `;
                    grid.appendChild(card);
                });
            } catch(e) {}
        }

        async function createNewRepository(e) {
            e.preventDefault();
            const body = {
                name: document.getElementById('new-repo-name').value,
                description: document.getElementById('new-repo-desc').value,
                visibility: 'public'
            };
            const res = await fetch('/api/platform/repositories', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(body)
            });
            showToast('Created repo: ' + body.name);
            loadRepos();
            showView('repositories', null);
        }

        function switchRepo(repoName) {
            activeRepo = repoName;
            showToast('Active repository: ' + repoName);
            loadFiles();
        }

        // ==========================================
        // Code Explorer & In-Browser Editor
        // ==========================================
        async function loadFiles() {
            try {
                const res = await fetch('/api/github/files?repo=' + encodeURIComponent(activeRepo));
                const files = await res.json();
                const tbody = document.getElementById('code-file-table-body');
                tbody.innerHTML = '';
                files.forEach(f => {
                    const tr = document.createElement('tr');
                    tr.style.cursor = 'pointer';
                    tr.onclick = () => openCodeFile(f.path, f.is_dir);
                    tr.innerHTML = `
                        <td>
                            <div style="display: flex; align-items: center; gap: 10px; font-weight: 600;">
                                <i class="${f.is_dir ? 'fa-solid fa-folder' : 'fa-solid fa-file-code'}" style="color: ${f.is_dir ? '#5bb4ff' : '#00e699'};"></i>
                                <span>${f.name}</span>
                            </div>
                        </td>
                        <td style="color: var(--text-muted); font-size: 12px;">${f.is_dir ? 'Directory' : 'File'}</td>
                        <td style="color: var(--text-muted); font-size: 12px;">${f.desc}</td>
                    `;
                    tbody.appendChild(tr);
                });
            } catch(e) {}
        }

        async function openCodeFile(path, isDir) {
            if (isDir) return;
            const res = await fetch('/api/github/file_content?path=' + encodeURIComponent(path) + '&repo=' + encodeURIComponent(activeRepo));
            const data = await res.json();
            currentFile = path;
            document.getElementById('editor-title').innerText = path;
            document.getElementById('editor-content').value = data.content;
            document.getElementById('code-editor-box').style.display = 'block';
            document.getElementById('code-editor-box').scrollIntoView({ behavior: 'smooth' });
        }

        async function saveActiveFile() {
            const content = document.getElementById('editor-content').value;
            await fetch('/api/github/save_file', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ path: currentFile, content: content, repo: activeRepo })
            });
            showToast('Saved & committed ' + currentFile);
        }

        // ==========================================
        // Live Blue/Green Telemetry
        // ==========================================
        async function fetchLiveStatus() {
            try {
                const res = await fetch('/api/gateway/status');
                const data = await res.json();
                currentTarget = data.active_target;

                document.getElementById('top-ingress-env').innerText = currentTarget.toUpperCase() + ' (Port 80)';
                document.getElementById('stat-active-ingress').innerText = currentTarget.toUpperCase() + ' (Port 80)';

                if (currentTarget === 'blue') {
                    document.getElementById('bg-blue-tag').innerText = 'ACTIVE INGRESS';
                    document.getElementById('bg-blue-tag').style.color = '#5bb4ff';
                    document.getElementById('bg-green-tag').innerText = 'STANDBY';
                    document.getElementById('bg-green-tag').style.color = 'var(--text-muted)';
                } else {
                    document.getElementById('bg-green-tag').innerText = 'ACTIVE INGRESS';
                    document.getElementById('bg-green-tag').style.color = '#00ffaa';
                    document.getElementById('bg-blue-tag').innerText = 'STANDBY';
                    document.getElementById('bg-blue-tag').style.color = 'var(--text-muted)';
                }

                if (data.blue) {
                    document.getElementById('bg-blue-uptime').innerText = Math.round(data.blue.uptime_seconds || 0) + 's';
                    document.getElementById('bg-blue-health').innerText = data.blue.status === 'healthy' ? '200 OK' : '503 ERR';
                    document.getElementById('bg-blue-health').style.color = data.blue.status === 'healthy' ? '#00ffaa' : '#ff4766';
                }
                if (data.green) {
                    document.getElementById('bg-green-uptime').innerText = Math.round(data.green.uptime_seconds || 0) + 's';
                    document.getElementById('bg-green-health').innerText = data.green.status === 'healthy' ? '200 OK' : '503 ERR';
                    document.getElementById('bg-green-health').style.color = data.green.status === 'healthy' ? '#00ffaa' : '#ff4766';
                }
            } catch(e) {}
        }

        async function switchTraffic(target) {
            await fetch('/api/gateway/switch', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ target: target })
            });
            showToast('Nginx Ingress routed to ' + target.toUpperCase());
            fetchLiveStatus();
        }

        async function toggleChaosFailure() {
            const port = currentTarget === 'blue' ? 8001 : 8002;
            await fetch(`http://localhost:${port}/simulate-failure`, { method: 'POST' });
            showToast('Chaos fault injected into ' + currentTarget.toUpperCase());
            setTimeout(async () => {
                const res = await fetch('/api/ai/heal', { method: 'POST' });
                const d = await res.json();
                if (d.action_taken === 'AUTONOMOUS_ROLLBACK_EXECUTED') {
                    showToast(`🤖 AI Pilot Auto-Healed: Rolled back to ${d.to_cluster.toUpperCase()}`);
                }
                fetchLiveStatus();
            }, 1500);
        }

        async function sendAiMessage() {
            const inp = document.getElementById('ai-chat-input');
            const thread = document.getElementById('ai-chat-thread');
            const q = inp.value.trim();
            if (!q) return;

            const uDiv = document.createElement('div');
            uDiv.style.cssText = 'padding: 6px 12px; border-radius: 8px; background: rgba(0,136,255,0.2); border: 1px solid rgba(0,136,255,0.3); color: #dbeafe; max-width: 80%; align-self: flex-end; margin-left: auto;';
            uDiv.innerText = q;
            thread.appendChild(uDiv);
            inp.value = '';

            const res = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ query: q })
            });
            const data = await res.json();
            const aDiv = document.createElement('div');
            aDiv.style.cssText = 'padding: 8px 12px; border-radius: 10px; background: rgba(168,85,247,0.15); border: 1px solid rgba(168,85,247,0.3); color: #e9d5ff; max-width: 85%;';
            aDiv.innerText = data.reply;
            thread.appendChild(aDiv);
            thread.scrollTop = thread.scrollHeight;
            fetchLiveStatus();
        }

        loadRepos();
        fetchLiveStatus();
        setInterval(fetchLiveStatus, 3000);
    </script>
</body>
</html>
"""

# =============================================================================
# Backend Routes & Static Handlers
# =============================================================================

@app.route("/")
def index():
    return render_template_string(MASTER_TEMPLATE)

@app.route("/preview/<path:subpath>")
def preview_project(subpath):
    """Serves real HTML/CSS/JS files directly from storage/previews."""
    return send_from_directory(PREVIEW_DIR, subpath)

@app.route("/api/platform/repositories", methods=["GET", "POST"])
def platform_repositories():
    conn = get_db()
    cursor = conn.cursor()
    if request.method == "POST":
        data = request.get_json() or {}
        name = data.get("name", "").strip().lower().replace(" ", "-")
        desc = data.get("description", "")
        vis = data.get("visibility", "public")
        now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")

        repo_dir = os.path.join(BASE_DIR, "storage", "repos", name)
        os.makedirs(repo_dir, exist_ok=True)
        readme_path = os.path.join(repo_dir, "README.md")
        if not os.path.exists(readme_path):
            with open(readme_path, "w") as f:
                f.write(f"# {name}\n\n{desc}\n")

        cursor.execute("""
            INSERT INTO repositories (name, description, visibility, default_branch, stars, forks, created_at, is_active_deployment)
            VALUES (?, ?, ?, 'main', 0, 0, ?, 0)
        """, (name, desc, vis, now))
        conn.commit()
        conn.close()
        return jsonify({"success": True, "name": name})
    else:
        cursor.execute("SELECT * FROM repositories ORDER BY is_active_deployment DESC, id ASC")
        rows = [dict(r) for r in cursor.fetchall()]
        conn.close()
        return jsonify(rows)

@app.route("/api/github/files")
def github_files():
    repo_name = request.args.get("repo", "cloud-release-platform")
    target_dir = BASE_DIR if repo_name == "cloud-release-platform" else os.path.join(BASE_DIR, "storage", "repos", repo_name)
    entries = []
    if os.path.exists(target_dir):
        for item in sorted(os.listdir(target_dir)):
            if item.startswith(".git") and item != ".github":
                continue
            path = os.path.join(target_dir, item)
            is_dir = os.path.isdir(path)
            desc = "Package Directory" if is_dir else f"{os.path.getsize(path)} bytes"
            entries.append({"name": item, "path": item, "is_dir": is_dir, "desc": desc})
    return jsonify(entries)

@app.route("/api/github/file_content")
def github_file_content():
    repo_name = request.args.get("repo", "cloud-release-platform")
    rel_path = request.args.get("path", "")
    target_dir = BASE_DIR if repo_name == "cloud-release-platform" else os.path.join(BASE_DIR, "storage", "repos", repo_name)
    full_path = os.path.abspath(os.path.join(target_dir, rel_path))
    if not full_path.startswith(target_dir):
        return jsonify({"error": "Forbidden"}), 403
    try:
        with open(full_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
        return jsonify({"path": rel_path, "content": content})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/github/save_file", methods=["POST"])
def github_save_file():
    data = request.get_json() or {}
    repo_name = data.get("repo", "cloud-release-platform")
    rel_path = data.get("path", "")
    content = data.get("content", "")
    target_dir = BASE_DIR if repo_name == "cloud-release-platform" else os.path.join(BASE_DIR, "storage", "repos", repo_name)
    full_path = os.path.abspath(os.path.join(target_dir, rel_path))
    if not full_path.startswith(target_dir):
        return jsonify({"error": "Forbidden"}), 403
    try:
        with open(full_path, "w", encoding="utf-8") as f:
            f.write(content)
        if repo_name == "cloud-release-platform":
            subprocess.run(["git", "add", rel_path], cwd=BASE_DIR, capture_output=True)
            subprocess.run(["git", "commit", "-m", f"update: {rel_path} via Studio"], cwd=BASE_DIR, capture_output=True)
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# =============================================================================
# Gateway & Ingress Traffic Switcher
# =============================================================================

@app.route("/api/gateway/status")
def gateway_status():
    blue_data = None
    green_data = None
    try:
        r = requests.get(f"{BLUE_URL}/health", timeout=1.5)
        blue_data = r.json()
    except Exception as e:
        blue_data = {"status": "unhealthy", "error": str(e)}

    try:
        r = requests.get(f"{GREEN_URL}/health", timeout=1.5)
        green_data = r.json()
    except Exception as e:
        green_data = {"status": "unhealthy", "error": str(e)}

    return jsonify({
        "active_target": active_target,
        "blue": blue_data,
        "green": green_data
    })

@app.route("/api/gateway/switch", methods=["POST"])
def gateway_switch():
    global active_target
    data = request.get_json() or {}
    new_target = data.get("target")
    if new_target not in ["blue", "green"]:
        return jsonify({"success": False, "error": "Invalid target"}), 400

    # Write actual Nginx upstream config and reload Docker container
    active_target = new_target
    upstream_content = f"upstream active_app {{\n    server {active_target}:8000;\n}}\n"
    with open(os.path.join(BASE_DIR, "nginx", "upstream-active.conf"), "w") as f:
        f.write(upstream_content)
    try:
        subprocess.run(["docker", "exec", "nginx-proxy", "nginx", "-s", "reload"], capture_output=True)
    except Exception:
        pass

    return jsonify({"success": True, "active_target": active_target})

@app.route("/api/ai/chat", methods=["POST"])
def ai_chat():
    data = request.get_json() or {}
    reply = ai_agent.chat_query(data.get("query", ""))
    return jsonify({"reply": reply})

@app.route("/api/ai/heal", methods=["POST"])
def ai_heal():
    result = ai_agent.execute_self_healing_check()
    return jsonify(result)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=False)
