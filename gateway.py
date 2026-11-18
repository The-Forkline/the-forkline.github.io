"""
Central Controller & Unified Dashboard for Cloud Release Platform.
Runs Blue (8001), Green (8002), and the Reverse Proxy / Unified Glassmorphic Dashboard (8000).
"""

import os
import sys
import time
import requests
from datetime import datetime, timezone
from flask import Flask, request, jsonify, render_template_string, Response

app = Flask(__name__)

# State
active_target = "blue"  # 'blue' or 'green'
release_history = [
    {
        "id": "rel-001",
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
        "version": "1.0.0",
        "target": "blue",
        "status": "PROMOTED",
        "reason": "Initial baseline deployment to Blue cluster"
    }
]

BLUE_URL = "http://127.0.0.1:8001"
GREEN_URL = "http://127.0.0.1:8002"

HTML_TEMPLATE = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cloud Release Platform | Quantum Gateway</title>
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <!-- FontAwesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">

    <style>
        :root {
            --bg-deep: #07090e;
            --blue-glow: rgba(0, 150, 255, 0.45);
            --blue-primary: #0088ff;
            --blue-gradient: linear-gradient(135deg, #00d2ff 0%, #0066ff 100%);
            --green-glow: rgba(0, 255, 170, 0.45);
            --green-primary: #00e699;
            --green-gradient: linear-gradient(135deg, #00ffa3 0%, #00b074 100%);
            --card-glass: rgba(18, 24, 38, 0.55);
            --card-glass-hover: rgba(26, 34, 54, 0.75);
            --glass-border: rgba(255, 255, 255, 0.08);
            --glass-border-highlight: rgba(255, 255, 255, 0.18);
            --skeuo-shadow: 
                0 20px 50px rgba(0, 0, 0, 0.6),
                inset 0 1px 1px rgba(255, 255, 255, 0.15),
                inset 0 -1px 2px rgba(0, 0, 0, 0.5);
            --skeuo-btn-shadow:
                0 10px 25px rgba(0, 0, 0, 0.4),
                inset 0 1px 1px rgba(255, 255, 255, 0.3),
                inset 0 -2px 4px rgba(0, 0, 0, 0.4);
            --text-main: #f0f4fc;
            --text-muted: #8a99b5;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            user-select: none;
        }

        body {
            font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
            background: radial-gradient(circle at 15% 15%, #141c2f 0%, #07090e 55%, #030508 100%);
            min-height: 100vh;
            color: var(--text-main);
            overflow-x: hidden;
            position: relative;
            padding: 36px 24px 60px;
        }

        /* Ambient Liquid Mesh Background */
        body::before {
            content: '';
            position: fixed;
            top: -20%;
            left: -15%;
            width: 70vw;
            height: 70vw;
            background: radial-gradient(circle, rgba(0, 119, 255, 0.12) 0%, rgba(0,0,0,0) 65%);
            filter: blur(80px);
            z-index: 0;
            pointer-events: none;
            animation: floatGlow 18s ease-in-out infinite alternate;
        }

        body::after {
            content: '';
            position: fixed;
            bottom: -20%;
            right: -15%;
            width: 70vw;
            height: 70vw;
            background: radial-gradient(circle, rgba(0, 255, 170, 0.10) 0%, rgba(0,0,0,0) 65%);
            filter: blur(80px);
            z-index: 0;
            pointer-events: none;
            animation: floatGlow 22s ease-in-out infinite alternate-reverse;
        }

        @keyframes floatGlow {
            0% { transform: translate(0, 0) scale(1); }
            100% { transform: translate(60px, 40px) scale(1.15); }
        }

        .container {
            max-width: 1360px;
            margin: 0 auto;
            position: relative;
            z-index: 1;
        }

        /* Liquid Glass Navigation Bar */
        .glass-nav {
            background: var(--card-glass);
            backdrop-filter: blur(28px);
            -webkit-backdrop-filter: blur(28px);
            border: 1px solid var(--glass-border);
            border-radius: 24px;
            padding: 18px 32px;
            box-shadow: var(--skeuo-shadow);
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 36px;
            position: sticky;
            top: 20px;
            z-index: 100;
        }

        .brand-cluster {
            display: flex;
            align-items: center;
            gap: 16px;
        }

        .brand-gem {
            width: 48px;
            height: 48px;
            border-radius: 14px;
            background: linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.03) 100%),
                        linear-gradient(135deg, #0077ff, #00ffaa);
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 8px 20px rgba(0, 119, 255, 0.35),
                        inset 0 1px 1px rgba(255, 255, 255, 0.4);
            font-size: 20px;
            color: #fff;
        }

        .brand-text h1 {
            font-size: 20px;
            font-weight: 700;
            letter-spacing: -0.5px;
            background: linear-gradient(180deg, #ffffff 0%, #b8c7e0 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        .brand-text span {
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: var(--text-muted);
        }

        .gateway-status-pill {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 22px;
            border-radius: 40px;
            background: rgba(0, 0, 0, 0.4);
            border: 1px solid var(--glass-border-highlight);
            box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.5);
        }

        .pulse-dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: #00ffaa;
            box-shadow: 0 0 12px #00ffaa;
            animation: radar 2s infinite ease-in-out;
        }

        @keyframes radar {
            0% { transform: scale(0.9); opacity: 0.8; }
            50% { transform: scale(1.3); opacity: 1; }
            100% { transform: scale(0.9); opacity: 0.8; }
        }

        .pill-label {
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            color: var(--text-muted);
            letter-spacing: 1px;
        }

        .pill-val {
            font-family: 'JetBrains Mono', monospace;
            font-size: 13px;
            font-weight: 700;
            color: #fff;
        }

        /* Hero Switcher Ribbon */
        .switcher-glass-deck {
            background: var(--card-glass);
            backdrop-filter: blur(35px);
            border: 1px solid var(--glass-border);
            border-radius: 32px;
            padding: 40px 48px;
            box-shadow: var(--skeuo-shadow);
            margin-bottom: 40px;
            display: grid;
            grid-template-columns: 1.2fr 1fr;
            gap: 40px;
            align-items: center;
            position: relative;
            overflow: hidden;
        }

        .switcher-glass-deck::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 1px;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent);
        }

        .hero-info h2 {
            font-size: 32px;
            font-weight: 800;
            letter-spacing: -1px;
            margin-bottom: 12px;
            line-height: 1.2;
        }

        .hero-info p {
            color: var(--text-muted);
            font-size: 15px;
            line-height: 1.6;
            margin-bottom: 24px;
        }

        .traffic-route-badge {
            display: inline-flex;
            align-items: center;
            gap: 12px;
            padding: 8px 18px;
            border-radius: 12px;
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid var(--glass-border);
            font-size: 13px;
            font-family: 'JetBrains Mono', monospace;
        }

        /* Skeuomorphic Switch Control */
        .skeuo-switch-card {
            background: rgba(10, 14, 22, 0.7);
            border: 1px solid var(--glass-border-highlight);
            border-radius: 28px;
            padding: 28px;
            box-shadow: inset 0 4px 12px rgba(0, 0, 0, 0.7), 0 10px 25px rgba(0,0,0,0.3);
            display: flex;
            flex-direction: column;
            gap: 20px;
        }

        .switch-title {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .switch-title span {
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: var(--text-muted);
        }

        .active-env-indicator {
            font-size: 12px;
            padding: 4px 12px;
            border-radius: 20px;
            font-weight: 700;
            text-transform: uppercase;
        }

        .env-blue-ind {
            background: rgba(0, 136, 255, 0.2);
            color: #5bb4ff;
            border: 1px solid rgba(0, 136, 255, 0.4);
            box-shadow: 0 0 12px rgba(0, 136, 255, 0.3);
        }

        .env-green-ind {
            background: rgba(0, 230, 153, 0.2);
            color: #00ffaa;
            border: 1px solid rgba(0, 230, 153, 0.4);
            box-shadow: 0 0 12px rgba(0, 230, 153, 0.3);
        }

        .skeuo-toggle-rack {
            display: grid;
            grid-template-columns: 1fr 1fr;
            background: #090c12;
            padding: 6px;
            border-radius: 20px;
            box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.8), 0 1px 1px rgba(255, 255, 255, 0.05);
            position: relative;
        }

        .toggle-btn {
            border: none;
            outline: none;
            padding: 16px 20px;
            border-radius: 16px;
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 14px;
            font-weight: 700;
            color: var(--text-muted);
            background: transparent;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
            position: relative;
            z-index: 2;
        }

        .toggle-btn:hover {
            color: #fff;
        }

        .toggle-btn.active-blue {
            background: var(--blue-gradient);
            color: #fff;
            box-shadow: var(--skeuo-btn-shadow), 0 0 30px var(--blue-glow);
        }

        .toggle-btn.active-green {
            background: var(--green-gradient);
            color: #07090e;
            box-shadow: var(--skeuo-btn-shadow), 0 0 30px var(--green-glow);
        }

        .switch-action-bar {
            display: flex;
            gap: 12px;
        }

        .action-button {
            flex: 1;
            padding: 14px 18px;
            border-radius: 16px;
            border: 1px solid var(--glass-border-highlight);
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 13px;
            font-weight: 700;
            color: #fff;
            background: linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.01) 100%), #141a27;
            box-shadow: var(--skeuo-btn-shadow);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            transition: all 0.25s ease;
        }

        .action-button:hover {
            background: linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 100%), #1b2334;
            transform: translateY(-2px);
            box-shadow: 0 12px 25px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.4);
        }

        .action-button:active {
            transform: translateY(1px);
            box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.7);
        }

        .action-button.fail-test {
            color: #ff5b79;
            border-color: rgba(255, 91, 121, 0.3);
        }

        .action-button.fail-test:hover {
            box-shadow: 0 0 25px rgba(255, 91, 121, 0.35);
        }

        /* Two Environments Side-by-Side Deck */
        .environments-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 32px;
            margin-bottom: 40px;
        }

        .env-card {
            background: var(--card-glass);
            backdrop-filter: blur(28px);
            border: 1px solid var(--glass-border);
            border-radius: 28px;
            padding: 36px;
            box-shadow: var(--skeuo-shadow);
            position: relative;
            overflow: hidden;
            transition: transform 0.35s ease, border-color 0.35s ease;
        }

        .env-card:hover {
            transform: translateY(-4px);
            border-color: var(--glass-border-highlight);
            background: var(--card-glass-hover);
        }

        .env-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 4px;
        }

        .env-card.card-blue::before {
            background: var(--blue-gradient);
            box-shadow: 0 0 20px #0088ff;
        }

        .env-card.card-green::before {
            background: var(--green-gradient);
            box-shadow: 0 0 20px #00e699;
        }

        .env-card-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 28px;
        }

        .env-title-group {
            display: flex;
            align-items: center;
            gap: 16px;
        }

        .env-icon-box {
            width: 52px;
            height: 52px;
            border-radius: 18px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
        }

        .card-blue .env-icon-box {
            background: rgba(0, 136, 255, 0.15);
            color: #0099ff;
            border: 1px solid rgba(0, 136, 255, 0.3);
            box-shadow: 0 8px 25px rgba(0, 136, 255, 0.25);
        }

        .card-green .env-icon-box {
            background: rgba(0, 230, 153, 0.15);
            color: #00ffaa;
            border: 1px solid rgba(0, 230, 153, 0.3);
            box-shadow: 0 8px 25px rgba(0, 230, 153, 0.25);
        }

        .env-title-group h3 {
            font-size: 22px;
            font-weight: 800;
            letter-spacing: -0.5px;
        }

        .env-title-group span {
            font-family: 'JetBrains Mono', monospace;
            font-size: 12px;
            color: var(--text-muted);
        }

        .env-badge {
            padding: 6px 14px;
            border-radius: 30px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1.2px;
        }

        .badge-live {
            background: rgba(255, 255, 255, 0.12);
            color: #fff;
            border: 1px solid rgba(255, 255, 255, 0.25);
            box-shadow: 0 0 15px rgba(255, 255, 255, 0.2);
        }

        .badge-standby {
            background: rgba(0, 0, 0, 0.35);
            color: var(--text-muted);
            border: 1px solid var(--glass-border);
        }

        .telemetry-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 16px;
            margin-bottom: 28px;
        }

        .telemetry-cell {
            background: rgba(10, 14, 22, 0.5);
            border: 1px solid var(--glass-border);
            border-radius: 18px;
            padding: 16px 20px;
            box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.4);
        }

        .telemetry-label {
            font-size: 11px;
            font-weight: 600;
            color: var(--text-muted);
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 6px;
        }

        .telemetry-value {
            font-family: 'JetBrains Mono', monospace;
            font-size: 17px;
            font-weight: 700;
            color: #fff;
        }

        .telemetry-value.healthy {
            color: #00ffaa;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .telemetry-value.unhealthy {
            color: #ff4766;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .env-link-bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-top: 18px;
            border-top: 1px solid var(--glass-border);
        }

        .direct-link {
            font-family: 'JetBrains Mono', monospace;
            font-size: 13px;
            color: var(--text-muted);
            text-decoration: none;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: color 0.2s;
        }

        .direct-link:hover {
            color: #fff;
        }

        /* Release Audit Log Drawer */
        .history-card {
            background: var(--card-glass);
            backdrop-filter: blur(28px);
            border: 1px solid var(--glass-border);
            border-radius: 28px;
            padding: 32px 36px;
            box-shadow: var(--skeuo-shadow);
        }

        .history-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
        }

        .history-header h3 {
            font-size: 18px;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .history-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
        }

        .history-table th {
            text-align: left;
            padding: 14px 18px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: var(--text-muted);
            border-bottom: 1px solid var(--glass-border);
        }

        .history-table td {
            padding: 16px 18px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.04);
            font-family: 'JetBrains Mono', monospace;
            font-size: 13px;
        }

        .history-table tr:hover td {
            background: rgba(255, 255, 255, 0.02);
        }

        .badge-target {
            padding: 4px 10px;
            border-radius: 8px;
            font-weight: 700;
            font-size: 11px;
            text-transform: uppercase;
        }

        .badge-target.blue {
            background: rgba(0, 136, 255, 0.2);
            color: #62b5ff;
            border: 1px solid rgba(0, 136, 255, 0.4);
        }

        .badge-target.green {
            background: rgba(0, 230, 153, 0.2);
            color: #00ffaa;
            border: 1px solid rgba(0, 230, 153, 0.4);
        }

        /* Toast notifications */
        .toast {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: rgba(18, 24, 38, 0.95);
            backdrop-filter: blur(20px);
            border: 1px solid var(--glass-border-highlight);
            border-radius: 16px;
            padding: 16px 24px;
            box-shadow: 0 15px 35px rgba(0,0,0,0.6);
            display: flex;
            align-items: center;
            gap: 12px;
            color: #fff;
            font-size: 14px;
            font-weight: 600;
            transform: translateY(100px);
            opacity: 0;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            z-index: 999;
        }

        .toast.show {
            transform: translateY(0);
            opacity: 1;
        }

        @media (max-width: 992px) {
            .switcher-glass-deck {
                grid-template-columns: 1fr;
            }
            .environments-grid {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Liquid Glass Navigation -->
        <nav class="glass-nav">
            <div class="brand-cluster">
                <div class="brand-gem">
                    <i class="fa-solid fa-cloud-arrow-up"></i>
                </div>
                <div class="brand-text">
                    <h1>Cloud Release Platform</h1>
                    <span>Blue / Green Orchestration Fabric</span>
                </div>
            </div>

            <div class="gateway-status-pill">
                <div class="pulse-dot"></div>
                <span class="pill-label">Gateway:</span>
                <span class="pill-val">Port 8000</span>
            </div>
        </nav>

        <!-- Hero Blue-Green Switcher Deck -->
        <section class="switcher-glass-deck">
            <div class="hero-info">
                <h2>Traffic Routing Controller</h2>
                <p>
                    Precision live-traffic switcher. Promote releases instantaneously between isolated environments without dropped connections or downtime.
                </p>
                <div class="traffic-route-badge">
                    <i class="fa-solid fa-route" style="color: #00e699;"></i>
                    Active Ingress Route: <strong id="hero-target-label" style="text-transform: uppercase; color: #fff;">BLUE (Port 8001)</strong>
                </div>
            </div>

            <div class="skeuo-switch-card">
                <div class="switch-title">
                    <span>Live Switcher</span>
                    <div id="active-env-badge" class="active-env-indicator env-blue-ind">Serving Blue</div>
                </div>

                <div class="skeuo-toggle-rack">
                    <button id="btn-switch-blue" class="toggle-btn active-blue" onclick="switchTraffic('blue')">
                        <i class="fa-solid fa-water"></i> Route to Blue
                    </button>
                    <button id="btn-switch-green" class="toggle-btn" onclick="switchTraffic('green')">
                        <i class="fa-solid fa-leaf"></i> Route to Green
                    </button>
                </div>

                <div class="switch-action-bar">
                    <button class="action-button" onclick="triggerRollback()">
                        <i class="fa-solid fa-rotate-left"></i> Rollback
                    </button>
                    <button class="action-button fail-test" onclick="toggleSimulatedFailure()">
                        <i class="fa-solid fa-triangle-exclamation"></i> Simulate Failure
                    </button>
                </div>
            </div>
        </section>

        <!-- Dual Side-by-Side Blue vs Green Telemetry Grid -->
        <div class="environments-grid">
            <!-- Blue Environment Card -->
            <div class="env-card card-blue" id="card-blue">
                <div class="env-card-header">
                    <div class="env-title-group">
                        <div class="env-icon-box">
                            <i class="fa-solid fa-cube"></i>
                        </div>
                        <div>
                            <h3>Blue Environment</h3>
                            <span>Cluster Instance A &bull; Port 8001</span>
                        </div>
                    </div>
                    <div id="blue-live-tag" class="env-badge badge-live">LIVE INGRESS</div>
                </div>

                <div class="telemetry-grid">
                    <div class="telemetry-cell">
                        <div class="telemetry-label">Version</div>
                        <div class="telemetry-value" id="blue-version">v1.0.0</div>
                    </div>
                    <div class="telemetry-cell">
                        <div class="telemetry-label">Health Check</div>
                        <div class="telemetry-value healthy" id="blue-health">
                            <i class="fa-solid fa-circle-check"></i> <span>200 OK</span>
                        </div>
                    </div>
                    <div class="telemetry-cell">
                        <div class="telemetry-label">Uptime</div>
                        <div class="telemetry-value" id="blue-uptime">--</div>
                    </div>
                    <div class="telemetry-cell">
                        <div class="telemetry-label">Container State</div>
                        <div class="telemetry-value" style="color: #62b5ff;">UP (Healthy)</div>
                    </div>
                </div>

                <div class="env-link-bar">
                    <a href="http://localhost:8001" target="_blank" class="direct-link">
                        <span>Direct Access: http://localhost:8001</span>
                        <i class="fa-solid fa-arrow-up-right-from-square"></i>
                    </a>
                </div>
            </div>

            <!-- Green Environment Card -->
            <div class="env-card card-green" id="card-green">
                <div class="env-card-header">
                    <div class="env-title-group">
                        <div class="env-icon-box">
                            <i class="fa-solid fa-cubes"></i>
                        </div>
                        <div>
                            <h3>Green Environment</h3>
                            <span>Cluster Instance B &bull; Port 8002</span>
                        </div>
                    </div>
                    <div id="green-live-tag" class="env-badge badge-standby">STANDBY</div>
                </div>

                <div class="telemetry-grid">
                    <div class="telemetry-cell">
                        <div class="telemetry-label">Version</div>
                        <div class="telemetry-value" id="green-version">v2.0.0</div>
                    </div>
                    <div class="telemetry-cell">
                        <div class="telemetry-label">Health Check</div>
                        <div class="telemetry-value healthy" id="green-health">
                            <i class="fa-solid fa-circle-check"></i> <span>200 OK</span>
                        </div>
                    </div>
                    <div class="telemetry-cell">
                        <div class="telemetry-label">Uptime</div>
                        <div class="telemetry-value" id="green-uptime">--</div>
                    </div>
                    <div class="telemetry-cell">
                        <div class="telemetry-label">Container State</div>
                        <div class="telemetry-value" style="color: #00ffaa;">UP (Healthy)</div>
                    </div>
                </div>

                <div class="env-link-bar">
                    <a href="http://localhost:8002" target="_blank" class="direct-link">
                        <span>Direct Access: http://localhost:8002</span>
                        <i class="fa-solid fa-arrow-up-right-from-square"></i>
                    </a>
                </div>
            </div>
        </div>

        <!-- Release & Promotion Audit Trail -->
        <section class="history-card">
            <div class="history-header">
                <h3><i class="fa-solid fa-clock-rotate-left"></i> Release Audit Trail</h3>
                <span style="font-size: 12px; color: var(--text-muted); font-family: 'JetBrains Mono', monospace;">Immutable Record</span>
            </div>

            <table class="history-table">
                <thead>
                    <tr>
                        <th>Release ID</th>
                        <th>Timestamp</th>
                        <th>Version</th>
                        <th>Target Cluster</th>
                        <th>State</th>
                        <th>Audit Details</th>
                    </tr>
                </thead>
                <tbody id="audit-table-body">
                    <!-- Populated dynamically -->
                </tbody>
            </table>
        </section>
    </div>

    <div id="toast" class="toast">
        <i class="fa-solid fa-circle-info" style="color: #00d2ff;"></i>
        <span id="toast-text">Notification message</span>
    </div>

    <script>
        let currentTarget = 'blue';

        function showToast(msg) {
            const toast = document.getElementById('toast');
            document.getElementById('toast-text').innerText = msg;
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3500);
        }

        async function fetchStatus() {
            try {
                const res = await fetch('/api/gateway/status');
                const data = await res.json();
                
                currentTarget = data.active_target;
                updateSwitcherUI(currentTarget);

                // Update Blue Data
                if (data.blue && data.blue.status === 'healthy') {
                    document.getElementById('blue-version').innerText = 'v' + data.blue.version;
                    document.getElementById('blue-uptime').innerText = Math.round(data.blue.uptime_seconds) + 's';
                    document.getElementById('blue-health').innerHTML = '<i class="fa-solid fa-circle-check"></i> <span>200 OK</span>';
                    document.getElementById('blue-health').className = 'telemetry-value healthy';
                } else {
                    document.getElementById('blue-health').innerHTML = '<i class="fa-solid fa-circle-xmark"></i> <span>503 ERR</span>';
                    document.getElementById('blue-health').className = 'telemetry-value unhealthy';
                }

                // Update Green Data
                if (data.green && data.green.status === 'healthy') {
                    document.getElementById('green-version').innerText = 'v' + data.green.version;
                    document.getElementById('green-uptime').innerText = Math.round(data.green.uptime_seconds) + 's';
                    document.getElementById('green-health').innerHTML = '<i class="fa-solid fa-circle-check"></i> <span>200 OK</span>';
                    document.getElementById('green-health').className = 'telemetry-value healthy';
                } else {
                    document.getElementById('green-health').innerHTML = '<i class="fa-solid fa-circle-xmark"></i> <span>503 ERR</span>';
                    document.getElementById('green-health').className = 'telemetry-value unhealthy';
                }

                // Render History
                renderHistory(data.history);

            } catch (err) {
                console.error("Telemetry refresh error:", err);
            }
        }

        function updateSwitcherUI(target) {
            const btnBlue = document.getElementById('btn-switch-blue');
            const btnGreen = document.getElementById('btn-switch-green');
            const activeBadge = document.getElementById('active-env-badge');
            const heroLabel = document.getElementById('hero-target-label');
            const blueTag = document.getElementById('blue-live-tag');
            const greenTag = document.getElementById('green-live-tag');

            if (target === 'blue') {
                btnBlue.className = 'toggle-btn active-blue';
                btnGreen.className = 'toggle-btn';
                activeBadge.innerText = 'Serving Blue';
                activeBadge.className = 'active-env-indicator env-blue-ind';
                heroLabel.innerText = 'BLUE (Port 8001)';
                heroLabel.style.color = '#5bb4ff';
                blueTag.className = 'env-badge badge-live';
                blueTag.innerText = 'LIVE INGRESS';
                greenTag.className = 'env-badge badge-standby';
                greenTag.innerText = 'STANDBY';
            } else {
                btnGreen.className = 'toggle-btn active-green';
                btnBlue.className = 'toggle-btn';
                activeBadge.innerText = 'Serving Green';
                activeBadge.className = 'active-env-indicator env-green-ind';
                heroLabel.innerText = 'GREEN (Port 8002)';
                heroLabel.style.color = '#00ffaa';
                greenTag.className = 'env-badge badge-live';
                greenTag.innerText = 'LIVE INGRESS';
                blueTag.className = 'env-badge badge-standby';
                blueTag.innerText = 'STANDBY';
            }
        }

        function renderHistory(list) {
            const tbody = document.getElementById('audit-table-body');
            tbody.innerHTML = '';
            list.forEach(item => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${item.id}</strong></td>
                    <td>${item.timestamp}</td>
                    <td>v${item.version}</td>
                    <td><span class="badge-target ${item.target}">${item.target}</span></td>
                    <td style="color: ${item.status === 'PROMOTED' ? '#00ffaa' : '#ffb800'}; font-weight: 700;">${item.status}</td>
                    <td style="color: var(--text-muted);">${item.reason}</td>
                `;
                tbody.appendChild(tr);
            });
        }

        async function switchTraffic(target) {
            try {
                const res = await fetch('/api/gateway/switch', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ target: target })
                });
                const result = await res.json();
                if (result.success) {
                    showToast('Successfully switched active ingress to ' + target.toUpperCase());
                    fetchStatus();
                } else {
                    showToast('Switch error: ' + (result.error || 'Failed'));
                }
            } catch (err) {
                showToast('Network error during switch');
            }
        }

        async function triggerRollback() {
            const previous = currentTarget === 'blue' ? 'green' : 'blue';
            await switchTraffic(previous);
            showToast('Rollback initiated! Traffic redirected to ' + previous.toUpperCase());
        }

        async function toggleSimulatedFailure() {
            try {
                const port = currentTarget === 'blue' ? 8001 : 8002;
                await fetch(`http://localhost:${port}/simulate-failure`, { method: 'POST' });
                showToast(`Injected simulated failure into active cluster (${currentTarget.toUpperCase()})`);
                fetchStatus();
            } catch (e) {
                showToast('Failed to toggle failure simulation');
            }
        }

        // Initialize and poll
        fetchStatus();
        setInterval(fetchStatus, 3000);
    </script>
</body>
</html>
"""

# Gateway Endpoints
@app.route("/")
def dashboard():
    return render_template_string(HTML_TEMPLATE)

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
        "green": green_data,
        "history": release_history
    })

@app.route("/api/gateway/switch", methods=["POST"])
def gateway_switch():
    global active_target, release_history
    data = request.get_json() or {}
    new_target = data.get("target")
    if new_target not in ["blue", "green"]:
        return jsonify({"success": False, "error": "Invalid target"}), 400

    active_target = new_target
    rel_id = f"rel-{len(release_history) + 1:03d}"
    ver = "1.0.0" if active_target == "blue" else "2.0.0"
    
    release_history.insert(0, {
        "id": rel_id,
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
        "version": ver,
        "target": active_target,
        "status": "PROMOTED",
        "reason": f"Manual instantaneous traffic switch to {active_target.upper()} ingress"
    })
    return jsonify({"success": True, "active_target": active_target})

# Reverse Proxy Handler for application traffic
@app.route("/app/<path:path>", methods=["GET", "POST", "PUT", "DELETE"])
def proxy_app(path):
    target_base = BLUE_URL if active_target == "blue" else GREEN_URL
    url = f"{target_base}/{path}"
    try:
        resp = requests.request(
            method=request.method,
            url=url,
            headers={k: v for k, v in request.headers if k != "Host"},
            data=request.get_data(),
            cookies=request.cookies,
            allow_redirects=False,
            timeout=5
        )
        return Response(resp.content, resp.status_code, resp.headers.items())
    except Exception as e:
        return jsonify({"error": f"Upstream service error on {active_target}: {str(e)}"}), 502

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=False)
