"""
Central Controller & Enterprise GitHub Fabric Engine for Cloud Release Platform.
Includes:
- Elegant Home Page & System Feed
- Responsive Fixed Sidebar Navigation with icons & badges
- Full Profile Page (avatar, bio, activity heatmap, social stats)
- System & Account Settings Page (tokens, SSH keys, deployment policies)
- Multi-Repository Management (Create, List, Search, Switch active repository)
- Complete GitHub Feature Set (Code Explorer with In-Browser Editing/Commits, Git Log, Issues, Pull Requests, Actions CI/CD)
- Fully Integrated Live Blue-Green Deployment System (Port 8000, 8001, 8002)
- Autonomous AI DevOps Copilot
"""

import os
import sys
import subprocess
import requests
from datetime import datetime, timezone
from flask import Flask, request, jsonify, render_template_string, redirect, url_for

from models import init_db, get_db
from ai_agent.agent import AutonomousDevOpsAgent

init_db()

app = Flask(__name__)
ai_agent = AutonomousDevOpsAgent()

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

active_target = "blue"
BLUE_URL = "http://127.0.0.1:8001"
GREEN_URL = "http://127.0.0.1:8002"

active_repo = "cloud-release-platform"

# =============================================================================
# Master HTML Template
# =============================================================================
MASTER_TEMPLATE = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GitHub Enterprise & Cloud Release Fabric</title>
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <!-- FontAwesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">

    <style>
        :root {
            --bg-deep: #07090e;
            --sidebar-bg: rgba(12, 17, 27, 0.85);
            --card-glass: rgba(18, 24, 38, 0.65);
            --card-glass-hover: rgba(26, 34, 54, 0.85);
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
            background: radial-gradient(circle at 10% 10%, #151d30 0%, #080a10 50%, #030508 100%);
            min-height: 100vh;
            color: var(--text-main);
            display: flex;
            overflow-x: hidden;
        }

        /* Ambient Glow Mesh */
        body::before {
            content: '';
            position: fixed;
            top: -20%; left: 10%; width: 60vw; height: 60vw;
            background: radial-gradient(circle, rgba(0, 119, 255, 0.12) 0%, rgba(0,0,0,0) 65%);
            filter: blur(90px); z-index: 0; pointer-events: none;
        }

        /* Fixed Sidebar Navigation */
        .sidebar {
            width: 260px;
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
            z-index: 200;
        }

        .sidebar-brand {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 0 12px 24px;
            border-bottom: 1px solid var(--glass-border);
        }

        .brand-icon {
            width: 42px; height: 42px;
            border-radius: 12px;
            background: var(--blue-gradient);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            color: #fff;
            box-shadow: 0 0 20px rgba(0, 136, 255, 0.4);
        }

        .brand-text h2 {
            font-size: 16px;
            font-weight: 800;
            letter-spacing: -0.3px;
        }

        .brand-text span {
            font-size: 11px;
            font-weight: 600;
            color: var(--text-muted);
            text-transform: uppercase;
        }

        .nav-group {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-top: 20px;
        }

        .nav-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 16px;
            border-radius: 14px;
            color: var(--text-muted);
            text-decoration: none;
            font-size: 14px;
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
            background: rgba(0, 255, 170, 0.1);
            border: 1px solid rgba(0, 255, 170, 0.25);
            box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.15);
        }

        .nav-item.active i {
            color: #00ffaa;
        }

        .nav-pill-badge {
            font-size: 11px;
            padding: 2px 8px;
            border-radius: 10px;
            background: rgba(255, 255, 255, 0.1);
        }

        .sidebar-user {
            padding: 16px;
            border-radius: 18px;
            background: rgba(10, 14, 22, 0.7);
            border: 1px solid var(--glass-border);
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
        }

        .user-avatar-mini {
            width: 38px; height: 38px;
            border-radius: 10px;
            object-fit: cover;
            border: 1px solid var(--glass-border-highlight);
        }

        /* Main Workspace Content Area */
        .main-content {
            margin-left: 260px;
            flex: 1;
            padding: 30px 40px;
            position: relative;
            z-index: 1;
            max-width: calc(100vw - 260px);
        }

        /* Top Header */
        .top-navbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 32px;
            background: var(--card-glass);
            backdrop-filter: blur(28px);
            border: 1px solid var(--glass-border);
            border-radius: 20px;
            padding: 14px 28px;
            box-shadow: var(--skeuo-shadow);
        }

        .active-repo-badge {
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 14px;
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
            padding: 10px 18px;
            border-radius: 12px;
            border: 1px solid var(--glass-border-highlight);
            font-family: inherit;
            font-size: 13px;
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

        .btn-skeuo:hover {
            transform: translateY(-2px);
        }

        /* Content Views */
        .view-section {
            display: none;
        }
        .view-section.active-view {
            display: block;
        }

        .glass-card {
            background: var(--card-glass);
            backdrop-filter: blur(28px);
            border: 1px solid var(--glass-border);
            border-radius: 24px;
            padding: 30px;
            box-shadow: var(--skeuo-shadow);
            margin-bottom: 28px;
        }

        /* Blue-Green Live Deployment Elements */
        .traffic-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 28px;
            margin-bottom: 28px;
        }

        .cluster-box {
            background: rgba(10, 14, 22, 0.7);
            border-radius: 20px;
            padding: 26px;
            border: 1px solid var(--glass-border);
            position: relative;
            overflow: hidden;
        }

        .cluster-box.blue { border-color: rgba(0, 136, 255, 0.4); }
        .cluster-box.green { border-color: rgba(0, 230, 153, 0.4); }

        .cluster-box::before {
            content: '';
            position: absolute;
            top: 0; left: 0; width: 100%; height: 4px;
        }
        .cluster-box.blue::before { background: var(--blue-gradient); }
        .cluster-box.green::before { background: var(--green-gradient); }

        /* Tables */
        .custom-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
        }

        .custom-table th {
            text-align: left;
            padding: 12px 16px;
            color: var(--text-muted);
            font-size: 11px;
            text-transform: uppercase;
            border-bottom: 1px solid var(--glass-border);
        }

        .custom-table td {
            padding: 14px 16px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.03);
        }

        .custom-table tr:hover td {
            background: rgba(255, 255, 255, 0.02);
        }

        /* Profile Styles */
        .profile-banner {
            height: 140px;
            border-radius: 20px 20px 0 0;
            background: linear-gradient(135deg, #0066ff 0%, #a855f7 50%, #00ffa3 100%);
            position: relative;
        }

        .profile-head-wrap {
            display: flex;
            align-items: flex-end;
            gap: 24px;
            padding: 0 30px;
            margin-top: -50px;
            margin-bottom: 24px;
        }

        .profile-avatar-big {
            width: 110px; height: 110px;
            border-radius: 24px;
            object-fit: cover;
            border: 4px solid #0c111b;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        }

        /* Form Inputs */
        .form-group {
            margin-bottom: 20px;
        }

        .form-group label {
            display: block;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            color: var(--text-muted);
            margin-bottom: 8px;
        }

        .form-control {
            width: 100%;
            background: rgba(10, 14, 22, 0.8);
            border: 1px solid var(--glass-border-highlight);
            border-radius: 12px;
            padding: 12px 16px;
            color: #fff;
            font-family: inherit;
            font-size: 14px;
            outline: none;
        }

        .form-control:focus {
            border-color: #00ffaa;
            box-shadow: 0 0 15px rgba(0, 255, 170, 0.3);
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
    <!-- Fixed Sidebar Navigation -->
    <aside class="sidebar">
        <div>
            <div class="sidebar-brand">
                <div class="brand-icon">
                    <i class="fa-brands fa-github"></i>
                </div>
                <div class="brand-text">
                    <h2>GitHub Fabric</h2>
                    <span>Cloud Release Studio</span>
                </div>
            </div>

            <nav class="nav-group">
                <a class="nav-item active" onclick="showView('home', this)">
                    <div><i class="fa-solid fa-house" style="margin-right: 10px;"></i> Home Feed</div>
                </a>
                <a class="nav-item" onclick="showView('repositories', this)">
                    <div><i class="fa-solid fa-book-bookmark" style="margin-right: 10px;"></i> Repositories</div>
                    <span class="nav-pill-badge" id="nav-repo-count">3</span>
                </a>
                <a class="nav-item" onclick="showView('code', this)">
                    <div><i class="fa-solid fa-code" style="margin-right: 10px;"></i> Code Explorer</div>
                </a>
                <a class="nav-item" onclick="showView('commits', this)">
                    <div><i class="fa-solid fa-code-commit" style="margin-right: 10px;"></i> Commits</div>
                </a>
                <a class="nav-item" onclick="showView('pullrequests', this)">
                    <div><i class="fa-solid fa-code-pull-request" style="margin-right: 10px;"></i> Pull Requests</div>
                    <span class="nav-pill-badge" style="background: rgba(0, 255, 170, 0.15); color: #00ffaa;">1</span>
                </a>
                <a class="nav-item" onclick="showView('issues', this)">
                    <div><i class="fa-solid fa-circle-dot" style="margin-right: 10px;"></i> Issues</div>
                    <span class="nav-pill-badge">1</span>
                </a>
                <a class="nav-item" onclick="showView('actions', this)">
                    <div><i class="fa-solid fa-play" style="margin-right: 10px;"></i> Actions CI/CD</div>
                </a>
                <a class="nav-item" onclick="showView('bluegreen', this)">
                    <div><i class="fa-solid fa-cubes" style="margin-right: 10px;"></i> Blue/Green Live</div>
                    <span class="nav-pill-badge" style="background: rgba(0, 136, 255, 0.2); color: #62b5ff;">LIVE</span>
                </a>
                <a class="nav-item" onclick="showView('settings', this)">
                    <div><i class="fa-solid fa-gear" style="margin-right: 10px;"></i> Settings</div>
                </a>
            </nav>
        </div>

        <!-- Sidebar User Badge -->
        <div class="sidebar-user" onclick="showView('profile', null)">
            <img id="user-side-avatar" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80" class="user-avatar-mini" alt="avatar">
            <div style="overflow: hidden;">
                <strong id="user-side-name" style="font-size: 13px; color: #fff; display: block; text-overflow: ellipsis; white-space: nowrap;">Ram Lokesh</strong>
                <span id="user-side-handle" style="font-size: 11px; color: var(--text-muted);">@ramlokesh05</span>
            </div>
        </div>
    </aside>

    <!-- Main Workspace Area -->
    <main class="main-content">
        <!-- Top Sticky Ingress Header -->
        <header class="top-navbar">
            <div class="active-repo-badge">
                <i class="fa-solid fa-layer-group" style="color: #00ffaa;"></i>
                <span>Active Repository:</span>
                <select id="repo-switcher-select" onchange="changeActiveRepo(this.value)">
                    <!-- Populated dynamically -->
                </select>
            </div>

            <div style="display: flex; gap: 12px; align-items: center;">
                <button class="btn-skeuo btn-blue" onclick="showView('newrepo', null)">
                    <i class="fa-solid fa-plus"></i> New Repository
                </button>
                <button class="btn-skeuo btn-green" onclick="showView('bluegreen', null)">
                    <i class="fa-solid fa-bolt"></i> Live Ingress: <strong id="top-live-ingress">BLUE</strong>
                </button>
            </div>
        </header>

        <!-- ================================================================= -->
        <!-- VIEW 1: HOME FEED -->
        <!-- ================================================================= -->
        <div id="view-home" class="view-section active-view">
            <div class="glass-card" style="background: linear-gradient(135deg, rgba(0, 119, 255, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%), var(--card-glass);">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h1 style="font-size: 28px; font-weight: 800; margin-bottom: 8px;">Welcome to Cloud Release Engineering Platform</h1>
                        <p style="color: var(--text-muted); font-size: 14px; max-width: 720px; line-height: 1.6;">
                            Complete GitHub enterprise system fused with automated Blue/Green release orchestration, AWS Terraform modules, multi-repository management, and Autonomous AI self-healing.
                        </p>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn-skeuo btn-green" onclick="showView('bluegreen', null)"><i class="fa-solid fa-route"></i> Traffic Switcher</button>
                        <button class="btn-skeuo btn-blue" onclick="showView('repositories', null)"><i class="fa-solid fa-folder-plus"></i> Repositories</button>
                    </div>
                </div>
            </div>

            <!-- Stats Ribbon -->
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 28px;">
                <div class="glass-card" style="padding: 20px;">
                    <div style="font-size: 12px; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Repositories</div>
                    <div style="font-size: 28px; font-weight: 800; color: #fff; margin-top: 6px;" id="stat-repos-count">3</div>
                </div>
                <div class="glass-card" style="padding: 20px;">
                    <div style="font-size: 12px; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Active Ingress</div>
                    <div style="font-size: 28px; font-weight: 800; color: #00ffaa; margin-top: 6px;" id="stat-ingress">BLUE (8001)</div>
                </div>
                <div class="glass-card" style="padding: 20px;">
                    <div style="font-size: 12px; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">CI/CD Pipelines</div>
                    <div style="font-size: 28px; font-weight: 800; color: #5bb4ff; margin-top: 6px;">100% HEALTHY</div>
                </div>
                <div class="glass-card" style="padding: 20px;">
                    <div style="font-size: 12px; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">AI Copilot</div>
                    <div style="font-size: 28px; font-weight: 800; color: #a855f7; margin-top: 6px;">GUARDRAIL ON</div>
                </div>
            </div>

            <!-- Recent Activity Table -->
            <div class="glass-card">
                <h3 style="margin-bottom: 18px; font-size: 18px;"><i class="fa-solid fa-timeline"></i> Platform Activity & Deployment Stream</h3>
                <table class="custom-table">
                    <thead>
                        <tr>
                            <th>Event</th>
                            <th>Repository</th>
                            <th>Details</th>
                            <th>Time</th>
                        </tr>
                    </thead>
                    <tbody id="home-activity-stream">
                        <!-- Populated dynamically -->
                    </tbody>
                </table>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 2: REPOSITORIES MANAGER -->
        <!-- ================================================================= -->
        <div id="view-repositories" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <div>
                        <h2>Repositories</h2>
                        <p style="font-size: 13px; color: var(--text-muted);">Manage multiple cloud repositories and deployment targets</p>
                    </div>
                    <button class="btn-skeuo btn-green" onclick="showView('newrepo', null)">
                        <i class="fa-solid fa-plus"></i> New Repository
                    </button>
                </div>

                <div id="repo-cards-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                    <!-- Populated dynamically -->
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 3: CREATE REPOSITORY FORM -->
        <!-- ================================================================= -->
        <div id="view-newrepo" class="view-section">
            <div class="glass-card" style="max-width: 680px; margin: 0 auto;">
                <h2 style="margin-bottom: 8px;">Create a new repository</h2>
                <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 24px;">A repository contains all project files, including revision history and cloud deployment blueprints.</p>

                <form onsubmit="createNewRepository(event)">
                    <div class="form-group">
                        <label>Repository Name</label>
                        <input type="text" id="new-repo-name" class="form-control" placeholder="e.g. cloud-service-api" required>
                    </div>
                    <div class="form-group">
                        <label>Description (optional)</label>
                        <input type="text" id="new-repo-desc" class="form-control" placeholder="Brief project summary">
                    </div>
                    <div class="form-group">
                        <label>Visibility</label>
                        <select id="new-repo-visibility" class="form-control">
                            <option value="public">Public (Anyone on the internet can see this repository)</option>
                            <option value="private">Private (Restricted access)</option>
                        </select>
                    </div>
                    <div style="display: flex; gap: 12px; margin-top: 24px;">
                        <button type="submit" class="btn-skeuo btn-green">Create Repository</button>
                        <button type="button" class="btn-skeuo btn-dark" onclick="showView('repositories', null)">Cancel</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 4: CODE EXPLORER & EDITOR -->
        <!-- ================================================================= -->
        <div id="view-code" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
                    <div style="display: flex; gap: 12px; align-items: center;">
                        <span style="font-family: 'JetBrains Mono'; font-weight: 700; color: #5bb4ff;"><i class="fa-solid fa-code-branch"></i> main</span>
                        <span style="color: var(--text-muted); font-size: 13px;">/ root</span>
                    </div>
                    <button class="btn-skeuo btn-green" onclick="showView('actions', null)"><i class="fa-solid fa-bolt"></i> Run Pipeline</button>
                </div>

                <table class="custom-table">
                    <thead>
                        <tr>
                            <th>Filename</th>
                            <th>Type</th>
                            <th>Size / Details</th>
                        </tr>
                    </thead>
                    <tbody id="code-file-table-body">
                        <!-- Populated dynamically -->
                    </tbody>
                </table>

                <!-- Embedded Editor -->
                <div id="code-editor-box" style="margin-top: 28px; display: none;">
                    <div style="background: rgba(10, 14, 22, 0.95); border: 1px solid var(--glass-border); border-radius: 18px 18px 0 0; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center;">
                        <strong id="editor-title" style="color: #fff; font-family: 'JetBrains Mono';">file.txt</strong>
                        <div style="display: flex; gap: 10px;">
                            <button class="btn-skeuo btn-green" onclick="saveActiveFile()"><i class="fa-solid fa-floppy-disk"></i> Commit Changes</button>
                            <button class="btn-skeuo btn-dark" onclick="document.getElementById('code-editor-box').style.display='none'">Close</button>
                        </div>
                    </div>
                    <textarea id="editor-content" style="width: 100%; height: 380px; background: #080b11; border: 1px solid var(--glass-border); border-top: none; border-radius: 0 0 18px 18px; padding: 18px; font-family: 'JetBrains Mono'; font-size: 13px; color: #f0f4fc; outline: none;"></textarea>
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 5: COMMITS -->
        <!-- ================================================================= -->
        <div id="view-commits" class="view-section">
            <div class="glass-card">
                <h3 style="margin-bottom: 20px;"><i class="fa-solid fa-code-commit"></i> Git Commit Log</h3>
                <div id="commits-log-list">
                    <!-- Populated dynamically -->
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 6: PULL REQUESTS -->
        <!-- ================================================================= -->
        <div id="view-pullrequests" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3><i class="fa-solid fa-code-pull-request"></i> Pull Requests</h3>
                    <button class="btn-skeuo btn-blue" onclick="openNewPrModal()"><i class="fa-solid fa-plus"></i> New Pull Request</button>
                </div>
                <div id="pr-stream-list">
                    <!-- Populated dynamically -->
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 7: ISSUES -->
        <!-- ================================================================= -->
        <div id="view-issues" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3><i class="fa-solid fa-circle-dot"></i> Issues Tracker</h3>
                    <button class="btn-skeuo btn-green" onclick="openNewIssueModal()"><i class="fa-solid fa-plus"></i> New Issue</button>
                </div>
                <div id="issues-stream-list">
                    <!-- Populated dynamically -->
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 8: ACTIONS CI/CD -->
        <!-- ================================================================= -->
        <div id="view-actions" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <div>
                        <h3><i class="fa-solid fa-play"></i> GitHub Actions CI/CD Pipeline</h3>
                        <span style="font-size: 12px; color: var(--text-muted);">Workflow: .github/workflows/ci-cd-pipeline.yml</span>
                    </div>
                    <button class="btn-skeuo btn-green" onclick="triggerWorkflowDispatch()"><i class="fa-solid fa-rotate-right"></i> Dispatch Workflow</button>
                </div>
                <div id="actions-stream-list">
                    <!-- Populated dynamically -->
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 9: BLUE/GREEN LIVE ORCHESTRATION -->
        <!-- ================================================================= -->
        <div id="view-bluegreen" class="view-section">
            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <div>
                        <h2>Live Blue / Green Traffic Control Gateway</h2>
                        <p style="color: var(--text-muted); font-size: 13px;">Orchestrate live ingress without dropped connections</p>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn-skeuo btn-blue" onclick="switchTraffic('blue')">Route to Blue (8001)</button>
                        <button class="btn-skeuo btn-green" onclick="switchTraffic('green')">Route to Green (8002)</button>
                        <button class="btn-skeuo" style="background: rgba(255,91,121,0.2); border-color: rgba(255,91,121,0.4); color: #ff5b79;" onclick="toggleSimulatedFailure()">Chaos Fault Injection</button>
                    </div>
                </div>

                <div class="traffic-grid">
                    <!-- Blue Cluster -->
                    <div class="cluster-box blue">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                            <h3 style="color: #62b5ff;"><i class="fa-solid fa-cube"></i> Blue Cluster (Port 8001)</h3>
                            <span id="bg-badge-blue" style="font-size: 11px; padding: 4px 10px; border-radius: 20px; background: rgba(0, 136, 255, 0.2); color: #62b5ff; font-weight: 700;">ACTIVE INGRESS</span>
                        </div>
                        <div style="font-size: 13px; line-height: 2;">
                            <div>Version: <strong id="bg-ver-blue">v1.0.0</strong></div>
                            <div>Health: <strong id="bg-health-blue" style="color: #00ffaa;">200 OK</strong></div>
                            <div>Uptime: <span id="bg-uptime-blue">--</span></div>
                            <div>Direct Access: <a href="http://localhost:8001" target="_blank" style="color: #62b5ff;">http://localhost:8001</a></div>
                        </div>
                    </div>

                    <!-- Green Cluster -->
                    <div class="cluster-box green">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                            <h3 style="color: #00ffaa;"><i class="fa-solid fa-cubes"></i> Green Cluster (Port 8002)</h3>
                            <span id="bg-badge-green" style="font-size: 11px; padding: 4px 10px; border-radius: 20px; background: rgba(255, 255, 255, 0.08); color: var(--text-muted); font-weight: 700;">STANDBY</span>
                        </div>
                        <div style="font-size: 13px; line-height: 2;">
                            <div>Version: <strong id="bg-ver-green">v2.0.0</strong></div>
                            <div>Health: <strong id="bg-health-green" style="color: #00ffaa;">200 OK</strong></div>
                            <div>Uptime: <span id="bg-uptime-green">--</span></div>
                            <div>Direct Access: <a href="http://localhost:8002" target="_blank" style="color: #00ffaa;">http://localhost:8002</a></div>
                        </div>
                    </div>
                </div>

                <!-- Live AI Copilot Chat Integrated -->
                <div style="background: rgba(10, 14, 22, 0.8); border: 1px solid var(--glass-border); border-radius: 20px; padding: 22px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                        <h4 style="color: #a855f7;"><i class="fa-solid fa-brain"></i> Autonomous DevOps AI Pilot</h4>
                        <span style="font-size: 11px; color: #00ffaa;"><i class="fa-solid fa-shield-halved"></i> Guardrails Active</span>
                    </div>
                    <div id="ai-chat-thread" style="height: 180px; overflow-y: auto; background: #080b11; border-radius: 14px; padding: 14px; margin-bottom: 14px; font-size: 13px; display: flex; flex-direction: column; gap: 8px;">
                        <div style="padding: 8px 12px; border-radius: 10px; background: rgba(168,85,247,0.15); border: 1px solid rgba(168,85,247,0.3); color: #e9d5ff; max-width: 85%;">
                            Autonomous Pilot ready. Ask me to route traffic, inspect metrics, or test self-healing!
                        </div>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <input type="text" id="ai-chat-input" class="form-control" placeholder="Ask AI Pilot: 'switch traffic', 'simulate failure', 'status'..." onkeydown="if(event.key==='Enter') sendAiMessage()">
                        <button class="btn-skeuo btn-purple" onclick="sendAiMessage()"><i class="fa-solid fa-paper-plane"></i></button>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 10: USER PROFILE -->
        <!-- ================================================================= -->
        <div id="view-profile" class="view-section">
            <div class="glass-card" style="padding: 0; overflow: hidden;">
                <div class="profile-banner"></div>
                <div class="profile-head-wrap">
                    <img id="profile-avatar-display" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80" class="profile-avatar-big" alt="avatar">
                    <div style="flex: 1;">
                        <h1 id="profile-name-display" style="font-size: 24px; font-weight: 800;">Ram Lokesh</h1>
                        <span id="profile-username-display" style="color: var(--text-muted); font-size: 14px;">@ramlokesh05</span>
                    </div>
                    <button class="btn-skeuo btn-dark" onclick="showView('settings', null)"><i class="fa-solid fa-pen"></i> Edit Profile</button>
                </div>

                <div style="padding: 0 30px 30px;">
                    <p id="profile-bio-display" style="font-size: 14px; color: #dbeafe; line-height: 1.6; margin-bottom: 20px;">
                        Senior Cloud & DevOps Engineer | Kubernetes, Terraform, AI Ops
                    </p>
                    <div style="display: flex; gap: 24px; font-size: 13px; color: var(--text-muted);">
                        <div><i class="fa-solid fa-building" style="margin-right: 6px;"></i> <span id="profile-company-display">Cloud Engineering Corp</span></div>
                        <div><i class="fa-solid fa-location-dot" style="margin-right: 6px;"></i> <span id="profile-location-display">San Francisco / Remote</span></div>
                        <div><i class="fa-regular fa-envelope" style="margin-right: 6px;"></i> <span id="profile-email-display">karrilokesh2006@gmail.com</span></div>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================================================================= -->
        <!-- VIEW 11: SETTINGS -->
        <!-- ================================================================= -->
        <div id="view-settings" class="view-section">
            <div class="glass-card" style="max-width: 800px;">
                <h2 style="margin-bottom: 8px;">Platform & Profile Settings</h2>
                <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 28px;">Configure your developer profile and cloud deployment preferences.</p>

                <form onsubmit="saveProfileSettings(event)">
                    <div class="form-group">
                        <label>Display Name</label>
                        <input type="text" id="setting-name" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" id="setting-email" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label>Bio</label>
                        <textarea id="setting-bio" class="form-control" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Company</label>
                        <input type="text" id="setting-company" class="form-control">
                    </div>
                    <div class="form-group">
                        <label>Location</label>
                        <input type="text" id="setting-location" class="form-control">
                    </div>
                    <div class="form-group">
                        <label>SSH Public Key (for Git Operations)</label>
                        <textarea id="setting-ssh" class="form-control" rows="2" style="font-family: 'JetBrains Mono'; font-size: 12px;"></textarea>
                    </div>
                    <button type="submit" class="btn-skeuo btn-green"><i class="fa-solid fa-floppy-disk"></i> Save Settings</button>
                </form>
            </div>
        </div>
    </main>

    <div id="toast" class="toast">Notification message</div>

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
            if (viewId === 'commits') loadCommits();
            if (viewId === 'pullrequests') loadPRs();
            if (viewId === 'issues') loadIssues();
            if (viewId === 'actions') loadActions();
            if (viewId === 'profile' || viewId === 'settings') loadProfile();
            if (viewId === 'home') loadHome();
        }

        // ==========================================
        // Profile & Settings
        // ==========================================
        async function loadProfile() {
            try {
                const res = await fetch('/api/platform/profile');
                const p = await res.json();
                document.getElementById('user-side-name').innerText = p.display_name;
                document.getElementById('user-side-handle').innerText = '@' + p.username;
                document.getElementById('profile-name-display').innerText = p.display_name;
                document.getElementById('profile-username-display').innerText = '@' + p.username;
                document.getElementById('profile-bio-display').innerText = p.bio;
                document.getElementById('profile-company-display').innerText = p.company;
                document.getElementById('profile-location-display').innerText = p.location;
                document.getElementById('profile-email-display').innerText = p.email;

                document.getElementById('setting-name').value = p.display_name;
                document.getElementById('setting-email').value = p.email;
                document.getElementById('setting-bio').value = p.bio;
                document.getElementById('setting-company').value = p.company;
                document.getElementById('setting-location').value = p.location;
                document.getElementById('setting-ssh').value = p.ssh_key || '';
            } catch(e) { console.error(e); }
        }

        async function saveProfileSettings(e) {
            e.preventDefault();
            const body = {
                display_name: document.getElementById('setting-name').value,
                email: document.getElementById('setting-email').value,
                bio: document.getElementById('setting-bio').value,
                company: document.getElementById('setting-company').value,
                location: document.getElementById('setting-location').value,
                ssh_key: document.getElementById('setting-ssh').value
            };
            try {
                const res = await fetch('/api/platform/profile', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(body)
                });
                showToast('Settings saved successfully!');
                loadProfile();
            } catch(e) { showToast('Error saving settings'); }
        }

        // ==========================================
        // Repositories
        // ==========================================
        async function loadRepos() {
            try {
                const res = await fetch('/api/platform/repositories');
                const repos = await res.json();
                document.getElementById('nav-repo-count').innerText = repos.length;
                document.getElementById('stat-repos-count').innerText = repos.length;

                const grid = document.getElementById('repo-cards-grid');
                const select = document.getElementById('repo-switcher-select');
                grid.innerHTML = '';
                select.innerHTML = '';

                repos.forEach(r => {
                    // Option in top bar
                    const opt = document.createElement('option');
                    opt.value = r.name;
                    opt.innerText = r.name;
                    if (r.name === activeRepo) opt.selected = true;
                    select.appendChild(opt);

                    // Card in view
                    const card = document.createElement('div');
                    card.className = 'glass-card';
                    card.style.cssText = 'padding: 22px; margin-bottom: 0;';
                    card.innerHTML = `
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                            <div>
                                <strong style="font-size: 16px; color: #5bb4ff; cursor: pointer;" onclick="changeActiveRepo('${r.name}'); showView('code', null);">${r.name}</strong>
                                <span style="font-size: 11px; padding: 2px 8px; border-radius: 10px; border: 1px solid var(--glass-border); margin-left: 8px; color: var(--text-muted);">${r.visibility}</span>
                            </div>
                            <span style="font-size: 12px; color: var(--text-muted);"><i class="fa-regular fa-star"></i> ${r.stars}</span>
                        </div>
                        <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px; line-height: 1.5;">${r.description}</p>
                        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--text-muted);">
                            <span>Default: <code>${r.default_branch}</code></span>
                            ${r.is_active_deployment ? '<span style="color: #00ffaa; font-weight: 700;"><i class="fa-solid fa-cube"></i> Connected to Blue/Green</span>' : ''}
                        </div>
                    `;
                    grid.appendChild(card);
                });
            } catch(e) { console.error(e); }
        }

        async function createNewRepository(e) {
            e.preventDefault();
            const body = {
                name: document.getElementById('new-repo-name').value,
                description: document.getElementById('new-repo-desc').value,
                visibility: document.getElementById('new-repo-visibility').value
            };
            try {
                const res = await fetch('/api/platform/repositories', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(body)
                });
                const data = await res.json();
                if (data.success) {
                    showToast('Created repository: ' + body.name);
                    loadRepos();
                    showView('repositories', null);
                } else {
                    showToast(data.error || 'Failed');
                }
            } catch(e) { showToast('Create repository error'); }
        }

        function changeActiveRepo(repoName) {
            activeRepo = repoName;
            showToast('Switched active repository to ' + repoName);
            loadFiles();
        }

        // ==========================================
        // Code Explorer & File Editor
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
            } catch(e) { console.error(e); }
        }

        async function openCodeFile(path, isDir) {
            if (isDir) {
                showToast('Folder: ' + path);
                return;
            }
            try {
                const res = await fetch('/api/github/file_content?path=' + encodeURIComponent(path) + '&repo=' + encodeURIComponent(activeRepo));
                const data = await res.json();
                currentFile = path;
                document.getElementById('editor-title').innerText = path;
                document.getElementById('editor-content').value = data.content;
                document.getElementById('code-editor-box').style.display = 'block';
                document.getElementById('code-editor-box').scrollIntoView({ behavior: 'smooth' });
            } catch(e) { showToast('Error reading file'); }
        }

        async function saveActiveFile() {
            const content = document.getElementById('editor-content').value;
            try {
                const res = await fetch('/api/github/save_file', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ path: currentFile, content: content, repo: activeRepo })
                });
                showToast('Committed changes to ' + currentFile);
                loadCommits();
            } catch(e) { showToast('Error saving file'); }
        }

        // ==========================================
        // Commits
        // ==========================================
        async function loadCommits() {
            try {
                const res = await fetch('/api/github/commits');
                const commits = await res.json();
                const list = document.getElementById('commits-log-list');
                list.innerHTML = '';
                commits.forEach(c => {
                    const div = document.createElement('div');
                    div.style.cssText = 'padding: 16px; border-bottom: 1px solid rgba(255,255,255,0.04); display: flex; justify-content: space-between; align-items: center;';
                    div.innerHTML = `
                        <div>
                            <strong style="color: #fff; font-size: 14px;">${c.subject}</strong>
                            <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
                                <i class="fa-regular fa-user"></i> ${c.author} &bull; ${c.date}
                            </div>
                        </div>
                        <span style="font-family: 'JetBrains Mono'; font-size: 12px; color: #5bb4ff; background: rgba(255,255,255,0.05); padding: 4px 10px; border-radius: 8px;">${c.sha}</span>
                    `;
                    list.appendChild(div);
                });
            } catch(e) { console.error(e); }
        }

        // ==========================================
        // Pull Requests & Issues
        // ==========================================
        async function loadPRs() {
            try {
                const res = await fetch('/api/platform/prs?repo=' + encodeURIComponent(activeRepo));
                const prs = await res.json();
                const container = document.getElementById('pr-stream-list');
                container.innerHTML = '';
                prs.forEach(pr => {
                    const div = document.createElement('div');
                    div.style.cssText = 'background: rgba(10, 14, 22, 0.6); border: 1px solid var(--glass-border); border-radius: 16px; padding: 20px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center;';
                    div.innerHTML = `
                        <div>
                            <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 6px;">
                                <span style="font-size: 11px; padding: 2px 8px; border-radius: 6px; background: ${pr.status==='open'?'rgba(0,255,170,0.15)':'rgba(168,85,247,0.15)'}; color: ${pr.status==='open'?'#00ffaa':'#a855f7'}; font-weight: 700; text-transform: uppercase;">${pr.status}</span>
                                <strong style="font-size: 15px; color: #fff;">#${pr.id} ${pr.title}</strong>
                            </div>
                            <div style="font-size: 12px; color: var(--text-muted);">
                                ${pr.author} wants to merge <code>${pr.source_branch}</code> &rarr; <code>${pr.target_branch}</code> &bull; ${pr.created_at}
                            </div>
                        </div>
                        <div>
                            ${pr.status === 'open' ? `
                                <button class="btn-skeuo btn-green" onclick="mergePR(${pr.id})"><i class="fa-solid fa-code-merge"></i> Merge & Promote Green</button>
                            ` : '<span style="color: #a855f7; font-weight: 700; font-size: 13px;">MERGED</span>'}
                        </div>
                    `;
                    container.appendChild(div);
                });
            } catch(e) { console.error(e); }
        }

        async function mergePR(id) {
            try {
                const res = await fetch('/api/platform/merge_pr', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ pr_id: id })
                });
                showToast('PR #' + id + ' merged! Traffic promoted to Green.');
                loadPRs();
                fetchLiveStatus();
            } catch(e) { showToast('Merge error'); }
        }

        async function loadIssues() {
            try {
                const res = await fetch('/api/platform/issues?repo=' + encodeURIComponent(activeRepo));
                const issues = await res.json();
                const container = document.getElementById('issues-stream-list');
                container.innerHTML = '';
                issues.forEach(i => {
                    const div = document.createElement('div');
                    div.style.cssText = 'background: rgba(10, 14, 22, 0.6); border: 1px solid var(--glass-border); border-radius: 16px; padding: 18px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;';
                    div.innerHTML = `
                        <div>
                            <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 6px;">
                                <i class="fa-regular fa-circle-dot" style="color: #00ffaa;"></i>
                                <strong style="color: #fff; font-size: 14px;">#${i.id} ${i.title}</strong>
                            </div>
                            <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">${i.body}</p>
                            <span style="font-size: 11px; color: var(--text-muted);">opened by ${i.author} &bull; ${i.created_at}</span>
                        </div>
                    `;
                    container.appendChild(div);
                });
            } catch(e) { console.error(e); }
        }

        function openNewIssueModal() {
            const title = prompt('Issue Title:');
            if (!title) return;
            const body = prompt('Issue Description:');
            fetch('/api/platform/issues', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ repo: activeRepo, title: title, body: body || '' })
            }).then(() => {
                showToast('Issue created');
                loadIssues();
            });
        }

        function openNewPrModal() {
            const title = prompt('Pull Request Title:');
            if (!title) return;
            fetch('/api/platform/prs', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ repo: activeRepo, title: title, body: '', source_branch: 'develop', target_branch: 'main' })
            }).then(() => {
                showToast('Pull Request created');
                loadPRs();
            });
        }

        // ==========================================
        // Actions CI/CD
        // ==========================================
        async function loadActions() {
            try {
                const res = await fetch('/api/platform/actions?repo=' + encodeURIComponent(activeRepo));
                const runs = await res.json();
                const container = document.getElementById('actions-stream-list');
                container.innerHTML = '';
                runs.forEach(r => {
                    const div = document.createElement('div');
                    div.style.cssText = 'background: rgba(10, 14, 22, 0.6); border: 1px solid var(--glass-border); border-radius: 16px; padding: 18px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;';
                    div.innerHTML = `
                        <div>
                            <div style="display: flex; gap: 10px; align-items: center; margin-bottom: 4px;">
                                <i class="fa-solid fa-circle-check" style="color: #00ffaa;"></i>
                                <strong style="color: #fff; font-size: 14px;">${r.name}</strong>
                                <span style="font-family: 'JetBrains Mono'; font-size: 11px; padding: 2px 8px; border-radius: 6px; background: rgba(255,255,255,0.05);">${r.commit_sha}</span>
                            </div>
                            <span style="font-size: 12px; color: var(--text-muted);">${r.event} on branch <code>${r.branch}</code> &bull; Duration: ${r.duration} &bull; ${r.created_at}</span>
                        </div>
                        <span style="color: #00ffaa; font-weight: 700; font-size: 12px;">PASSED</span>
                    `;
                    container.appendChild(div);
                });
            } catch(e) { console.error(e); }
        }

        async function triggerWorkflowDispatch() {
            try {
                const res = await fetch('/api/platform/actions/dispatch', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ repo: activeRepo })
                });
                showToast('🚀 Workflow dispatched!');
                loadActions();
            } catch(e) { showToast('Dispatch error'); }
        }

        // ==========================================
        // Live Blue-Green Deployment & Telemetry
        // ==========================================
        async function fetchLiveStatus() {
            try {
                const res = await fetch('/api/gateway/status');
                const data = await res.json();
                currentTarget = data.active_target;

                document.getElementById('top-live-ingress').innerText = currentTarget.toUpperCase();
                document.getElementById('stat-ingress').innerText = currentTarget.toUpperCase() + (currentTarget==='blue'?' (8001)':' (8002)');

                if (currentTarget === 'blue') {
                    document.getElementById('bg-badge-blue').innerText = 'ACTIVE INGRESS';
                    document.getElementById('bg-badge-blue').style.color = '#5bb4ff';
                    document.getElementById('bg-badge-green').innerText = 'STANDBY';
                    document.getElementById('bg-badge-green').style.color = 'var(--text-muted)';
                } else {
                    document.getElementById('bg-badge-green').innerText = 'ACTIVE INGRESS';
                    document.getElementById('bg-badge-green').style.color = '#00ffaa';
                    document.getElementById('bg-badge-blue').innerText = 'STANDBY';
                    document.getElementById('bg-badge-blue').style.color = 'var(--text-muted)';
                }

                if (data.blue) {
                    document.getElementById('bg-uptime-blue').innerText = Math.round(data.blue.uptime_seconds || 0) + 's';
                    document.getElementById('bg-health-blue').innerText = data.blue.status === 'healthy' ? '200 OK' : '503 ERR';
                    document.getElementById('bg-health-blue').style.color = data.blue.status === 'healthy' ? '#00ffaa' : '#ff4766';
                }
                if (data.green) {
                    document.getElementById('bg-uptime-green').innerText = Math.round(data.green.uptime_seconds || 0) + 's';
                    document.getElementById('bg-health-green').innerText = data.green.status === 'healthy' ? '200 OK' : '503 ERR';
                    document.getElementById('bg-health-green').style.color = data.green.status === 'healthy' ? '#00ffaa' : '#ff4766';
                }
            } catch(e) {}
        }

        async function switchTraffic(target) {
            try {
                await fetch('/api/gateway/switch', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ target: target })
                });
                showToast('Ingress routed to ' + target.toUpperCase());
                fetchLiveStatus();
            } catch(e) { showToast('Switch error'); }
        }

        async function toggleSimulatedFailure() {
            try {
                const port = currentTarget === 'blue' ? 8001 : 8002;
                await fetch(`http://localhost:${port}/simulate-failure`, { method: 'POST' });
                showToast('Chaos fault injected into ' + currentTarget.toUpperCase());
                setTimeout(async () => {
                    const healRes = await fetch('/api/ai/heal', { method: 'POST' });
                    const healData = await healRes.json();
                    if (healData.action_taken === 'AUTONOMOUS_ROLLBACK_EXECUTED') {
                        showToast(`🤖 AI Pilot Auto-Healed: Rerouted to ${healData.to_cluster.toUpperCase()}`);
                    }
                    fetchLiveStatus();
                }, 1500);
            } catch(e) { showToast('Chaos error'); }
        }

        // ==========================================
        // AI Pilot Chat
        // ==========================================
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

            try {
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
            } catch(e) {}
        }

        // ==========================================
        // Home Feed Activity
        // ==========================================
        function loadHome() {
            const stream = document.getElementById('home-activity-stream');
            stream.innerHTML = `
                <tr>
                    <td><span style="color: #00ffaa; font-weight: 700;"><i class="fa-solid fa-code-commit"></i> Push</span></td>
                    <td>cloud-release-platform</td>
                    <td>e41e7a7: add zero-dependency one-click startup launchers</td>
                    <td>10m ago</td>
                </tr>
                <tr>
                    <td><span style="color: #5bb4ff; font-weight: 700;"><i class="fa-solid fa-bolt"></i> Deployment</span></td>
                    <td>cloud-release-platform</td>
                    <td>Blue cluster promoted to active ingress (Port 8001)</td>
                    <td>15m ago</td>
                </tr>
                <tr>
                    <td><span style="color: #a855f7; font-weight: 700;"><i class="fa-solid fa-play"></i> CI/CD</span></td>
                    <td>cloud-release-platform</td>
                    <td>GitHub Actions workflow run completed (17/17 tests passed)</td>
                    <td>25m ago</td>
                </tr>
            `;
        }

        // Initialize Everything
        loadProfile();
        loadRepos();
        loadHome();
        fetchLiveStatus();
        setInterval(fetchLiveStatus, 3000);
    </script>
</body>
</html>
"""

# =============================================================================
# Platform REST APIs (Profile, Multi-Repo, Issues, PRs, Actions)
# =============================================================================

@app.route("/")
def index():
    return render_template_string(MASTER_TEMPLATE)

@app.route("/api/platform/profile", methods=["GET", "POST"])
def platform_profile():
    conn = get_db()
    cursor = conn.cursor()
    if request.method == "POST":
        data = request.get_json() or {}
        cursor.execute("""
            UPDATE profile SET display_name=?, email=?, bio=?, company=?, location=?, ssh_key=?
            WHERE id=1
        """, (data.get("display_name"), data.get("email"), data.get("bio"), data.get("company"), data.get("location"), data.get("ssh_key")))
        conn.commit()
        conn.close()
        return jsonify({"success": True})
    else:
        cursor.execute("SELECT * FROM profile WHERE id=1")
        row = dict(cursor.fetchone() or {})
        conn.close()
        return jsonify(row)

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

        # Create folder in storage/repos
        repo_dir = os.path.join(BASE_DIR, "storage", "repos", name)
        os.makedirs(repo_dir, exist_ok=True)
        # Create default README.md
        readme_path = os.path.join(repo_dir, "README.md")
        if not os.path.exists(readme_path):
            with open(readme_path, "w") as f:
                f.write(f"# {name}\n\n{desc}\n")

        try:
            cursor.execute("""
                INSERT INTO repositories (name, description, visibility, default_branch, stars, forks, created_at, is_active_deployment)
                VALUES (?, ?, ?, 'main', 0, 0, ?, 0)
            """, (name, desc, vis, now))
            conn.commit()
            conn.close()
            return jsonify({"success": True, "name": name})
        except Exception as e:
            conn.close()
            return jsonify({"success": False, "error": str(e)}), 400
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
            entries.append({
                "name": item,
                "path": item,
                "is_dir": is_dir,
                "desc": desc
            })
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
            subprocess.run(["git", "commit", "-m", f"update: {rel_path} via Web Studio"], cwd=BASE_DIR, capture_output=True)
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/github/commits")
def github_commits():
    commits = []
    try:
        proc = subprocess.run(
            ["git", "log", "-n", "15", "--pretty=format:%h|%an|%s|%cd"],
            cwd=BASE_DIR, capture_output=True, text=True
        )
        for line in proc.stdout.strip().split("\n"):
            if not line:
                continue
            parts = line.split("|")
            if len(parts) >= 4:
                commits.append({"sha": parts[0], "author": parts[1], "subject": parts[2], "date": parts[3]})
    except Exception:
        commits = [{"sha": "HEAD", "author": "devops", "subject": "Local commit", "date": "Now"}]
    return jsonify(commits)

@app.route("/api/platform/prs", methods=["GET", "POST"])
def platform_prs():
    conn = get_db()
    cursor = conn.cursor()
    if request.method == "POST":
        data = request.get_json() or {}
        now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        cursor.execute("""
            INSERT INTO pull_requests (repo_name, title, body, author, source_branch, target_branch, status, created_at)
            VALUES (?, ?, ?, 'ramlokesh05', ?, ?, 'open', ?)
        """, (data.get("repo", "cloud-release-platform"), data.get("title"), data.get("body"), data.get("source_branch", "develop"), data.get("target_branch", "main"), now))
        conn.commit()
        conn.close()
        return jsonify({"success": True})
    else:
        repo = request.args.get("repo", "cloud-release-platform")
        cursor.execute("SELECT * FROM pull_requests WHERE repo_name=? ORDER BY id DESC", (repo,))
        rows = [dict(r) for r in cursor.fetchall()]
        conn.close()
        return jsonify(rows)

@app.route("/api/platform/merge_pr", methods=["POST"])
def platform_merge_pr():
    global active_target
    data = request.get_json() or {}
    pr_id = data.get("pr_id")
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE pull_requests SET status='merged' WHERE id=?", (pr_id,))
    conn.commit()
    conn.close()
    active_target = "green"
    return jsonify({"success": True, "message": f"PR #{pr_id} merged! Candidate Green cluster promoted."})

@app.route("/api/platform/issues", methods=["GET", "POST"])
def platform_issues():
    conn = get_db()
    cursor = conn.cursor()
    if request.method == "POST":
        data = request.get_json() or {}
        now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        cursor.execute("""
            INSERT INTO issues (repo_name, title, body, author, status, created_at)
            VALUES (?, ?, ?, 'ramlokesh05', 'open', ?)
        """, (data.get("repo", "cloud-release-platform"), data.get("title"), data.get("body"), now))
        conn.commit()
        conn.close()
        return jsonify({"success": True})
    else:
        repo = request.args.get("repo", "cloud-release-platform")
        cursor.execute("SELECT * FROM issues WHERE repo_name=? ORDER BY id DESC", (repo,))
        rows = [dict(r) for r in cursor.fetchall()]
        conn.close()
        return jsonify(rows)

@app.route("/api/platform/actions", methods=["GET"])
def platform_actions():
    repo = request.args.get("repo", "cloud-release-platform")
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM workflow_runs WHERE repo_name=? ORDER BY id DESC", (repo,))
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return jsonify(rows)

@app.route("/api/platform/actions/dispatch", methods=["POST"])
def platform_actions_dispatch():
    data = request.get_json() or {}
    repo = data.get("repo", "cloud-release-platform")
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO workflow_runs (repo_name, name, event, branch, commit_sha, status, conclusion, duration, created_at)
        VALUES (?, 'Cloud Blue-Green CI/CD & AI Guardrail Pipeline', 'workflow_dispatch', 'main', 'HEAD', 'completed', 'success', '18s', ?)
    """, (repo, now))
    conn.commit()
    conn.close()
    return jsonify({"success": True})

# =============================================================================
# Gateway & Blue/Green Ingress Handlers
# =============================================================================

@app.route("/api/gateway/status")
def gateway_status():
    blue_data = None
    green_data = None
    try:
        r = requests.get(f"{BLUE_URL}/api/status", timeout=1.5)
        blue_data = r.json()
    except Exception as e:
        blue_data = {"status": "unhealthy", "error": str(e)}

    try:
        r = requests.get(f"{GREEN_URL}/api/status", timeout=1.5)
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
    active_target = new_target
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
