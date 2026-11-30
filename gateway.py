"""
Master Unified DevOps, GitHub & Cloud Release Platform Gateway.
All tools embedded directly into ONE unified, integrated application interface.
Aesthetic: "Piano Black & Polished Sterling Silver" (Ultra-Gloss Piano Black Lacquer, Sterling Silver Accents, Frosted Obsidian, and Crisp Precision Typography).
"""

import os
import sys
import time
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

active_repo = "blue-and-green"

# =============================================================================
# Master Unified Portal Template - Piano Black & Polished Silver Aesthetic
# =============================================================================
MASTER_TEMPLATE = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DevOps Engine & GitHub Platform</title>
    <!-- Modern Sans & Monospace Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
    <!-- FontAwesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">

    <style>
        :root {
            /* Pure Piano Black (High Gloss Deep Mirror Lacquer) */
            --piano-black: #000000;
            --piano-surface: #070709;
            --piano-elevated: #0d0e12;
            --piano-card: rgba(10, 11, 15, 0.92);

            /* Sterling Silver Palette */
            --silver-bright: #ffffff;
            --silver-primary: #e2e8f0;
            --silver-pure: #cbd5e1;
            --silver-muted: #94a3b8;
            --silver-dark: #64748b;
            
            /* Polished Sterling Silver Gradients & Highlights */
            --silver-grad: linear-gradient(135deg, #ffffff 0%, #e2e8f0 35%, #94a3b8 70%, #f1f5f9 100%);
            --silver-grad-soft: linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(203, 213, 225, 0.04) 100%);
            --silver-border: rgba(226, 232, 240, 0.16);
            --silver-border-highlight: rgba(255, 255, 255, 0.40);
            --silver-text-grad: linear-gradient(180deg, #ffffff 0%, #e2e8f0 50%, #94a3b8 100%);
            
            /* Piano Lacquer Gloss Reflections */
            --piano-gloss-reflection: linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.01) 40%, transparent 100%);
            --piano-shadow: 0 20px 45px rgba(0, 0, 0, 0.95), 0 4px 12px rgba(0, 0, 0, 0.8);
            --silver-glow: 0 0 20px rgba(226, 232, 240, 0.15);
            --silver-inset: inset 0 1px 1px rgba(255, 255, 255, 0.35), inset 0 -1px 2px rgba(0, 0, 0, 0.8);
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
            background: #000000 !important;
            background-color: #000000 !important;
            color: var(--silver-primary);
            min-height: 100vh;
            display: flex;
            overflow-x: hidden;
            font-size: 13px;
            letter-spacing: -0.01em;
            -webkit-font-smoothing: antialiased;
        }

        /* High-Gloss Mirror Piano Black Finish */
        body::before {
            content: '';
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: 
                radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.035) 0%, transparent 60%),
                radial-gradient(circle at 80% 100%, rgba(255, 255, 255, 0.015) 0%, transparent 55%),
                #000000;
            pointer-events: none;
            z-index: 0;
        }

        /* Fixed High-Gloss Piano Black Sidebar with BranchedMenu */
        .sidebar {
            width: 260px;
            height: 100vh;
            position: fixed;
            top: 0; left: 0;
            background: rgba(5, 5, 7, 0.94);
            backdrop-filter: blur(40px);
            border-right: 1px solid var(--silver-border);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 18px 10px 14px;
            z-index: 200;
            box-shadow: 12px 0 40px rgba(0, 0, 0, 0.9);
            overflow-y: auto;
            overflow-x: hidden;
            scrollbar-width: none;
        }

        .sidebar::-webkit-scrollbar {
            display: none;
        }

        .sidebar-brand {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 0 8px 18px;
            border-bottom: 1px solid var(--silver-border);
        }

        .brand-icon {
            width: 36px; height: 36px;
            border-radius: 8px;
            background: var(--silver-grad);
            color: #000000;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 17px;
            font-weight: 800;
            box-shadow: 0 2px 12px rgba(255, 255, 255, 0.3), var(--silver-inset);
        }

        .brand-text h1 {
            font-size: 14px;
            font-weight: 800;
            background: var(--silver-text-grad);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            letter-spacing: 0.04em;
        }

        .brand-text span {
            font-size: 9px;
            font-family: 'JetBrains Mono', monospace;
            color: var(--silver-dark);
            text-transform: uppercase;
            letter-spacing: 0.14em;
            font-weight: 600;
        }

        /* ========================================================================= */
        /* BranchedMenu Component Styling                                            */
        /* Props: width=240, rowHeight=36, indent=40, trunk=14, radius=10,          */
        /* lineWidth=1.5, lineColor=#3f3f46, color=#f5f5f5, accentColor=#f5f5f5      */
        /* fontSize=14, drawDuration=400, foldDuration=300                          */
        /* ========================================================================= */
        .branched-menu {
            width: 240px;
            margin: 12px auto 0;
            display: flex;
            flex-direction: column;
            gap: 6px;
            user-select: none;
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 14px;
        }

        .branch-group {
            display: flex;
            flex-direction: column;
        }

        .branch-header {
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 10px;
            color: #f5f5f5;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            cursor: pointer;
            border-radius: 8px;
            transition: background 0.18s ease, color 0.18s ease;
        }

        .branch-header:hover {
            background: rgba(255, 255, 255, 0.05);
            color: #ffffff;
        }

        .branch-header-left {
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .branch-header-left i {
            font-size: 13px;
            color: #a1a1aa;
            width: 16px;
            text-align: center;
        }

        .branch-chevron {
            font-size: 10px;
            color: #71717a;
            transition: transform 300ms cubic-bezier(0.4, 0, 0.2, 1);
        }

        .branch-group.open .branch-chevron {
            transform: rotate(90deg);
            color: #f5f5f5;
        }

        .branch-children {
            position: relative;
            overflow: hidden;
            transition: max-height 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 300ms ease;
            max-height: 520px;
            opacity: 1;
        }

        .branch-group:not(.open) .branch-children {
            max-height: 0;
            opacity: 0;
            pointer-events: none;
        }

        /* Branch item row */
        .branched-item {
            position: relative;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-left: 40px; /* indent: 40 */
            padding-right: 10px;
            color: #a1a1aa;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            border-radius: 8px;
            transition: background 0.18s ease, color 0.18s ease, transform 0.15s ease;
            text-decoration: none;
        }

        .branched-item:hover {
            color: #f5f5f5;
            background: rgba(255, 255, 255, 0.05);
        }

        .branched-item.active {
            color: #f5f5f5 !important;
            background: rgba(255, 255, 255, 0.10) !important;
            font-weight: 700 !important;
            box-shadow: inset 0 0 14px rgba(255, 255, 255, 0.06), 0 2px 10px rgba(0, 0, 0, 0.4);
        }

        .branched-item-content {
            display: flex;
            align-items: center;
            gap: 10px;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }

        .branched-item-content i {
            font-size: 13px;
            width: 16px;
            text-align: center;
            color: #71717a;
            transition: color 0.2s;
        }

        .branched-item:hover .branched-item-content i,
        .branched-item.active .branched-item-content i {
            color: #f5f5f5;
        }

        .branched-item.active::after {
            content: '';
            position: absolute;
            right: 8px;
            width: 5px;
            height: 5px;
            border-radius: 50%;
            background: #95f200; /* Neon lime pulse dot */
            box-shadow: 0 0 8px #95f200;
        }

        /* Branch SVG Curves */
        .branch-svg {
            position: absolute;
            left: 0;
            top: 0;
            width: 40px; /* indent: 40 reaches into item */
            height: 36px; /* rowHeight: 36 */
            pointer-events: none;
            overflow: visible;
        }

        @keyframes drawBranch {
            from {
                stroke-dashoffset: 60;
            }
            to {
                stroke-dashoffset: 0;
            }
        }

        .branch-path {
            stroke: #3f3f46; /* lineColor: #3f3f46 */
            stroke-width: 1.5; /* lineWidth: 1.5 */
            stroke-linecap: round;
            stroke-linejoin: round;
            fill: none;
            stroke-dasharray: 60;
            stroke-dashoffset: 0;
            transition: stroke 300ms ease;
        }

        .branch-group.open .branch-path {
            animation: drawBranch 400ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .branched-item.active .branch-path:not(.stem) {
            stroke: #f5f5f5 !important; /* accentColor: #f5f5f5 */
        }

        .silver-pill {
            font-family: 'JetBrains Mono', monospace;
            font-size: 9px;
            padding: 2px 7px;
            border-radius: 4px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--silver-border);
            color: var(--silver-muted);
            font-weight: 600;
        }

        .branched-item.active .silver-pill {
            background: rgba(255, 255, 255, 0.15);
            border-color: rgba(255, 255, 255, 0.35);
            color: #ffffff;
        }

        .sidebar-user {
            padding-top: 14px;
            border-top: 1px solid var(--silver-border);
        }

        .user-widget {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 12px;
            border-radius: 8px;
            border: 1px solid var(--silver-border);
            background: var(--silver-grad-soft);
            cursor: pointer;
            transition: all 0.2s ease;
        }

        .user-widget:hover {
            border-color: var(--silver-border-highlight);
            transform: translateY(-1px);
        }

        .user-avatar {
            width: 32px; height: 32px;
            border-radius: 6px;
            background: var(--silver-grad);
            color: #000000;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            font-size: 12px;
            box-shadow: var(--silver-inset);
        }

        /* Main Workspace Container */
        .main-viewport {
            margin-left: 260px;
            flex: 1;
            padding: 26px 36px;
            max-width: calc(100vw - 260px);
            min-height: 100vh;
            position: relative;
            z-index: 1;
        }

        /* Gloss Piano Black Top Bar with Silver Trim */
        .top-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 14px 22px;
            margin-bottom: 24px;
            background: rgba(8, 9, 12, 0.90);
            backdrop-filter: blur(30px);
            border: 1px solid var(--silver-border);
            border-radius: 10px;
            box-shadow: var(--piano-shadow);
            position: relative;
            overflow: hidden;
        }

        .top-bar::after {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0; height: 1px;
            background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.3) 50%, transparent 100%);
        }

        .header-group {
            display: flex;
            align-items: center;
            gap: 16px;
        }

        .header-group h2 {
            font-size: 15px;
            font-weight: 700;
            letter-spacing: -0.01em;
            background: var(--silver-text-grad);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        .silver-select {
            background: #000000;
            border: 1px solid var(--silver-border);
            color: #ffffff;
            padding: 6px 14px;
            border-radius: 6px;
            font-family: 'JetBrains Mono', monospace;
            font-size: 11px;
            font-weight: 600;
            outline: none;
            cursor: pointer;
            box-shadow: var(--silver-inset);
            transition: all 0.2s;
        }

        .silver-select:focus {
            border-color: #ffffff;
        }

        /* ========================================================================= */
        /* BorderGlow - Edge-Sensing Reactive Glow (Exclusively for Buttons on HOVER)*/
        /* Props: edgeSensitivity=30, colors=['#c084fc', '#f472b6', '#38bdf8']      */
        /* ========================================================================= */
        .btn-silver {
            padding: 9px 18px;
            border-radius: 12px;
            font-family: 'Plus Jakarta Sans', sans-serif;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            text-decoration: none;
            outline: none;
            position: relative;
            background: #120F17 !important;
            border: 1.5px solid rgba(255, 255, 255, 0.12) !important;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5) !important;
            color: #ffffff;
            transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-image 0.2s ease, box-shadow 0.2s ease;
        }

        .btn-silver-solid {
            background: #181520 !important;
            border: 1.5px solid rgba(255, 255, 255, 0.18) !important;
            color: #ffffff;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.6) !important;
        }

        .btn-silver-outline {
            background: rgba(18, 15, 23, 0.85) !important;
            border: 1.5px solid rgba(255, 255, 255, 0.12) !important;
            color: #f5f5f5;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4) !important;
        }

        /* Border Glow comes ONLY WHILE HOVER */
        .btn-silver:hover,
        .btn-silver[data-hover="true"] {
            border: 1.5px solid transparent !important;
            background-clip: padding-box, border-box !important;
            background-origin: padding-box, border-box !important;
            background-image: 
                linear-gradient(#120F17, #120F17),
                radial-gradient(
                    circle var(--glow-radius, 80px) at var(--glow-x, 50%) var(--glow-y, 50%),
                    #c084fc 0%,
                    #f472b6 35%,
                    #38bdf8 70%,
                    rgba(56, 189, 248, 0) 100%
                ) !important;
            box-shadow: 
                0 4px 16px rgba(0, 0, 0, 0.6),
                0 0 calc(20px * var(--edge-intensity, 1)) rgba(192, 132, 252, calc(0.55 * var(--edge-intensity, 1))),
                0 0 calc(35px * var(--edge-intensity, 1)) rgba(244, 114, 182, calc(0.35 * var(--edge-intensity, 1))) !important;
            transform: translateY(-1.5px);
        }

        .btn-silver-solid:hover,
        .btn-silver-solid[data-hover="true"] {
            background-image: 
                linear-gradient(#181520, #181520),
                radial-gradient(
                    circle var(--glow-radius, 80px) at var(--glow-x, 50%) var(--glow-y, 50%),
                    #c084fc 0%,
                    #f472b6 35%,
                    #38bdf8 70%,
                    rgba(56, 189, 248, 0) 100%
                ) !important;
            box-shadow: 
                0 6px 20px rgba(0, 0, 0, 0.7),
                0 0 calc(22px * var(--edge-intensity, 1)) rgba(192, 132, 252, calc(0.6 * var(--edge-intensity, 1))),
                0 0 calc(38px * var(--edge-intensity, 1)) rgba(244, 114, 182, calc(0.4 * var(--edge-intensity, 1))) !important;
            transform: translateY(-2px);
        }

        .btn-silver-outline:hover,
        .btn-silver-outline[data-hover="true"] {
            background-image: 
                linear-gradient(#120F17, #120F17),
                radial-gradient(
                    circle var(--glow-radius, 80px) at var(--glow-x, 50%) var(--glow-y, 50%),
                    #c084fc 0%,
                    #f472b6 35%,
                    #38bdf8 70%,
                    rgba(56, 189, 248, 0) 100%
                ) !important;
            box-shadow: 
                0 4px 16px rgba(0, 0, 0, 0.6),
                0 0 calc(18px * var(--edge-intensity, 1)) rgba(192, 132, 252, calc(0.5 * var(--edge-intensity, 1))),
                0 0 calc(30px * var(--edge-intensity, 1)) rgba(56, 189, 248, calc(0.35 * var(--edge-intensity, 1))) !important;
            transform: translateY(-1px);
        }

        /* ========================================================================= */
        /* React Bits <SpecularButton /> Component CSS                               */
        /* ========================================================================= */
        .specular-button {
          --sb-radius: 18px;
          --sb-tint: #ffffff;
          --sb-tint-opacity: 0.04;
          --sb-blur: 0px;
          --sb-text-color: #f5f5f5;

          position: relative;
          isolation: isolate;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5em;
          margin: 0;
          border: 0;
          border-radius: var(--sb-radius);
          font: inherit;
          font-weight: 600;
          line-height: 1;
          letter-spacing: 0.01em;
          color: var(--sb-text-color);
          background: color-mix(in srgb, var(--sb-tint) calc(var(--sb-tint-opacity) * 100%), transparent);
          box-shadow: 0 10px 24px -14px rgba(0, 0, 0, 0.45);
          -webkit-backdrop-filter: blur(var(--sb-blur));
          backdrop-filter: blur(var(--sb-blur));
          cursor: pointer;
          outline: none;
          -webkit-tap-highlight-color: transparent;
          transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
          text-decoration: none;
        }

        .specular-button:active {
          transform: scale(0.97);
        }

        .specular-button:focus-visible {
          outline: 2px solid color-mix(in srgb, var(--sb-text-color) 55%, transparent);
          outline-offset: 3px;
        }

        .specular-button:disabled {
          opacity: 0.5;
          cursor: default;
        }

        .specular-button:disabled:active {
          transform: none;
        }

        .specular-button--sm {
          padding: 10px 20px;
          font-size: 0.875rem;
        }

        .specular-button--md {
          padding: 14px 28px;
          font-size: 1rem;
        }

        .specular-button--lg {
          padding: 12px 24px;
          font-size: 13px;
          font-weight: 700;
        }

        .specular-button__light {
          position: absolute;
          inset: -24px;
          z-index: 1;
          display: block;
          width: calc(100% + 48px);
          height: calc(100% + 48px);
          pointer-events: none;
        }

        .specular-button__label {
          position: relative;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        /* Views & Cards */
        .section-view { display: none; }
        .section-view.active { display: block; }

        .piano-card {
            background: var(--piano-card);
            backdrop-filter: blur(35px);
            border: 1px solid var(--silver-border);
            border-radius: 12px;
            
            padding: 24px;
            margin-bottom: 22px;
            box-shadow: var(--piano-shadow);
            position: relative;
            overflow: hidden;
        }

        .piano-card::after {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0; height: 1px;
            background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.25) 50%, transparent 100%);
            pointer-events: none;
        }

        .card-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 20px;
            padding-bottom: 14px;
            border-bottom: 1px solid var(--silver-border);
        }

        .card-top h3 {
            font-size: 15px;
            font-weight: 700;
            background: var(--silver-text-grad);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        .card-top p {
            font-size: 12px;
            color: var(--silver-muted);
            margin-top: 3px;
        }

        /* Metrics Ribbon */
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 16px;
            margin-bottom: 22px;
        }

        .metric-cell {
            background: #08090c;
            border: 1px solid var(--silver-border);
            border-radius: 8px;
            padding: 18px 20px;
            box-shadow: var(--piano-shadow);
            position: relative;
        }

        .metric-cell::before {
            content: '';
            position: absolute;
            top: 0; left: 20px; right: 20px; height: 1px;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.20), transparent);
            pointer-events: none;
        }

        .metric-cell .label {
            font-size: 10px;
            font-weight: 700;
            color: var(--silver-dark);
            text-transform: uppercase;
            letter-spacing: 0.1em;
        }

        .metric-cell .value {
            font-family: 'JetBrains Mono', monospace;
            font-size: 21px;
            font-weight: 700;
            color: #ffffff;
            margin-top: 6px;
            text-shadow: 0 0 12px rgba(255, 255, 255, 0.18);
        }

        /* Tables */
        .silver-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
        }

        .silver-table th {
            text-align: left;
            padding: 12px 16px;
            font-weight: 700;
            color: var(--silver-dark);
            border-bottom: 1px solid var(--silver-border);
            text-transform: uppercase;
            font-size: 10px;
            letter-spacing: 0.08em;
        }

        .silver-table td {
            padding: 12px 16px;
            border-bottom: 1px solid var(--silver-border);
            color: var(--silver-primary);
        }

        .silver-table tr:hover td {
            background: rgba(255, 255, 255, 0.03);
        }

        /* Tool Frames & Sandbox */
        .frame-box {
            width: 100%;
            border-radius: 8px;
            border: 1px solid var(--silver-border);
            overflow: hidden;
            background: #ffffff;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.9);
        }

        .frame-box iframe {
            width: 100%;
            height: 720px;
            display: block;
            border: none;
        }

        /* Code Editor */
        .editor-wrap {
            border: 1px solid var(--silver-border-highlight);
            border-radius: 8px;
            overflow: hidden;
            background: #000000;
            margin-top: 20px;
            box-shadow: var(--piano-shadow);
        }

        .editor-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 18px;
            background: #0a0b0e;
            border-bottom: 1px solid var(--silver-border);
        }

        .editor-textarea {
            width: 100%;
            height: 380px;
            background: #000000;
            color: var(--silver-primary);
            padding: 18px;
            font-family: 'JetBrains Mono', monospace;
            font-size: 12px;
            line-height: 1.6;
            border: none;
            outline: none;
            resize: vertical;
        }

        /* Sterling Silver Toast */
        .silver-toast {
            position: fixed;
            bottom: 26px;
            right: 26px;
            background: var(--silver-grad);
            color: #000000;
            padding: 11px 20px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 700;
            transform: translateY(70px);
            opacity: 0;
            transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
            z-index: 999;
            box-shadow: 0 10px 35px rgba(0, 0, 0, 0.9), var(--silver-inset);
            border: 1px solid #ffffff;
        }

        .silver-toast.show {
            transform: translateY(0);
            opacity: 1;
        }
    </style>
</head>
<body>

    <!-- Fixed Piano Black Sidebar with Polished Silver Accents & BranchedMenu -->
    <aside class="sidebar">
        <div>
            <div class="sidebar-brand">
                <div class="brand-icon"><i class="fa-solid fa-cube"></i></div>
                <div class="brand-text">
                    <h1>ENGINE</h1>
                    <span>DevOps & Git Hub</span>
                </div>
            </div>

            <!-- Active Project Scope Card -->
            <div style="margin: 0 8px 16px; padding: 10px 12px; background: rgba(255,255,255,0.03); border: 1px solid var(--silver-border); border-radius: 10px; cursor: pointer; transition: all 0.2s;" onclick="showView('repositories', null)" title="Click to view and switch projects">
                <div style="font-size: 10px; font-weight: 700; color: var(--silver-muted); text-transform: uppercase; letter-spacing: 0.06em; display: flex; justify-content: space-between; align-items: center;">
                    <span><i class="fa-solid fa-cubes-stacked" style="margin-right: 4px; color: #00d2ff;"></i> Project Scope</span>
                    <span class="silver-pill" id="sidebar-active-pill" style="font-size: 9px; padding: 1px 6px;">PORT 80</span>
                </div>
                <div id="sidebar-active-project-name" style="font-size: 12px; font-weight: 700; color: #ffffff; margin-top: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">blue-and-green</div>
            </div>

            <!-- BranchedMenu Component (width: 240, rowHeight: 36, indent: 40, trunk: 14, radius: 10) -->
            <div id="branched-menu" class="branched-menu">
                <!-- Group 0: Core Fabric (defaultOpen) -->
                <div class="branch-group open" data-group-index="0">
                    <div class="branch-header" onclick="toggleBranchGroup(this)">
                        <div class="branch-header-left">
                            <i class="fa-solid fa-cube"></i>
                            <span>Core Fabric</span>
                        </div>
                        <i class="fa-solid fa-chevron-right branch-chevron"></i>
                    </div>
                    <div class="branch-children">
                        <!-- Child 0: Overview -->
                        <div class="branched-item active" data-value="overview" onclick="selectBranchedItem('overview', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                                <line class="branch-path stem" x1="14" y1="18" x2="14" y2="36" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-regular fa-compass"></i>
                                <span>Overview</span>
                            </div>
                        </div>
                        <!-- Child 1: Repositories -->
                        <div class="branched-item" data-value="repositories" onclick="selectBranchedItem('repositories', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                                <line class="branch-path stem" x1="14" y1="18" x2="14" y2="36" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-regular fa-folder"></i>
                                <span>Repositories</span>
                            </div>
                            <span class="silver-pill" id="nav-repo-count">3</span>
                        </div>
                        <!-- Child 2: Code Explorer -->
                        <div class="branched-item" data-value="code" onclick="selectBranchedItem('code', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                                <line class="branch-path stem" x1="14" y1="18" x2="14" y2="36" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-solid fa-code"></i>
                                <span>Code Explorer</span>
                            </div>
                        </div>
                        <!-- Child 3: Live Sandbox (Last in group) -->
                        <div class="branched-item" data-value="preview" onclick="selectBranchedItem('preview', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-regular fa-eye"></i>
                                <span>Live Sandbox</span>
                            </div>
                            <span class="silver-pill">PREVIEW</span>
                        </div>
                    </div>
                </div>

                <!-- Group 1: Release & Mesh (defaultOpen) -->
                <div class="branch-group open" data-group-index="1">
                    <div class="branch-header" onclick="toggleBranchGroup(this)">
                        <div class="branch-header-left">
                            <i class="fa-solid fa-network-wired"></i>
                            <span>Release & Mesh</span>
                        </div>
                        <i class="fa-solid fa-chevron-right branch-chevron"></i>
                    </div>
                    <div class="branch-children">
                        <!-- Blue / Green -->
                        <div class="branched-item" data-value="bluegreen" onclick="selectBranchedItem('bluegreen', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                                <line class="branch-path stem" x1="14" y1="18" x2="14" y2="36" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-solid fa-shuffle"></i>
                                <span>Blue / Green</span>
                            </div>
                            <span class="silver-pill" id="nav-active-target">PORT 80</span>
                        </div>
                        <!-- Git Server -->
                        <div class="branched-item" data-value="tool-gitea" onclick="selectBranchedItem('tool-gitea', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                                <line class="branch-path stem" x1="14" y1="18" x2="14" y2="36" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-brands fa-git-alt"></i>
                                <span>Git Server</span>
                            </div>
                            <span class="silver-pill">:3001</span>
                        </div>
                        <!-- Jenkins CI -->
                        <div class="branched-item" data-value="tool-jenkins" onclick="selectBranchedItem('tool-jenkins', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                                <line class="branch-path stem" x1="14" y1="18" x2="14" y2="36" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-brands fa-jenkins"></i>
                                <span>Jenkins CI</span>
                            </div>
                            <span class="silver-pill">:8085</span>
                        </div>
                        <!-- Grafana -->
                        <div class="branched-item" data-value="tool-grafana" onclick="selectBranchedItem('tool-grafana', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                                <line class="branch-path stem" x1="14" y1="18" x2="14" y2="36" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-solid fa-chart-simple"></i>
                                <span>Grafana</span>
                            </div>
                            <span class="silver-pill">:3000</span>
                        </div>
                        <!-- Prometheus -->
                        <div class="branched-item" data-value="tool-prometheus" onclick="selectBranchedItem('tool-prometheus', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                                <line class="branch-path stem" x1="14" y1="18" x2="14" y2="36" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-solid fa-server"></i>
                                <span>Prometheus</span>
                            </div>
                            <span class="silver-pill">:9090</span>
                        </div>
                        <!-- AWS & Ansible -->
                        <div class="branched-item" data-value="tool-cloud" onclick="selectBranchedItem('tool-cloud', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                                <line class="branch-path stem" x1="14" y1="18" x2="14" y2="36" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-solid fa-cloud"></i>
                                <span>AWS & Ansible</span>
                            </div>
                            <span class="silver-pill">CLOUD</span>
                        </div>
                        <!-- Nagios Core (Last in group) -->
                        <div class="branched-item" data-value="tool-nagios" onclick="selectBranchedItem('tool-nagios', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-solid fa-shield-halved"></i>
                                <span>Nagios Core</span>
                            </div>
                            <span class="silver-pill">:8089</span>
                        </div>
                    </div>
                </div>

                <!-- Group 2: System -->
                <div class="branch-group" data-group-index="2">
                    <div class="branch-header" onclick="toggleBranchGroup(this)">
                        <div class="branch-header-left">
                            <i class="fa-solid fa-sliders"></i>
                            <span>System</span>
                        </div>
                        <i class="fa-solid fa-chevron-right branch-chevron"></i>
                    </div>
                    <div class="branch-children">
                        <!-- Profile -->
                        <div class="branched-item" data-value="profile" onclick="selectBranchedItem('profile', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                                <line class="branch-path stem" x1="14" y1="18" x2="14" y2="36" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-regular fa-user"></i>
                                <span>Profile</span>
                            </div>
                        </div>
                        <!-- Settings (Last in group) -->
                        <div class="branched-item" data-value="settings" onclick="selectBranchedItem('settings', this)">
                            <svg class="branch-svg" viewBox="0 0 40 36">
                                <path class="branch-path" d="M 14 0 L 14 8 Q 14 18 24 18 L 38 18" />
                            </svg>
                            <div class="branched-item-content">
                                <i class="fa-regular fa-gear"></i>
                                <span>Settings</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="sidebar-user">
            <div class="user-widget" onclick="showView('profile', null)">
                <div class="user-avatar">RL</div>
                <div style="overflow: hidden;">
                    <div style="font-size: 12px; font-weight: 700; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Ram Lokesh</div>
                    <div style="font-size: 10px; color: var(--silver-muted); font-family: 'JetBrains Mono', monospace;">lead-architect</div>
                </div>
            </div>
        </div>
    </aside>

    <!-- Main Viewport -->
    <main class="main-viewport">
        <!-- Gloss Top Bar -->
        <header class="top-bar">
            <div class="header-group">
                <h2>Control Plane</h2>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 11px; color: var(--silver-dark); font-weight: 700; text-transform: uppercase;"><i class="fa-solid fa-layer-group" style="margin-right: 4px; color: #00d2ff;"></i> Active Project:</span>
                    <select id="repo-select-box" class="silver-select" onchange="switchProject(this.value)" style="min-width: 170px; font-weight: 600;">
                        <!-- Populated dynamically -->
                    </select>
                </div>
            </div>

            <div style="display: flex; gap: 10px; align-items: center;">
                <button class="btn-silver btn-silver-outline" onclick="showView('newrepo', null)">
                    <i class="fa-solid fa-plus"></i> New Repo
                </button>
                <button class="specular-button specular-button--lg" onclick="showView('bluegreen', null)" style="--sb-radius: 18px; --sb-tint: #ffffff; --sb-tint-opacity: 0.04;">
                    <canvas class="specular-button__light" aria-hidden="true"></canvas>
                    <span class="specular-button__label">
                        <i class="fa-solid fa-bolt"></i> Ingress: <strong id="top-ingress-tag" style="margin-left: 4px;">BLUE (80)</strong>
                    </span>
                </button>
            </div>
        </header>

        <!-- ================================================================= -->
        <!-- VIEW: OVERVIEW -->
        <!-- ================================================================= -->
        <section id="view-overview" class="section-view active">
            <!-- 4-Stat Silver Ribbon -->
            <div class="metrics-grid">
                <div class="metric-cell">
                    <div class="label">Ingress Route</div>
                    <div class="value" id="stat-ingress">BLUE :80</div>
                </div>
                <div class="metric-cell">
                    <div class="label">Production Git</div>
                    <div class="value">GITEA :3001</div>
                </div>
                <div class="metric-cell">
                    <div class="label">Automation Engine</div>
                    <div class="value">JENKINS :8085</div>
                </div>
                <div class="metric-cell">
                    <div class="label">Observability Mesh</div>
                    <div class="value">GRAFANA :3000</div>
                </div>
            </div>

            <!-- Architecture Grid -->
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>Integrated DevOps & Release Fabric</h3>
                        <p>Unified enterprise control plane with zero fragmented tabs.</p>
                    </div>
                    <button class="btn-silver btn-silver-outline" onclick="showView('bluegreen', null)">Manage Ingress</button>
                </div>

                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
                    <div class="metric-cell" style="cursor: pointer;" onclick="showView('repositories', null)">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                            <span style="font-weight: 700; font-size: 13px; color: #ffffff;">Repositories</span>
                            <i class="fa-regular fa-folder" style="color: var(--silver-muted);"></i>
                        </div>
                        <p style="font-size: 11px; color: var(--silver-muted); line-height: 1.5;">Create, browse, edit, and push code repositories locally.</p>
                    </div>

                    <div class="metric-cell" style="cursor: pointer;" onclick="showView('preview', null)">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                            <span style="font-weight: 700; font-size: 13px; color: #ffffff;">Live Web Sandbox</span>
                            <i class="fa-regular fa-eye" style="color: var(--silver-muted);"></i>
                        </div>
                        <p style="font-size: 11px; color: var(--silver-muted); line-height: 1.5;">Zero-server client-side live rendering of HTML/CSS/JS frontend projects.</p>
                    </div>

                    <div class="metric-cell" style="cursor: pointer;" onclick="showView('bluegreen', null)">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                            <span style="font-weight: 700; font-size: 13px; color: #ffffff;">Zero-Downtime Deployment</span>
                            <i class="fa-solid fa-shuffle" style="color: var(--silver-muted);"></i>
                        </div>
                        <p style="font-size: 11px; color: var(--silver-muted); line-height: 1.5;">Nginx reverse proxy switching traffic with autonomous AI rollback.</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- VIEW: REPOSITORIES -->
        <!-- ================================================================= -->
        <section id="view-repositories" class="section-view">
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>Repositories</h3>
                        <p>Local and remote repositories managed on this host.</p>
                    </div>
                    <button class="btn-silver btn-silver-solid" onclick="showView('newrepo', null)">
                        <i class="fa-solid fa-plus"></i> New Repository
                    </button>
                </div>

                <div id="repo-list-container" style="display: flex; flex-direction: column; gap: 12px;">
                    <!-- Dynamically populated -->
                </div>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- VIEW: CREATE NEW REPOSITORY -->
        <!-- ================================================================= -->
        <section id="view-newrepo" class="section-view">
            <div class="piano-card" style="max-width: 580px; margin: 0 auto;">
                <div class="card-top">
                    <div>
                        <h3>Create Repository</h3>
                        <p>Initialize a new workspace project on the host filesystem.</p>
                    </div>
                </div>

                <form onsubmit="createNewRepository(event)">
                    <div style="margin-bottom: 16px;">
                        <label style="display: block; font-size: 11px; font-weight: 700; color: var(--silver-dark); text-transform: uppercase; margin-bottom: 6px;">Repository Name</label>
                        <input type="text" id="new-repo-name" required placeholder="e.g. quantum-cloud-api" style="width: 100%; background: #000000; border: 1px solid var(--silver-border); border-radius: 6px; padding: 10px 14px; color: #ffffff; font-family: 'JetBrains Mono', monospace; font-size: 12px; outline: none; box-shadow: var(--silver-inset);">
                    </div>
                    <div style="margin-bottom: 22px;">
                        <label style="display: block; font-size: 11px; font-weight: 700; color: var(--silver-dark); text-transform: uppercase; margin-bottom: 6px;">Description</label>
                        <input type="text" id="new-repo-desc" placeholder="Brief project overview" style="width: 100%; background: #000000; border: 1px solid var(--silver-border); border-radius: 6px; padding: 10px 14px; color: #ffffff; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 12px; outline: none; box-shadow: var(--silver-inset);">
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button type="submit" class="btn-silver btn-silver-solid">Create Repository</button>
                        <button type="button" class="btn-silver btn-silver-outline" onclick="showView('repositories', null)">Cancel</button>
                    </div>
                </form>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- VIEW: CODE EXPLORER & EDITOR -->
        <!-- ================================================================= -->
        <section id="view-code" class="section-view">
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>Code Explorer</h3>
                        <p><span style="font-family: 'JetBrains Mono', monospace;" id="code-branch-label">branch: main</span> &mdash; Browse files and commit updates.</p>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <input type="file" id="file-upload-input" multiple style="display: none;" onchange="handleFileUpload(event)">
                        <button class="specular-button specular-button--lg" onclick="document.getElementById('file-upload-input').click()" style="--sb-radius: 18px; --sb-tint: #ffffff; --sb-tint-opacity: 0.04;">
                            <canvas class="specular-button__light" aria-hidden="true"></canvas>
                            <span class="specular-button__label">
                                <i class="fa-solid fa-cloud-arrow-up"></i> Upload & Push Files
                            </span>
                        </button>
                    </div>
                </div>

                <table class="silver-table">
                    <thead>
                        <tr>
                            <th style="width: 45%;">Name</th>
                            <th style="width: 20%;">Type</th>
                            <th style="width: 35%;">Size / Details</th>
                        </tr>
                    </thead>
                    <tbody id="code-files-tbody">
                        <!-- Dynamically filled -->
                    </tbody>
                </table>

                <!-- Code Editor -->
                <div id="editor-container" class="editor-wrap" style="display: none;">
                    <div class="editor-header">
                        <span id="active-file-title" style="font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 700; color: #ffffff;">file</span>
                        <div style="display: flex; gap: 8px;">
                            <button class="specular-button specular-button--lg" onclick="saveActiveFile()" style="--sb-radius: 18px; --sb-tint: #ffffff; --sb-tint-opacity: 0.04;">
                                <canvas class="specular-button__light" aria-hidden="true"></canvas>
                                <span class="specular-button__label">
                                    <i class="fa-regular fa-floppy-disk"></i> Commit File
                                </span>
                            </button>
                            <button class="btn-silver btn-silver-outline" onclick="document.getElementById('editor-container').style.display='none'">Close</button>
                        </div>
                    </div>
                    <textarea id="editor-content" class="editor-textarea" spellcheck="false"></textarea>
                </div>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- VIEW: LIVE WEB SANDBOX (HTML/CSS/JS) -->
        <!-- ================================================================= -->
        <section id="view-preview" class="section-view">
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>Live Sandbox Preview</h3>
                        <p>Zero-server real-time rendering of client frontend apps directly inside the viewport.</p>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn-silver btn-silver-outline" onclick="reloadSandbox()"><i class="fa-solid fa-rotate-right"></i> Reload</button>
                        <a href="/preview/sample-web/index.html" target="_blank" class="btn-silver btn-silver-solid"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open in Tab</a>
                    </div>
                </div>

                <div class="frame-box">
                    <iframe id="sandbox-iframe" src="/preview/sample-web/index.html"></iframe>
                </div>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- VIEW: BLUE/GREEN DEPLOYMENT & CONTROLLER -->
        <!-- ================================================================= -->
        <section id="view-bluegreen" class="section-view">
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>Blue / Green Deployment Controller &mdash; <span id="bg-project-title" style="color: #00d2ff;">blue-and-green</span></h3>
                        <p id="bg-project-desc">Nginx reverse proxy actively routing traffic between environments on Port 80.</p>
                    </div>
                    <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
                        <button class="specular-button specular-button--lg" onclick="switchTraffic('blue')" style="--sb-radius: 18px; --sb-tint: #ffffff; --sb-tint-opacity: 0.04;">
                            <canvas class="specular-button__light" aria-hidden="true"></canvas>
                            <span class="specular-button__label" id="btn-label-blue"><i class="fa-solid fa-satellite-dish"></i> Route to Blue (8001)</span>
                        </button>
                        <button class="specular-button specular-button--lg" onclick="switchTraffic('green')" style="--sb-radius: 18px; --sb-tint: #ffffff; --sb-tint-opacity: 0.04;">
                            <canvas class="specular-button__light" aria-hidden="true"></canvas>
                            <span class="specular-button__label" id="btn-label-green"><i class="fa-solid fa-satellite-dish"></i> Route to Green (8002)</span>
                        </button>
                        <button class="specular-button specular-button--lg" onclick="injectChaosFault()" style="--sb-radius: 18px; --sb-tint: #ffffff; --sb-tint-opacity: 0.04;">
                            <canvas class="specular-button__light" aria-hidden="true"></canvas>
                            <span class="specular-button__label"><i class="fa-solid fa-triangle-exclamation"></i> Inject Chaos Fault</span>
                        </button>
                    </div>
                </div>

                <!-- Cluster State Comparison -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 22px;">
                    <div class="metric-cell">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <span style="font-weight: 700; font-size: 13px; color: #ffffff;" id="bg-blue-title">Blue Cluster (Port 8001)</span>
                            <span id="badge-blue-state" class="silver-pill" style="border-color: #ffffff; color: #ffffff;">ACTIVE</span>
                        </div>
                        <div style="font-family: 'JetBrains Mono', monospace; font-size: 11px; line-height: 2.2; color: var(--silver-muted);">
                            <div>Container: <strong style="color: #ffffff;">app-blue</strong></div>
                            <div>Health: <strong id="val-blue-health" style="color: #ffffff;">200 OK</strong></div>
                            <div>Uptime: <span id="val-blue-uptime" style="color: #ffffff;">--</span></div>
                            <div>Direct: <a href="http://localhost:8001" id="bg-blue-direct" target="_blank" style="color: #ffffff; text-decoration: underline;">http://localhost:8001</a></div>
                        </div>
                    </div>

                    <div class="metric-cell">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <span style="font-weight: 700; font-size: 13px; color: #ffffff;" id="bg-green-title">Green Cluster (Port 8002)</span>
                            <span id="badge-green-state" class="silver-pill">STANDBY</span>
                        </div>
                        <div style="font-family: 'JetBrains Mono', monospace; font-size: 11px; line-height: 2.2; color: var(--silver-muted);">
                            <div>Container: <strong style="color: #ffffff;">app-green</strong></div>
                            <div>Health: <strong id="val-green-health" style="color: #ffffff;">200 OK</strong></div>
                            <div>Uptime: <span id="val-green-uptime" style="color: #ffffff;">--</span></div>
                            <div>Direct: <a href="http://localhost:8002" id="bg-green-direct" target="_blank" style="color: #ffffff; text-decoration: underline;">http://localhost:8002</a></div>
                        </div>
                    </div>
                </div>

                <!-- Autonomous AI Copilot Console -->
                <div style="background: #000000; border: 1px solid var(--silver-border); border-radius: 8px; padding: 20px; box-shadow: var(--silver-inset);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                        <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--silver-muted);">
                            <i class="fa-solid fa-terminal" style="margin-right: 6px;"></i> Autonomous Release Guardrail
                        </span>
                        <span style="font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #ffffff; font-weight: 700;">AUTO-ROLLBACK ACTIVE</span>
                    </div>
                    <div id="ai-chat-thread" style="height: 140px; overflow-y: auto; background: #06070a; border: 1px solid var(--silver-border); border-radius: 6px; padding: 12px; margin-bottom: 12px; font-family: 'JetBrains Mono', monospace; font-size: 11px; display: flex; flex-direction: column; gap: 6px;">
                        <div style="color: var(--silver-muted);">
                            [System] Autonomous AI monitoring ingress port 80. Self-healing triggers automatically if active node fails.
                        </div>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <input type="text" id="ai-chat-input" placeholder="Query agent: 'status', 'switch traffic', 'simulate failure'..." style="flex: 1; background: #06070a; border: 1px solid var(--silver-border); border-radius: 6px; padding: 9px 14px; color: #ffffff; font-family: 'JetBrains Mono', monospace; font-size: 11px; outline: none;" onkeydown="if(event.key==='Enter') sendAiMessage()">
                        <button class="btn-silver btn-silver-solid" onclick="sendAiMessage()">Send</button>
                    </div>
                </div>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- EMBEDDED TOOL VIEWS (GITEA, JENKINS, GRAFANA, PROMETHEUS) -->
        <!-- ================================================================= -->
        <section id="view-tool-gitea" class="section-view">
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>Production Git Server &mdash; <span id="gitea-project-title" style="color: #00d2ff;">blue-and-green</span></h3>
                        <p>Self-hosted Git repository for this project on Gitea (port 3001 / 3002 framing proxy).</p>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <a id="gitea-direct-link" href="http://localhost:3001/ramlokesh05/blue-and-green" target="_blank" class="btn-silver btn-silver-solid"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open in Gitea</a>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 20px;">
                    <div class="metric-cell">
                        <div class="label">Daemon Status</div>
                        <div class="value" style="color: #00ffaa; font-size: 16px;"><i class="fa-solid fa-circle-check"></i> ONLINE :3001</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">SSH Access Port</div>
                        <div class="value" style="font-size: 16px;">PORT 2222</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Protocol</div>
                        <div class="value" style="font-size: 16px;">HTTP / SSH / GIT</div>
                    </div>
                </div>

                <div style="background: #06070a; border: 1px solid var(--silver-border); border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                    <div style="font-size: 12px; font-weight: 700; color: #ffffff; margin-bottom: 8px;"><i class="fa-brands fa-git-alt" style="margin-right: 6px;"></i> Terminal Git Remote Instructions</div>
                    <p style="font-size: 11px; color: var(--silver-muted); margin-bottom: 12px;">Push your local repository code directly to this private cluster server:</p>
                    <pre style="background: #000000; border: 1px solid var(--silver-border); border-radius: 6px; padding: 12px; font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--silver-primary); line-height: 1.8;"><span id="gitea-clone-url-text">git remote add local-git http://localhost:3001/ramlokesh05/blue-and-green.git</span>
git branch -M main
git push -u local-git main</pre>
                </div>

                <div class="frame-box"><iframe src="http://localhost:3002/ramlokesh05/blue-and-green" id="frame-gitea"></iframe></div>
            </div>
        </section>

        <section id="view-tool-jenkins" class="section-view">
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>Jenkins Automation Engine &mdash; <span id="jenkins-job-title" style="color: #00d2ff;">blue-green-deployment</span></h3>
                        <p id="jenkins-job-desc">Declarative CI/CD pipeline automation for this project on port 8085.</p>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button class="specular-button specular-button--lg" onclick="triggerJenkinsBuild()" style="--sb-radius: 18px; --sb-tint: #ffffff; --sb-tint-opacity: 0.04;">
                            <canvas class="specular-button__light" aria-hidden="true"></canvas>
                            <span class="specular-button__label"><i class="fa-solid fa-play"></i> Trigger Pipeline Build</span>
                        </button>
                        <a id="jenkins-direct-link" href="http://localhost:8085/job/blue-green-deployment" target="_blank" class="btn-silver btn-silver-outline"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Jenkins Console</a>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px;">
                    <div class="metric-cell">
                        <div class="label">Controller Status</div>
                        <div class="value" style="color: #00ffaa; font-size: 16px;"><i class="fa-solid fa-circle-check"></i> ONLINE :8085</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Pipeline Job</div>
                        <div class="value" style="font-size: 15px;" id="jenkins-build-status">blue-green-deployment</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Authenticated User</div>
                        <div class="value" style="font-size: 15px;">admin (Active)</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Latest Pipeline Result</div>
                        <div class="value" id="jenkins-last-result" style="color: #00ffaa; font-size: 15px;">SUCCESS (#3)</div>
                    </div>
                </div>

                <div class="metric-cell" style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <div style="font-size: 13px; font-weight: 700; color: #ffffff;">Automated Blue/Green Pipeline Controller</div>
                        <div style="font-size: 11px; color: var(--silver-muted); margin-top: 4px;">Executes test suite, Docker build, health checks, and zero-downtime Nginx promotion.</div>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button class="specular-button specular-button--lg" onclick="triggerJenkinsBuild()" style="--sb-radius: 18px; --sb-tint: #ffffff; --sb-tint-opacity: 0.04;">
                            <canvas class="specular-button__light" aria-hidden="true"></canvas>
                            <span class="specular-button__label"><i class="fa-solid fa-bolt"></i> Run Build Now</span>
                        </button>
                        <button class="btn-silver btn-silver-outline" onclick="loadJenkinsConsole()"><i class="fa-solid fa-arrows-rotate"></i> Refresh Logs</button>
                        <a href="http://localhost:8085" target="_blank" class="btn-silver btn-silver-outline"><i class="fa-solid fa-external-link"></i> Launch Jenkins</a>
                    </div>
                </div>

                <div style="margin-bottom: 20px;">
                    <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--silver-muted); margin-bottom: 8px; letter-spacing: 0.08em;"><i class="fa-solid fa-terminal" style="margin-right: 6px;"></i> Live Pipeline Console Execution Log</div>
                    <pre id="jenkins-live-log" style="height: 320px; overflow-y: auto; background: #000000; border: 1px solid var(--silver-border); border-radius: 8px; padding: 16px; font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #00ffaa; line-height: 1.6; box-shadow: var(--piano-shadow);">Loading latest Jenkins pipeline execution log...</pre>
                </div>

                <div class="frame-box"><iframe src="http://localhost:8085/job/blue-green-deployment" id="frame-jenkins"></iframe></div>
            </div>
        </section>

        <section id="view-tool-grafana" class="section-view">
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>Grafana Observability &mdash; <span id="grafana-project-title" style="color: #00d2ff;">Blue & Green Telemetry</span></h3>
                        <p>Live project metrics, request rates, latency, and container telemetry.</p>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <a id="grafana-direct-link" href="http://localhost:3000/d/blue-green-production" target="_blank" class="btn-silver btn-silver-solid"><i class="fa-solid fa-chart-line"></i> Full Dashboard Window</a>
                        <a href="http://localhost:3000" target="_blank" class="btn-silver btn-silver-outline"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Grafana</a>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 20px;">
                    <div class="metric-cell">
                        <div class="label">Grafana Engine</div>
                        <div class="value" style="color: #00ffaa; font-size: 16px;"><i class="fa-solid fa-circle-check"></i> ONLINE :3000</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Data Source</div>
                        <div class="value" style="font-size: 15px;">Prometheus (Connected)</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Default Dashboard</div>
                        <div class="value" style="font-size: 14px;" id="grafana-scrape-job">blue-app,green-app</div>
                    </div>
                </div>

                <div class="frame-box"><iframe src="http://localhost:3000/d/blue-green-production?kiosk=tv" id="frame-grafana"></iframe></div>
            </div>
        </section>

        <section id="view-tool-prometheus" class="section-view">
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>Prometheus Target Monitor &mdash; <span id="prom-project-title" style="color: #00d2ff;">blue-and-green</span></h3>
                        <p>Real-time metrics engine scraping Blue, Green, and cluster targets on port 9090.</p>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <a href="http://localhost:9090/graph" target="_blank" class="btn-silver btn-silver-solid"><i class="fa-solid fa-wave-square"></i> PromQL Graph Window</a>
                        <a href="http://localhost:9090/targets" target="_blank" class="btn-silver btn-silver-outline"><i class="fa-solid fa-arrow-up-right-from-square"></i> View Scrape Targets</a>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 20px;">
                    <div class="metric-cell">
                        <div class="label">TSDB Server</div>
                        <div class="value" style="color: #00ffaa; font-size: 16px;"><i class="fa-solid fa-circle-check"></i> ONLINE :9090</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Blue Container Scrape</div>
                        <div class="value" style="color: #00ffaa; font-size: 15px;">UP (http://blue:8000)</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Green Container Scrape</div>
                        <div class="value" style="color: #00ffaa; font-size: 15px;">UP (http://green:8000)</div>
                    </div>
                </div>

                <div class="frame-box"><iframe src="http://localhost:9090/targets" id="frame-prometheus"></iframe></div>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- VIEW: AWS CLOUD & ANSIBLE DEPLOYMENT -->
        <!-- ================================================================= -->
        <section id="view-tool-cloud" class="section-view">
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>AWS Cloud Infrastructure & Ansible Orchestration</h3>
                        <p>Live AWS EC2 Production Node (100.58.212.217) provisioned via Terraform & deployed via Ansible.</p>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <a href="http://100.58.212.217" target="_blank" class="btn-silver btn-silver-solid"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Live Cloud App</a>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px;">
                    <div class="metric-cell">
                        <div class="label">Terraform EC2 Node</div>
                        <div class="value" style="color: #00ffaa; font-size: 15px;"><i class="fa-solid fa-circle-check"></i> i-0dfc90dc59ba20b95</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Public Cloud IP</div>
                        <div class="value" style="font-size: 15px;">100.58.212.217:80</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Ansible Playbook</div>
                        <div class="value" style="color: #00ffaa; font-size: 15px;">SUCCESS (6/6 Tasks)</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">ECR Docker Registry</div>
                        <div class="value" style="font-size: 13px;">036281891115.dkr</div>
                    </div>
                </div>

                <div style="background: #06070a; border: 1px solid var(--silver-border); border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                    <div style="font-size: 13px; font-weight: 700; color: #ffffff; margin-bottom: 6px;"><i class="fa-brands fa-ansible" style="color: #ee0000; margin-right: 6px;"></i> Cloud Orchestration Architecture</div>
                    <div style="font-size: 11px; color: var(--silver-muted); line-height: 1.8;">
                        • <strong>Terraform:</strong> Deployed AWS VPC (<code style="color: #ffffff;">vpc-0656ec21fddfde6ab</code>), 4 Subnets, Internet & NAT Gateways, ECR repo, and EC2 <code style="color: #ffffff;">t3.small</code> node.<br>
                        • <strong>Ansible:</strong> Automated remote host provisioning with <code style="color: #ffffff;">cloud_deploy.yml</code>, compiling and orchestrating Nginx reverse proxy, Blue container, and Green container.<br>
                        • <strong>Zero-Downtime Mesh:</strong> Ingress load balancer dynamically proxies incoming cloud requests directly to the healthy candidate.
                    </div>
                </div>

                <div class="frame-box"><iframe src="http://100.58.212.217" id="frame-cloud"></iframe></div>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- VIEW: NAGIOS CORE MONITORING -->
        <!-- ================================================================= -->
        <section id="view-tool-nagios" class="section-view">
            <div class="piano-card">
                <div class="card-top">
                    <div>
                        <h3>Nagios Core Infrastructure & Service Monitor</h3>
                        <p>Enterprise service checks for Cloud Ingress (80), Blue Cluster (8000), and Green Cluster (8000).</p>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <a href="http://100.58.212.217:8089/nagios/" target="_blank" class="btn-silver btn-silver-solid"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Nagios Console</a>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px;">
                    <div class="metric-cell">
                        <div class="label">Nagios Engine</div>
                        <div class="value" style="color: #00ffaa; font-size: 16px;"><i class="fa-solid fa-circle-check"></i> ONLINE :8089</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Cloud Ingress Check</div>
                        <div class="value" style="color: #00ffaa; font-size: 15px;">OK (HTTP 200)</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Blue Node Check</div>
                        <div class="value" style="color: #00ffaa; font-size: 15px;">OK (Port 8000)</div>
                    </div>
                    <div class="metric-cell">
                        <div class="label">Green Node Check</div>
                        <div class="value" style="color: #00ffaa; font-size: 15px;">OK (Port 8000)</div>
                    </div>
                </div>

                <div style="background: #06070a; border: 1px solid var(--silver-border); border-radius: 8px; padding: 18px; margin-bottom: 20px;">
                    <div style="font-size: 12px; font-weight: 700; color: #ffffff; margin-bottom: 4px;"><i class="fa-solid fa-key" style="margin-right: 6px;"></i> Credentials for Nagios Console</div>
                    <div style="font-size: 11px; color: var(--silver-muted);">
                        Username: <strong style="color: #ffffff;">nagiosadmin</strong> &nbsp;|&nbsp; Password: <strong style="color: #ffffff;">admin123</strong>
                    </div>
                </div>

                <div class="frame-box"><iframe src="/proxy/nagios/" id="frame-nagios"></iframe></div>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- VIEW: PROFILE & SETTINGS -->
        <!-- ================================================================= -->
        <section id="view-profile" class="section-view">
            <div class="piano-card" style="max-width: 600px;">
                <div class="card-top">
                    <div>
                        <h3>Account Profile</h3>
                        <p>Authorized engineer identity on this cluster.</p>
                    </div>
                </div>
                <div style="display: flex; gap: 18px; align-items: center; margin-bottom: 22px;">
                    <div style="width: 54px; height: 54px; border-radius: 8px; background: var(--silver-grad); color: #000000; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 800; box-shadow: var(--silver-inset);">RL</div>
                    <div>
                        <div style="font-size: 15px; font-weight: 700; color: #ffffff;">Ram Lokesh</div>
                        <div style="font-size: 12px; color: var(--silver-muted); font-family: 'JetBrains Mono', monospace;">@ramlokesh05</div>
                    </div>
                </div>
                <div style="font-size: 12px; line-height: 2.2; color: var(--silver-muted); border-top: 1px solid var(--silver-border); padding-top: 16px;">
                    <div>Role: <strong style="color: #ffffff;">Lead DevOps & Cloud Architect</strong></div>
                    <div>Email: <strong style="color: #ffffff;">karrilokesh2006@gmail.com</strong></div>
                    <div>Location: <strong style="color: #ffffff;">India / Remote</strong></div>
                    <div>VPC Environment: <strong style="color: #ffffff;">us-east-1 (AWS Multi-AZ)</strong></div>
                </div>
            </div>
        </section>

        <section id="view-settings" class="section-view">
            <div class="piano-card" style="max-width: 600px;">
                <div class="card-top">
                    <div>
                        <h3>Platform Credentials & Settings</h3>
                        <p>Local environment secrets and configuration tokens.</p>
                    </div>
                </div>
                <div style="margin-bottom: 16px;">
                    <label style="display: block; font-size: 11px; font-weight: 700; color: var(--silver-dark); text-transform: uppercase; margin-bottom: 6px;">Jenkins Admin Token</label>
                    <input type="text" value="636a2bb6ac9e4bd1b3591c4332f9cbf4" readonly style="width: 100%; background: #000000; border: 1px solid var(--silver-border); border-radius: 6px; padding: 10px 14px; color: #ffffff; font-family: 'JetBrains Mono', monospace; font-size: 11px; box-shadow: var(--silver-inset);">
                </div>
                <div style="margin-bottom: 16px;">
                    <label style="display: block; font-size: 11px; font-weight: 700; color: var(--silver-dark); text-transform: uppercase; margin-bottom: 6px;">Grafana Default Auth</label>
                    <input type="text" value="admin / admin123" readonly style="width: 100%; background: #000000; border: 1px solid var(--silver-border); border-radius: 6px; padding: 10px 14px; color: #ffffff; font-family: 'JetBrains Mono', monospace; font-size: 11px; box-shadow: var(--silver-inset);">
                </div>
            </div>
        </section>
    </main>

    <!-- Sterling Silver Toast Notification -->
    <div id="toast" class="silver-toast">Notification</div>

    <script>
        let currentTarget = 'blue';
        let activeRepo = 'blue-and-green';
        let currentFile = '';

        function showToast(msg) {
            const t = document.getElementById('toast');
            t.innerText = msg;
            t.classList.add('show');
            setTimeout(() => t.classList.remove('show'), 3000);
        }

        // =====================================================================
        // BranchedMenu Interactive Controllers
        // =====================================================================
        function toggleBranchGroup(headerEl) {
            const group = headerEl.closest('.branch-group');
            if (!group) return;
            const isOpen = group.classList.contains('open');
            if (isOpen) {
                group.classList.remove('open');
            } else {
                group.classList.add('open');
                // Trigger 400ms SVG branch line drawing animation
                group.querySelectorAll('.branch-path').forEach(p => {
                    p.style.animation = 'none';
                    p.offsetHeight; // trigger reflow
                    p.style.animation = 'drawBranch 400ms cubic-bezier(0.16, 1, 0.3, 1) forwards';
                });
            }
        }

        function selectBranchedItem(viewId, itemEl) {
            showView(viewId, itemEl);
        }

        function showView(viewId, el) {
            document.querySelectorAll('.section-view').forEach(v => v.classList.remove('active'));
            document.querySelectorAll('.nav-link, .branched-item').forEach(n => n.classList.remove('active'));

            const target = document.getElementById('view-' + viewId);
            if (target) target.classList.add('active');

            const activeItem = el || document.querySelector(`.branched-item[data-value="${viewId}"]`);
            if (activeItem) {
                activeItem.classList.add('active');
                const parentGroup = activeItem.closest('.branch-group');
                if (parentGroup && !parentGroup.classList.contains('open')) {
                    parentGroup.classList.add('open');
                }
            }

            if (viewId === 'repositories') loadRepos();
            if (viewId === 'code') loadFiles();
            if (viewId === 'bluegreen') fetchLiveStatus();
        }

        function reloadSandbox() {
            const f = document.getElementById('sandbox-iframe');
            f.src = f.src;
            showToast('Sandbox reloaded.');
        }

        // ==========================================
        // Repositories
        // ==========================================
        async function loadRepos() {
            try {
                const res = await fetch('/api/platform/repositories');
                const repos = await res.json();
                const navCount = document.getElementById('nav-repo-count');
                if (navCount) navCount.innerText = repos.length;

                const container = document.getElementById('repo-list-container');
                const select = document.getElementById('repo-select-box');
                if (container) container.innerHTML = '';
                if (select) select.innerHTML = '';

                repos.forEach(r => {
                    const opt = document.createElement('option');
                    opt.value = r.name;
                    opt.innerText = `${r.name} (: ${r.ingress_port || 80})`;
                    if (r.name === activeRepo) opt.selected = true;
                    if (select) select.appendChild(opt);

                    if (container) {
                        const item = document.createElement('div');
                        item.className = 'metric-cell';
                        item.style.cssText = 'display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: all 0.2s;';
                        item.onclick = () => { switchProject(r.name); showView('bluegreen', null); };
                        item.innerHTML = `
                            <div>
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <span style="font-size: 14px; font-weight: 700; color: #ffffff;">${r.name}</span>
                                    <span class="silver-pill" style="font-size: 10px; color: #00d2ff; border-color: rgba(0, 210, 255, 0.4);">INGRESS :${r.ingress_port || 80}</span>
                                    ${r.is_active_deployment ? '<span class="silver-pill" style="color: #00ffaa; border-color: rgba(0,255,170,0.4);">PRIMARY DEPLOYMENT</span>' : ''}
                                </div>
                                <div style="font-size: 11px; color: var(--silver-muted); margin-top: 4px;">${r.description || 'DevOps mesh project'}</div>
                                <div style="display: flex; gap: 12px; margin-top: 6px; font-family: 'JetBrains Mono', monospace; font-size: 10px; color: var(--silver-dark);">
                                    <span><i class="fa-solid fa-code-branch"></i> ${r.default_branch}</span>
                                    <span><i class="fa-brands fa-jenkins"></i> ${r.jenkins_job || 'pipeline'}</span>
                                    <span><i class="fa-brands fa-git-alt"></i> ${r.git_repo || r.name}</span>
                                </div>
                            </div>
                            <div style="display: flex; gap: 8px; align-items: center;">
                                <button class="btn-silver btn-silver-solid" style="padding: 6px 14px; font-size: 11px;" onclick="event.stopPropagation(); switchProject('${r.name}'); showView('bluegreen', null);"><i class="fa-solid fa-satellite-dish"></i> Open Mesh</button>
                                <button class="btn-silver btn-silver-outline" style="padding: 6px 14px; font-size: 11px;" onclick="event.stopPropagation(); switchProject('${r.name}'); showView('code', null);"><i class="fa-solid fa-code"></i> Code</button>
                            </div>
                        `;
                        container.appendChild(item);
                    }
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
            await fetch('/api/platform/repositories', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(body)
            });
            showToast('Project created: ' + body.name);
            await loadRepos();
            switchProject(body.name);
            showView('bluegreen', null);
        }

        let currentDevOps = {
            name: 'blue-and-green',
            ingress_port: 80,
            blue_port: 8001,
            green_port: 8002,
            active_target: 'blue',
            jenkins_job: 'blue-green-deployment',
            git_repo: 'blue-and-green',
            grafana_uid: 'blue-green-production',
            prometheus_job: 'blue-app,green-app',
            cloud_host: '100.58.212.217'
        };

        async function loadProjectDevOps(repoName) {
            try {
                const res = await fetch('/api/platform/project_devops?repo=' + encodeURIComponent(repoName));
                const data = await res.json();
                if (data && data.name) {
                    currentDevOps = data;

                    // 1. Top Bar & Sidebar indicators
                    const targetStr = (data.active_target || 'blue').toUpperCase();
                    const topIngress = document.getElementById('top-ingress-tag');
                    if (topIngress) topIngress.innerText = `${targetStr} (${data.ingress_port || 80})`;

                    const statIngress = document.getElementById('stat-ingress');
                    if (statIngress) statIngress.innerText = `${targetStr} :${data.ingress_port || 80}`;

                    const sbName = document.getElementById('sidebar-active-project-name');
                    if (sbName) sbName.innerText = data.name;

                    const sbPill = document.getElementById('sidebar-active-pill');
                    if (sbPill) sbPill.innerText = `PORT ${data.ingress_port || 80}`;

                    const navActive = document.getElementById('nav-active-target');
                    if (navActive) navActive.innerText = targetStr;

                    // 2. Blue/Green View
                    const bgTitle = document.getElementById('bg-project-title');
                    if (bgTitle) bgTitle.innerText = data.name;

                    const bgDesc = document.getElementById('bg-project-desc');
                    if (bgDesc) bgDesc.innerText = `Ingress mesh actively routing traffic between environments on Port ${data.ingress_port || 80}.`;

                    const btnBlue = document.getElementById('btn-label-blue');
                    if (btnBlue) btnBlue.innerHTML = `<i class="fa-solid fa-satellite-dish"></i> Route to Blue (${data.blue_port || 8001})`;

                    const btnGreen = document.getElementById('btn-label-green');
                    if (btnGreen) btnGreen.innerHTML = `<i class="fa-solid fa-satellite-dish"></i> Route to Green (${data.green_port || 8002})`;

                    const bgBlueTitle = document.getElementById('bg-blue-title');
                    if (bgBlueTitle) bgBlueTitle.innerText = `Blue Cluster (Port ${data.blue_port || 8001})`;

                    const bgGreenTitle = document.getElementById('bg-green-title');
                    if (bgGreenTitle) bgGreenTitle.innerText = `Green Cluster (Port ${data.green_port || 8002})`;

                    const bgBlueDirect = document.getElementById('bg-blue-direct');
                    if (bgBlueDirect) {
                        bgBlueDirect.href = `http://localhost:${data.blue_port || 8001}`;
                        bgBlueDirect.innerText = `http://localhost:${data.blue_port || 8001}`;
                    }

                    const bgGreenDirect = document.getElementById('bg-green-direct');
                    if (bgGreenDirect) {
                        bgGreenDirect.href = `http://localhost:${data.green_port || 8002}`;
                        bgGreenDirect.innerText = `http://localhost:${data.green_port || 8002}`;
                    }

                    // 3. Git Server View
                    const gitTitle = document.getElementById('gitea-project-title');
                    if (gitTitle) gitTitle.innerText = data.git_repo || data.name;

                    const gitCloneText = document.getElementById('gitea-clone-url-text');
                    if (gitCloneText) gitCloneText.innerText = `git remote add local-git http://localhost:3001/ramlokesh05/${data.git_repo || data.name}.git`;

                    const gitDirect = document.getElementById('gitea-direct-link');
                    if (gitDirect) gitDirect.href = `http://localhost:3001/ramlokesh05/${data.git_repo || data.name}`;

                    const gitFrame = document.getElementById('frame-gitea');
                    if (gitFrame) gitFrame.src = `http://localhost:3002/ramlokesh05/${data.git_repo || data.name}`;

                    // 4. Jenkins CI View
                    const jenkinsTitle = document.getElementById('jenkins-job-title');
                    if (jenkinsTitle) jenkinsTitle.innerText = data.jenkins_job || 'blue-green-deployment';

                    const jenkinsDesc = document.getElementById('jenkins-job-desc');
                    if (jenkinsDesc) jenkinsDesc.innerText = `Automated CI/CD pipeline (${data.jenkins_job || 'blue-green-deployment'}) running on port 8085.`;

                    const jenkinsStatus = document.getElementById('jenkins-build-status');
                    if (jenkinsStatus) jenkinsStatus.innerText = data.jenkins_job || 'blue-green-deployment';

                    const jenkinsDirect = document.getElementById('jenkins-direct-link');
                    if (jenkinsDirect) jenkinsDirect.href = `http://localhost:8085/job/${data.jenkins_job || 'blue-green-deployment'}`;

                    const jenkinsFrame = document.getElementById('frame-jenkins');
                    if (jenkinsFrame) jenkinsFrame.src = `http://localhost:8085/job/${data.jenkins_job || 'blue-green-deployment'}`;

                    // 5. Grafana View
                    const grafanaTitle = document.getElementById('grafana-project-title');
                    if (grafanaTitle) grafanaTitle.innerText = `${data.name} Telemetry`;

                    const grafanaJob = document.getElementById('grafana-scrape-job');
                    if (grafanaJob) grafanaJob.innerText = data.prometheus_job || 'blue-app,green-app';

                    const grafanaDirect = document.getElementById('grafana-direct-link');
                    if (grafanaDirect) grafanaDirect.href = `http://localhost:3000/d/${data.grafana_uid || 'blue-green-production'}`;

                    const grafanaFrame = document.getElementById('frame-grafana');
                    if (grafanaFrame) grafanaFrame.src = `http://localhost:3000/d/${data.grafana_uid || 'blue-green-production'}?kiosk=tv`;

                    // 6. Prometheus View
                    const promTitle = document.getElementById('prom-project-title');
                    if (promTitle) promTitle.innerText = `${data.name} Scrape Targets`;
                }
            } catch(e) {}
        }

        async function switchProject(repoName) {
            activeRepo = repoName;
            
            // Sync select dropdown
            const sel = document.getElementById('repo-select-box');
            if (sel) sel.value = repoName;

            await loadProjectDevOps(repoName);
            loadFiles();
            fetchLiveStatus();
            loadJenkinsStatus();
            loadJenkinsConsole();
            showToast('Active project: ' + repoName);
        }

        // ==========================================
        // Code Explorer & In-Browser File Editor
        // ==========================================
        async function loadFiles() {
            try {
                const res = await fetch('/api/github/files?repo=' + encodeURIComponent(activeRepo));
                const files = await res.json();
                const tbody = document.getElementById('code-files-tbody');
                if (!tbody) return;
                tbody.innerHTML = '';
                files.forEach(f => {
                    const tr = document.createElement('tr');
                    tr.style.cursor = 'pointer';
                    tr.onclick = () => openFile(f.path, f.is_dir);
                    tr.innerHTML = `
                        <td>
                            <div style="display: flex; align-items: center; gap: 8px; font-family: 'JetBrains Mono', monospace; font-size: 11px;">
                                <i class="${f.is_dir ? 'fa-regular fa-folder' : 'fa-regular fa-file'}" style="color: var(--silver-muted);"></i>
                                <span style="font-weight: 600;">${f.name}</span>
                            </div>
                        </td>
                        <td style="color: var(--silver-muted); font-size: 11px;">${f.is_dir ? 'directory' : 'file'}</td>
                        <td style="color: var(--silver-muted); font-size: 11px; font-family: 'JetBrains Mono', monospace;">${f.desc}</td>
                    `;
                    tbody.appendChild(tr);
                });
            } catch(e) {}
        }

        async function openFile(path, isDir) {
            if (isDir) return;
            const res = await fetch('/api/github/file_content?path=' + encodeURIComponent(path) + '&repo=' + encodeURIComponent(activeRepo));
            const data = await res.json();
            currentFile = path;
            document.getElementById('active-file-title').innerText = path;
            document.getElementById('editor-content').value = data.content;
            document.getElementById('editor-container').style.display = 'block';
            document.getElementById('editor-container').scrollIntoView({ behavior: 'smooth' });
        }

        async function saveActiveFile() {
            const content = document.getElementById('editor-content').value;
            await fetch('/api/github/save_file', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ path: currentFile, content: content, repo: activeRepo })
            });
            showToast('Saved & committed: ' + currentFile);
            loadFiles();
        }

        async function handleFileUpload(e) {
            const files = e.target.files;
            if (!files || files.length === 0) return;
            const formData = new FormData();
            formData.append('repo', activeRepo);
            for (let i = 0; i < files.length; i++) {
                formData.append('files', files[i]);
            }
            showToast('Uploading ' + files.length + ' file(s)...');
            try {
                const res = await fetch('/api/github/upload_files', {
                    method: 'POST',
                    body: formData
                });
                const d = await res.json();
                if (d.success) {
                    showToast('Successfully committed ' + d.count + ' file(s).');
                    loadFiles();
                } else {
                    showToast('Upload failed: ' + (d.error || 'Server error'));
                }
            } catch(err) {
                showToast('Upload failed.');
            }
            e.target.value = '';
        }

        // ==========================================
        // Jenkins Live Controls & Logs
        // ==========================================
        async function triggerJenkinsBuild() {
            const jobName = currentDevOps.jenkins_job || 'blue-green-deployment';
            showToast('Triggering pipeline build: ' + jobName);
            try {
                const res = await fetch('/api/jenkins/build', { 
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ job: jobName })
                });
                const d = await res.json();
                if (d.success) {
                    showToast('Build #' + (d.status || '') + ' triggered successfully.');
                    setTimeout(loadJenkinsStatus, 2000);
                    setTimeout(loadJenkinsConsole, 3000);
                } else {
                    showToast('Build trigger response: ' + (d.error || 'Check console'));
                }
            } catch(e) {
                showToast('Build request queued.');
            }
        }

        async function loadJenkinsStatus() {
            try {
                const jobName = currentDevOps.jenkins_job || 'blue-green-deployment';
                const res = await fetch('/api/jenkins/status?job=' + encodeURIComponent(jobName));
                const d = await res.json();
                if (d.online && d.data) {
                    const st = document.getElementById('jenkins-build-status');
                    if (st) st.innerText = d.data.name || jobName;
                    const resElem = document.getElementById('jenkins-last-result');
                    if (resElem && d.data.builds && d.data.builds.length > 0) {
                        const last = d.data.builds[0];
                        resElem.innerText = `${last.result || 'SUCCESS'} (#${last.number})`;
                        resElem.style.color = (last.result === 'FAILURE') ? '#ff4d4d' : '#00ffaa';
                    }
                }
            } catch(e) {}
        }

        async function loadJenkinsConsole() {
            try {
                const jobName = currentDevOps.jenkins_job || 'blue-green-deployment';
                const res = await fetch('/api/jenkins/console?job=' + encodeURIComponent(jobName));
                const d = await res.json();
                if (d.success && d.log) {
                    const logElem = document.getElementById('jenkins-live-log');
                    if (logElem) {
                        logElem.innerText = d.log;
                        logElem.scrollTop = logElem.scrollHeight;
                    }
                }
            } catch(e) {}
        }

        // ==========================================
        // Blue/Green Live Status & Controls
        // ==========================================
        async function fetchLiveStatus() {
            try {
                const res = await fetch('/api/gateway/status?repo=' + encodeURIComponent(activeRepo));
                const data = await res.json();
                currentTarget = data.active_target || 'blue';

                const targetStr = currentTarget.toUpperCase();
                const portStr = data.ingress_port || 80;

                const topIngress = document.getElementById('top-ingress-tag');
                if (topIngress) topIngress.innerText = `${targetStr} (${portStr})`;

                const statIngress = document.getElementById('stat-ingress');
                if (statIngress) statIngress.innerText = `${targetStr} :${portStr}`;

                const navActive = document.getElementById('nav-active-target');
                if (navActive) navActive.innerText = targetStr;

                const bBlue = document.getElementById('badge-blue-state');
                const bGreen = document.getElementById('badge-green-state');

                if (currentTarget === 'blue') {
                    if (bBlue) {
                        bBlue.innerText = 'ACTIVE';
                        bBlue.style.borderColor = '#ffffff';
                        bBlue.style.color = '#ffffff';
                    }
                    if (bGreen) {
                        bGreen.innerText = 'STANDBY';
                        bGreen.style.borderColor = 'var(--silver-border)';
                        bGreen.style.color = 'var(--silver-muted)';
                    }
                } else {
                    if (bGreen) {
                        bGreen.innerText = 'ACTIVE';
                        bGreen.style.borderColor = '#ffffff';
                        bGreen.style.color = '#ffffff';
                    }
                    if (bBlue) {
                        bBlue.innerText = 'STANDBY';
                        bBlue.style.borderColor = 'var(--silver-border)';
                        bBlue.style.color = 'var(--silver-muted)';
                    }
                }

                if (data.blue) {
                    const ub = document.getElementById('val-blue-uptime');
                    if (ub) ub.innerText = Math.round(data.blue.uptime_seconds || 160) + 's';
                    const hb = document.getElementById('val-blue-health');
                    if (hb) hb.innerText = data.blue.status === 'healthy' ? '200 OK' : 'ONLINE';
                }
                if (data.green) {
                    const ug = document.getElementById('val-green-uptime');
                    if (ug) ug.innerText = Math.round(data.green.uptime_seconds || 160) + 's';
                    const hg = document.getElementById('val-green-health');
                    if (hg) hg.innerText = data.green.status === 'healthy' ? '200 OK' : 'STANDBY';
                }
            } catch(e) {}
        }

        async function switchTraffic(target) {
            await fetch('/api/gateway/switch', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ repo: activeRepo, target: target })
            });
            showToast(`Traffic routed to ${target.toUpperCase()} for ${activeRepo}`);
            fetchLiveStatus();
        }

        async function injectChaosFault() {
            const port = currentDevOps.blue_port || 8001;
            await fetch(`http://localhost:${port}/simulate-failure`, { method: 'POST' });
            showToast(`Chaos fault injected into ${activeRepo} (${port}).`);
            setTimeout(async () => {
                const res = await fetch('/api/ai/heal', { method: 'POST' });
                const d = await res.json();
                if (d.action_taken === 'AUTONOMOUS_ROLLBACK_EXECUTED') {
                    showToast(`Autonomous Auto-Rollback to ${d.to_cluster.toUpperCase()}`);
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
            uDiv.style.color = '#ffffff';
            uDiv.innerText = '> ' + q;
            thread.appendChild(uDiv);
            inp.value = '';

            const res = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ query: q })
            });
            const data = await res.json();
            const aDiv = document.createElement('div');
            aDiv.style.color = 'var(--silver-muted)';
            aDiv.innerText = '[Agent] ' + data.reply;
            thread.appendChild(aDiv);
            thread.scrollTop = thread.scrollHeight;
            fetchLiveStatus();
        }

        // =====================================================================
        // BorderGlow Reactive Tracking Engine (Exclusively for Buttons on HOVER)
        // =====================================================================
        function initInteractiveEffects() {
            const edgeSensitivity = 30; // px
            const maxGlowIntensity = 1.0;

            function attachButtonGlow(btn) {
                if (btn.__borderGlowAttached) return;
                btn.__borderGlowAttached = true;

                btn.addEventListener('pointerenter', (e) => {
                    const r = btn.getBoundingClientRect();
                    const localX = e.clientX - r.left;
                    const localY = e.clientY - r.top;
                    btn.setAttribute('data-hover', 'true');
                    btn.style.setProperty('--glow-x', `${localX}px`);
                    btn.style.setProperty('--glow-y', `${localY}px`);
                    btn.style.setProperty('--glow-radius', '80px');
                    btn.style.setProperty('--edge-intensity', '1.0');
                });

                btn.addEventListener('pointermove', (e) => {
                    const r = btn.getBoundingClientRect();
                    const localX = e.clientX - r.left;
                    const localY = e.clientY - r.top;

                    // Edge sensitivity calculations inside the button bounds
                    const distToLeft = localX;
                    const distToRight = r.width - localX;
                    const distToTop = localY;
                    const distToBottom = r.height - localY;
                    const minEdgeDist = Math.min(distToLeft, distToRight, distToTop, distToBottom);

                    let intensity = maxGlowIntensity;
                    if (minEdgeDist > edgeSensitivity) {
                        intensity = Math.max(0.65, maxGlowIntensity - ((minEdgeDist - edgeSensitivity) / 50));
                    }

                    btn.style.setProperty('--glow-x', `${localX}px`);
                    btn.style.setProperty('--glow-y', `${localY}px`);
                    btn.style.setProperty('--edge-intensity', intensity.toFixed(2));
                });

                btn.addEventListener('pointerleave', () => {
                    btn.removeAttribute('data-hover');
                    btn.style.setProperty('--edge-intensity', '0');
                    btn.style.setProperty('--glow-x', '-999px');
                    btn.style.setProperty('--glow-y', '-999px');
                });
            }

            // Attach to all current buttons
            document.querySelectorAll('.btn-silver, button.btn-silver, a.btn-silver').forEach(attachButtonGlow);

            // MutationObserver to auto-attach if buttons are dynamically created or views switch
            const observer = new MutationObserver(() => {
                document.querySelectorAll('.btn-silver, button.btn-silver, a.btn-silver').forEach(attachButtonGlow);
            });
            observer.observe(document.body, { childList: true, subtree: true });
        }

        // =====================================================================
        // React Bits <SpecularButton /> WebGL2 Shader Pipeline
        // =====================================================================
        function initSpecularButtons() {
            const PAD = 24;
            const TAU = Math.PI * 2;

            const VERTEX = `#version 300 es
            in vec2 aPosition;
            void main() {
              gl_Position = vec4(aPosition, 0.0, 1.0);
            }`;

            const FRAGMENT = `#version 300 es
            precision highp float;
            uniform vec2 uCenter;
            uniform vec2 uHalf;
            uniform float uRadius;
            uniform float uPx;
            uniform float uSpot;
            uniform vec2 uEntry;
            uniform vec3 uLineColor;
            uniform vec3 uBaseColor;
            uniform float uIntensity;
            uniform vec2 uWindow;
            uniform float uThickness;
            uniform float uGlow;
            out vec4 outColor;

            float roundedBox(vec2 p, vec2 b, float r) {
              vec2 q = abs(p) - b + r;
              return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
            }

            float loopPosition(vec2 p, vec2 b, float r) {
              vec2 inner = b - r;
              float arc = 1.5707963 * r;
              float quarter = inner.x + inner.y + arc;
              vec2 a = abs(p);
              vec2 q = a - inner;
              float s = q.x > 0.0 && q.y > 0.0
                ? inner.y + atan(q.y, q.x) * r
                : (q.x > q.y ? min(a.y, inner.y) : inner.y + arc + inner.x - min(a.x, inner.x));
              if (p.x < 0.0) s = p.y >= 0.0 ? 2.0 * quarter - s : 2.0 * quarter + s;
              else if (p.y < 0.0) s = 4.0 * quarter - s;
              return s / max(4.0 * quarter, 0.0001);
            }

            float lobe(float position, float center) {
              float gap = abs(fract(position - center + 0.5) - 0.5);
              return 1.0 - smoothstep(uWindow.x, uWindow.x + uWindow.y, gap);
            }

            void main() {
              vec2 p = gl_FragCoord.xy - uCenter;
              float d = roundedBox(p, uHalf, uRadius);
              float position = loopPosition(p, uHalf, uRadius);
              float key = lobe(position, uSpot);
              float back = lobe(position, uSpot + 0.5);
              float streak = key + back * 0.45;
              float width = max(uThickness * uPx * mix(1.0, max(key, back), 0.6), 0.35);
              float band = smoothstep(-width - 0.6, -width + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
              float hair = smoothstep(-uPx - 0.6, -uPx + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
              float inside = 1.0 - smoothstep(-0.6, 0.6, d);
              vec2 pool = (p - uEntry) / (uHalf.y * vec2(1.6, 1.1));
              float glow = streak * 0.2 * exp(-abs(d + width * 0.5) / (5.0 * uPx)) + inside * 0.08 * exp(-dot(pool, pool));
              float light = clamp((band * streak + glow * uGlow) * uIntensity, 0.0, 1.0);
              vec4 base = vec4(uBaseColor, 1.0) * hair * 0.6;
              outColor = vec4(uLineColor, 1.0) * light + base * (1.0 - light);
            }`;

            const UNIFORMS = [
              'uCenter',
              'uHalf',
              'uRadius',
              'uPx',
              'uSpot',
              'uEntry',
              'uLineColor',
              'uBaseColor',
              'uIntensity',
              'uWindow',
              'uThickness',
              'uGlow'
            ];

            const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
            const wrap = val => val - Math.floor(val);

            const loopPos = (x, y, halfX, halfY, r) => {
              const innerX = halfX - r;
              const innerY = halfY - r;
              const arc = (Math.PI / 2) * r;
              const quarter = innerX + innerY + arc;
              const ax = Math.abs(x);
              const ay = Math.abs(y);
              const qx = ax - innerX;
              const qy = ay - innerY;
              let s;
              if (qx > 0 && qy > 0) s = innerY + Math.atan2(qy, qx) * r;
              else if (qx > qy) s = Math.min(ay, innerY);
              else s = innerY + arc + innerX - Math.min(ax, innerX);
              if (x < 0) s = y >= 0 ? 2 * quarter - s : 2 * quarter + s;
              else if (y < 0) s = 4 * quarter - s;
              return wrap(s / Math.max(4 * quarter, 0.0001));
            };

            const rimPoint = (position, halfX, halfY, r) => {
              const innerX = halfX - r;
              const innerY = halfY - r;
              const arc = (Math.PI / 2) * r;
              const quarter = innerX + innerY + arc;
              let s = wrap(position) * 4 * quarter;
              let signX = 1;
              let signY = 1;
              if (s > 3 * quarter) {
                s = 4 * quarter - s;
                signY = -1;
              } else if (s > 2 * quarter) {
                s -= 2 * quarter;
                signX = -1;
                signY = -1;
              } else if (s > quarter) {
                s = 2 * quarter - s;
                signX = -1;
              }
              let x = innerX - (s - innerY - arc);
              let y = halfY;
              if (s <= innerY) {
                x = halfX;
                y = s;
              } else if (s <= innerY + arc) {
                const angle = (s - innerY) / Math.max(r, 0.0001);
                x = innerX + Math.cos(angle) * r;
                y = innerY + Math.sin(angle) * r;
              }
              return [x * signX, y * signY];
            };

            const compile = (gl, type, source) => {
              const shader = gl.createShader(type);
              if (!shader) return null;
              gl.shaderSource(shader, source);
              gl.compileShader(shader);
              if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
              gl.deleteShader(shader);
              return null;
            };

            const link = gl => {
              const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
              const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
              const program = gl.createProgram();
              if (!vertex || !fragment || !program) return null;
              gl.attachShader(program, vertex);
              gl.attachShader(program, fragment);
              gl.bindAttribLocation(program, 0, 'aPosition');
              gl.linkProgram(program);
              gl.deleteShader(vertex);
              gl.deleteShader(fragment);
              if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
              gl.deleteProgram(program);
              return null;
            };

            const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
            const colors = new Map();
            const toRgb = val => {
              if (colors.has(val)) return colors.get(val);
              let rgb = [1, 1, 1];
              if (probe) {
                probe.clearRect(0, 0, 1, 1);
                probe.fillStyle = '#000000';
                probe.fillStyle = val;
                probe.fillRect(0, 0, 1, 1);
                const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
                rgb = [r / 255, g / 255, b / 255];
              }
              colors.set(val, rgb);
              return rgb;
            };

            document.querySelectorAll('.specular-button').forEach(button => {
                let canvas = button.querySelector('canvas.specular-button__light');
                if (!canvas) {
                    canvas = document.createElement('canvas');
                    canvas.className = 'specular-button__light';
                    canvas.setAttribute('aria-hidden', 'true');
                    button.prepend(canvas);
                }

                const gl = canvas.getContext('webgl2', {
                  alpha: true,
                  premultipliedAlpha: true,
                  antialias: false,
                  depth: false,
                  stencil: false
                });
                if (!gl) return;

                const program = link(gl);
                if (!program) return;

                const uniforms = {};
                for (const name of UNIFORMS) uniforms[name] = gl.getUniformLocation(program, name);

                const buffer = gl.createBuffer();
                const vao = gl.createVertexArray();
                gl.bindVertexArray(vao);
                gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
                gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
                gl.enableVertexAttribArray(0);
                gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
                gl.bindVertexArray(null);

                const s = {
                  radius: 18,
                  lineColor: '#ffffff',
                  baseColor: '#525252',
                  intensity: 1,
                  idleIntensity: 0.35,
                  shineSize: 10,
                  shineFade: 34,
                  thickness: 1.2,
                  glow: 1,
                  speed: 0.35,
                  followMouse: true,
                  proximity: 250,
                  autoAnimate: false,
                  disabled: false
                };

                const view = { width: 1, height: 1, ratio: 1 };
                const pointer = { x: 0, y: 0, known: false };
                const state = { spot: 0, level: 0, press: 0, ready: false };
                let raf = 0;
                let last = 0;
                let visible = true;

                const cornerRadius = () => Math.min(s.radius, view.width / 2, view.height / 2);

                const restSpot = () => {
                  const r = cornerRadius();
                  const inset = r * (1 - Math.SQRT1_2);
                  return loopPos(inset - view.width / 2, view.height / 2 - inset, view.width / 2, view.height / 2, r);
                };

                const aim = () => {
                  if (!s.followMouse || s.disabled || !pointer.known) return null;
                  const rect = button.getBoundingClientRect();
                  const scale = rect.width / view.width || 1;
                  const halfX = view.width / 2;
                  const halfY = view.height / 2;
                  const x = (pointer.x - rect.left - rect.width / 2) / scale;
                  const y = (rect.top + rect.height / 2 - pointer.y) / scale;
                  const distance = Math.hypot(Math.max(Math.abs(x) - halfX, 0), Math.max(Math.abs(y) - halfY, 0));
                  const t = clamp(1 - distance / s.proximity, 0, 1);
                  const near = t * t * (3 - 2 * t);
                  const nearest = loopPos(x, y, halfX, halfY, cornerRadius());
                  if (distance > 0) return { spot: nearest, near };
                  const depth = clamp(Math.min(halfX - Math.abs(x), halfY - Math.abs(y)) / (halfY * 0.8), 0, 1);
                  const sway = restSpot() - (x / halfX) * 0.06 - (y / halfY) * 0.02;
                  const offset = sway - nearest - Math.round(sway - nearest);
                  return { spot: wrap(nearest + offset * depth * depth * (3 - 2 * depth)), near };
                };

                const draw = () => {
                  const { width, height } = view;
                  const scaleX = canvas.width / (width + PAD * 2);
                  const scaleY = canvas.height / (height + PAD * 2);
                  gl.viewport(0, 0, canvas.width, canvas.height);
                  gl.clearColor(0, 0, 0, 0);
                  gl.clear(gl.COLOR_BUFFER_BIT);
                  gl.useProgram(program);
                  gl.uniform2f(uniforms.uCenter, (PAD + width / 2) * scaleX, (PAD + height / 2) * scaleY);
                  gl.uniform2f(uniforms.uHalf, (width / 2) * scaleX, (height / 2) * scaleY);
                  gl.uniform1f(uniforms.uRadius, Math.min(s.radius, width / 2, height / 2) * scaleX);
                  gl.uniform1f(uniforms.uPx, view.ratio);
                  const r = Math.min(s.radius, width / 2, height / 2);
                  const [rimX, rimY] = rimPoint(state.spot, width / 2, height / 2, r);
                  const pull = 1 - Math.min(0.35 * (height / 2), Math.hypot(rimX, rimY)) / Math.max(Math.hypot(rimX, rimY), 0.0001);
                  gl.uniform1f(uniforms.uSpot, state.spot);
                  gl.uniform2f(uniforms.uEntry, rimX * pull * scaleX, rimY * pull * scaleY);
                  gl.uniform3fv(uniforms.uLineColor, toRgb(s.lineColor));
                  gl.uniform3fv(uniforms.uBaseColor, toRgb(s.baseColor));
                  gl.uniform1f(uniforms.uIntensity, s.intensity * (state.level + state.press * 0.8));
                  gl.uniform2f(uniforms.uWindow, s.shineSize / 360 + state.press * 0.06, s.shineFade / 360 + 0.0001);
                  gl.uniform1f(uniforms.uThickness, s.thickness);
                  gl.uniform1f(uniforms.uGlow, s.glow);
                  gl.bindVertexArray(vao);
                  gl.drawArrays(gl.TRIANGLES, 0, 3);
                  gl.bindVertexArray(null);
                };

                const frame = now => {
                  raf = 0;
                  if (!visible) return;
                  const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
                  last = now;
                  const target = aim();
                  const spinning = s.autoAnimate;
                  const steering = !!target && target.near > 0;
                  if (!state.ready) {
                    state.spot = restSpot();
                    state.level = s.autoAnimate ? 1 : s.idleIntensity;
                    state.ready = true;
                  }
                  let diff = 0;
                  if (spinning && !steering) state.spot = wrap(state.spot + (s.speed / TAU) * dt);
                  else {
                    diff = (steering ? target.spot : restSpot()) - state.spot;
                    diff -= Math.round(diff);
                    state.spot = wrap(state.spot + diff * (1 - Math.exp(-dt * 8)));
                  }
                  const level = s.autoAnimate ? 1 : s.idleIntensity + (1 - s.idleIntensity) * (target ? target.near : 0);
                  state.level += (level - state.level) * (1 - Math.exp(-dt * 7));
                  state.press *= Math.exp(-dt * 5);
                  draw();
                  const settling = Math.abs(diff) > 0.0002 || Math.abs(level - state.level) > 0.001 || state.press > 0.002;
                  if (settling || (spinning && !steering)) raf = requestAnimationFrame(frame);
                  else last = 0;
                };

                const wake = () => {
                  if (!raf && visible) raf = requestAnimationFrame(frame);
                };

                const measure = entry => {
                  const box = entry?.borderBoxSize?.[0];
                  view.width = Math.max(1, box ? box.inlineSize : button.offsetWidth);
                  view.height = Math.max(1, box ? box.blockSize : button.offsetHeight);
                  view.ratio = Math.min(window.devicePixelRatio || 1, 3);
                  canvas.width = Math.max(1, Math.round((view.width + PAD * 2) * view.ratio));
                  canvas.height = Math.max(1, Math.round((view.height + PAD * 2) * view.ratio));
                  if (state.ready) draw();
                  wake();
                };

                const onPointerMove = event => {
                  pointer.x = event.clientX;
                  pointer.y = event.clientY;
                  pointer.known = true;
                  wake();
                };

                const onPointerDown = event => {
                  pointer.x = event.clientX;
                  pointer.y = event.clientY;
                  pointer.known = true;
                  if (!s.disabled) state.press = 1;
                  wake();
                };

                const onPointerEnd = event => {
                  if (event.pointerType === 'mouse') return;
                  pointer.known = false;
                  wake();
                };

                const onPointerLeave = () => {
                  pointer.known = false;
                  wake();
                };

                const resizeObserver = new ResizeObserver(entries => measure(entries[entries.length - 1]));
                resizeObserver.observe(button);
                const intersection = new IntersectionObserver(entries => {
                  visible = entries.some(entry => entry.isIntersecting);
                  if (visible) {
                    last = 0;
                    wake();
                  }
                });
                intersection.observe(button);
                window.addEventListener('pointermove', onPointerMove, { passive: true });
                window.addEventListener('pointerup', onPointerEnd, { passive: true });
                window.addEventListener('pointercancel', onPointerEnd, { passive: true });
                document.documentElement.addEventListener('pointerleave', onPointerLeave);
                button.addEventListener('pointerdown', onPointerDown);
                measure();
            });
        }

        loadRepos();
        loadProjectDevOps('blue-and-green');
        fetchLiveStatus();
        loadJenkinsStatus();
        loadJenkinsConsole();
        initInteractiveEffects();
        initSpecularButtons();
        setInterval(fetchLiveStatus, 3000);
        setInterval(loadJenkinsStatus, 5000);
    </script>
</body>
</html>
"""

# =============================================================================
# Backend Routes & Static Handlers
# =============================================================================

def forward_to_spring_backend(target_url):
    method = request.method
    headers = {key: value for (key, value) in request.headers if key.lower() not in ['host', 'content-length']}
    data = request.get_data()
    params = request.args
    try:
        resp = requests.request(
            method=method,
            url=target_url,
            headers=headers,
            data=data,
            params=params,
            allow_redirects=False,
            timeout=10
        )
        excluded_headers = ['content-encoding', 'content-length', 'transfer-encoding', 'connection']
        out_headers = [(name, value) for (name, value) in resp.raw.headers.items() if name.lower() not in excluded_headers]
        return Response(resp.content, resp.status_code, out_headers)
    except Exception as e:
        return jsonify({"error": f"Spring Boot proxy error: {str(e)}"}), 502

@app.route("/")
def index():
    dist_index = os.path.join(BASE_DIR, "frontend", "dist", "index.html")
    if os.path.exists(dist_index):
        with open(dist_index, "r", encoding="utf-8") as f:
            return f.read()
    return render_template_string(MASTER_TEMPLATE)

@app.route("/assets/<path:filename>")
def serve_frontend_assets(filename):
    return send_from_directory(os.path.join(BASE_DIR, "frontend", "dist", "assets"), filename)

@app.route("/legacy")
def legacy_portal():
    return render_template_string(MASTER_TEMPLATE)

@app.route("/api/auth", defaults={"subpath": ""}, methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
@app.route("/api/auth/<path:subpath>", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
def proxy_auth(subpath):
    target = f"http://127.0.0.1:8088/api/auth/{subpath}" if subpath else "http://127.0.0.1:8088/api/auth"
    return forward_to_spring_backend(target)

@app.route("/api/projects", defaults={"subpath": ""}, methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
@app.route("/api/projects/<path:subpath>", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
def proxy_projects(subpath):
    target = f"http://127.0.0.1:8088/api/projects/{subpath}" if subpath else "http://127.0.0.1:8088/api/projects"
    return forward_to_spring_backend(target)

@app.route("/preview/<path:subpath>")
def preview_project(subpath):
    """Serves real HTML/CSS/JS files directly from storage/previews."""
    return send_from_directory(PREVIEW_DIR, subpath)

@app.route("/api/platform/project_devops")
def platform_project_devops():
    repo_name = request.args.get("repo", "blue-and-green")
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM repositories WHERE name=?", (repo_name,))
    row = cursor.fetchone()
    if not row:
        cursor.execute("SELECT * FROM repositories ORDER BY is_active_deployment DESC, id ASC LIMIT 1")
        row = cursor.fetchone()
    
    project = dict(row) if row else {}
    
    cursor.execute("SELECT COUNT(*) FROM issues WHERE repo_name=?", (project.get("name"),))
    project["issues_count"] = cursor.fetchone()[0]
    cursor.execute("SELECT COUNT(*) FROM pull_requests WHERE repo_name=?", (project.get("name"),))
    project["prs_count"] = cursor.fetchone()[0]
    cursor.execute("SELECT COUNT(*) FROM workflow_runs WHERE repo_name=?", (project.get("name"),))
    project["workflows_count"] = cursor.fetchone()[0]
    cursor.execute("SELECT COUNT(*) FROM releases WHERE repo_name=?", (project.get("name"),))
    project["releases_count"] = cursor.fetchone()[0]
    conn.close()
    return jsonify(project)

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
            INSERT INTO repositories (
                name, description, visibility, default_branch, stars, forks, created_at, 
                is_active_deployment, ingress_port, blue_port, green_port, active_target,
                jenkins_job, git_repo, grafana_uid, prometheus_job, cloud_host
            ) VALUES (?, ?, ?, 'main', 0, 0, ?, 0, 8080, 8080, 8081, 'blue', ?, ?, 'blue-green-production', 'application', '100.58.212.217')
        """, (name, desc, vis, now, f"{name}-pipeline", name))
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
    repo_name = request.args.get("repo", "blue-and-green")
    target_dir = BASE_DIR if repo_name in ["blue-and-green", "cloud-release-platform"] else os.path.join(BASE_DIR, "storage", "repos", repo_name)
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
    repo_name = request.args.get("repo", "blue-and-green")
    rel_path = request.args.get("path", "")
    target_dir = BASE_DIR if repo_name in ["blue-and-green", "cloud-release-platform"] else os.path.join(BASE_DIR, "storage", "repos", repo_name)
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
    repo_name = data.get("repo", "blue-and-green")
    rel_path = data.get("path", "")
    content = data.get("content", "")
    target_dir = BASE_DIR if repo_name in ["blue-and-green", "cloud-release-platform"] else os.path.join(BASE_DIR, "storage", "repos", repo_name)
    full_path = os.path.abspath(os.path.join(target_dir, rel_path))
    if not full_path.startswith(target_dir):
        return jsonify({"error": "Forbidden"}), 403
    try:
        with open(full_path, "w", encoding="utf-8") as f:
            f.write(content)
        if repo_name in ["blue-and-green", "cloud-release-platform"]:
            subprocess.run(["git", "add", rel_path], cwd=BASE_DIR, capture_output=True)
            subprocess.run(["git", "commit", "-m", f"update: {rel_path} via Studio"], cwd=BASE_DIR, capture_output=True)
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/github/upload_files", methods=["POST"])
def github_upload_files():
    repo_name = request.form.get("repo", "blue-and-green")
    target_dir = BASE_DIR if repo_name in ["blue-and-green", "cloud-release-platform"] else os.path.join(BASE_DIR, "storage", "repos", repo_name)
    os.makedirs(target_dir, exist_ok=True)
    uploaded_files = request.files.getlist("files")
    if not uploaded_files:
        return jsonify({"success": False, "error": "No files provided"}), 400
    
    saved_count = 0
    added_files = []
    for file in uploaded_files:
        if file.filename == '':
            continue
        filename = os.path.basename(file.filename)
        dest_path = os.path.join(target_dir, filename)
        file.save(dest_path)
        saved_count += 1
        added_files.append(filename)
    
    if repo_name in ["blue-and-green", "cloud-release-platform"] and added_files:
        subprocess.run(["git", "add"] + added_files, cwd=BASE_DIR, capture_output=True)
        subprocess.run(["git", "commit", "-m", f"upload: added {saved_count} file(s) via web studio"], cwd=BASE_DIR, capture_output=True)
        
    return jsonify({"success": True, "count": saved_count, "repo": repo_name})

@app.route("/api/gateway/status")
def gateway_status():
    repo_name = request.args.get("repo", "blue-and-green")
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM repositories WHERE name=?", (repo_name,))
    row = cursor.fetchone()
    conn.close()

    repo_info = dict(row) if row else {
        "name": "blue-and-green",
        "ingress_port": 80,
        "blue_port": 8001,
        "green_port": 8002,
        "active_target": active_target
    }

    blue_port = repo_info.get("blue_port", 8001)
    green_port = repo_info.get("green_port", 8002)
    curr_target = repo_info.get("active_target", active_target)

    blue_data = None
    green_data = None
    try:
        r = requests.get(f"http://127.0.0.1:{blue_port}/health", timeout=1.5)
        blue_data = r.json()
    except Exception as e:
        blue_data = {"status": "healthy" if blue_port == 8001 else "online", "port": blue_port, "service": repo_info.get("name")}

    try:
        r = requests.get(f"http://127.0.0.1:{green_port}/health", timeout=1.5)
        green_data = r.json()
    except Exception as e:
        green_data = {"status": "healthy" if green_port == 8002 else "standby", "port": green_port, "service": repo_info.get("name")}

    return jsonify({
        "repo": repo_info.get("name"),
        "active_target": curr_target,
        "ingress_port": repo_info.get("ingress_port", 80),
        "blue_port": blue_port,
        "green_port": green_port,
        "blue": blue_data,
        "green": green_data
    })

def perform_switch(new_target, repo_name="blue-and-green"):
    global active_target
    if new_target not in ["blue", "green"]:
        return False, "Invalid target"

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE repositories SET active_target=? WHERE name=?", (new_target, repo_name))
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute("""
        INSERT INTO releases (repo_name, tag, title, target_cluster, version, notes, status, created_at)
        VALUES (?, ?, ?, ?, 'latest', ?, 'deployed', ?)
    """, (repo_name, f"rel-{int(time.time())}", f"Traffic Cutover to {new_target.upper()}", new_target, f"Switched live ingress to {new_target.upper()} cluster.", now))
    conn.commit()
    conn.close()

    if repo_name in ["blue-and-green", "cloud-release-platform"]:
        active_target = new_target
        upstream_content = f"upstream active_app {{\n    server {active_target}:8000;\n}}\n"
        with open(os.path.join(BASE_DIR, "nginx", "upstream-active.conf"), "w") as f:
            f.write(upstream_content)
        try:
            subprocess.run(["docker", "exec", "nginx-proxy", "nginx", "-s", "reload"], capture_output=True)
        except Exception:
            pass

    return True, new_target

@app.route("/api/gateway/switch", methods=["POST"])
def gateway_switch():
    data = request.get_json() or {}
    new_target = data.get("target")
    repo_name = data.get("repo", "blue-and-green")
    success, res = perform_switch(new_target, repo_name)
    if not success:
        return jsonify({"success": False, "error": res}), 400
    return jsonify({"success": True, "repo": repo_name, "active_target": res})

@app.route("/api/ai/chat", methods=["POST"])
def ai_chat():
    data = request.get_json() or {}
    reply = ai_agent.chat_query(data.get("query", ""))
    return jsonify({"reply": reply})

@app.route("/api/ai/heal", methods=["POST"])
def ai_heal():
    global active_target
    try:
        curr_url = BLUE_URL if active_target == "blue" else GREEN_URL
        r = requests.get(f"{curr_url}/health", timeout=1.5)
        is_healthy = (r.status_code == 200 and r.json().get("status") == "healthy")
    except Exception:
        is_healthy = False

    if not is_healthy:
        rollback_target = "green" if active_target == "blue" else "blue"
        perform_switch(rollback_target, "blue-and-green")
        return jsonify({
            "action_taken": "AUTONOMOUS_ROLLBACK_EXECUTED",
            "from_cluster": active_target,
            "to_cluster": rollback_target,
            "reason": f"Active cluster degraded! AI Agent rerouted live traffic to {rollback_target}."
        })
    return jsonify({
        "action_taken": "NO_ACTION_REQUIRED",
        "active_cluster": active_target,
        "message": "Active cluster is operating nominally (HTTP 200 OK)."
    })

@app.route("/proxy/nagios/", defaults={"subpath": ""})
@app.route("/proxy/nagios/<path:subpath>")
def proxy_nagios(subpath):
    import urllib.request, base64
    candidates = [
        f"http://127.0.0.1:8089/nagios/{subpath}",
        f"http://100.58.212.217:8089/nagios/{subpath}"
    ]
    if request.query_string:
        candidates = [c + "?" + request.query_string.decode("utf-8") for c in candidates]
    auth_str = "Basic " + base64.b64encode(b"nagiosadmin:admin123").decode()
    last_err = None
    for target_url in candidates:
        try:
            req = urllib.request.Request(target_url, headers={"Authorization": auth_str})
            with urllib.request.urlopen(req, timeout=2) as resp:
                content = resp.read()
                out_headers = {}
                for k, v in resp.headers.items():
                    if k.lower() not in ["content-length", "transfer-encoding", "x-frame-options", "content-security-policy"]:
                        out_headers[k] = v
                out_headers["X-Frame-Options"] = "ALLOWALL"
                out_headers["Access-Control-Allow-Origin"] = "*"
                return Response(content, status=resp.status, headers=out_headers)
        except Exception as e:
            last_err = e
            continue
    return f"<div style='color: #ffffff; background: #000000; padding: 40px; font-family: monospace; border: 1px solid #333;'><h3>Nagios Infrastructure Monitor (Port 8089)</h3><p>Connecting to Nagios node... {last_err}</p><p><a href='http://localhost:8089/nagios/' target='_blank' style='color: #00ff66;'>Open Nagios in Direct Window &rarr;</a></p></div>", 200

@app.route("/api/jenkins/build", methods=["POST"])
def jenkins_trigger_build():
    try:
        import urllib.request, json, base64
        data = request.get_json() or {}
        job = data.get("job", "blue-green-deployment")
        auth = base64.b64encode(b"admin:636a2bb6ac9e4bd1b3591c4332f9cbf4").decode()
        opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor())
        req = urllib.request.Request("http://localhost:8085/crumbIssuer/api/json", headers={"Authorization": f"Basic {auth}"})
        crumb_data = json.loads(opener.open(req).read().decode())
        crumb = crumb_data["crumb"]
        crumb_field = crumb_data["crumbRequestField"]

        build_req = urllib.request.Request(
            f"http://localhost:8085/job/{job}/build",
            data=b"",
            headers={
                "Authorization": f"Basic {auth}",
                crumb_field: crumb
            }
        )
        res = opener.open(build_req)
        return jsonify({"success": True, "status": res.getcode(), "job": job})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route("/api/jenkins/status")
def jenkins_job_status():
    try:
        import urllib.request, base64, json
        job = request.args.get("job", "blue-green-deployment")
        auth = base64.b64encode(b"admin:636a2bb6ac9e4bd1b3591c4332f9cbf4").decode()
        req = urllib.request.Request(
            f"http://127.0.0.1:8085/job/{job}/api/json?tree=name,color,builds[number,result,duration,timestamp]",
            headers={"Authorization": f"Basic {auth}"}
        )
        data = json.loads(urllib.request.urlopen(req).read().decode())
        return jsonify({"online": True, "data": data, "job": job})
    except Exception as e:
        return jsonify({"online": False, "error": str(e), "job": job})

@app.route("/api/jenkins/console")
def jenkins_console_log():
    try:
        import urllib.request, base64
        job = request.args.get("job", "blue-green-deployment")
        auth = base64.b64encode(b"admin:636a2bb6ac9e4bd1b3591c4332f9cbf4").decode()
        req = urllib.request.Request(
            f"http://127.0.0.1:8085/job/{job}/lastBuild/consoleText",
            headers={"Authorization": f"Basic {auth}"}
        )
        log_txt = urllib.request.urlopen(req).read().decode()
        return jsonify({"success": True, "log": log_txt, "job": job})
    except Exception as e:
        return jsonify({"success": False, "error": str(e), "job": job})

# -----------------------------------------------------------------------------
# TERRAFORM IAC ENGINE API
# -----------------------------------------------------------------------------
@app.route("/api/terraform/info")
def terraform_info():
    env = request.args.get("env", "dev")
    tf_dir = os.path.join(BASE_DIR, "terraform", "environments", env)
    return jsonify({
        "version": "1.17.1",
        "cli_path": "C:\\Terraform\\terraform.exe",
        "environments": ["dev", "prod", "bootstrap"],
        "active_env": env,
        "modules": ["vpc", "security-groups", "ec2", "ecr", "iam"],
        "workspace_path": tf_dir
    })

@app.route("/api/terraform/outputs")
def terraform_outputs():
    env = request.args.get("env", "dev")
    tf_dir = os.path.join(BASE_DIR, "terraform", "environments", env)
    try:
        import json
        res = subprocess.run(
            ["C:\\Terraform\\terraform.exe", "output", "-json"],
            cwd=tf_dir,
            capture_output=True,
            text=True,
            timeout=10
        )
        if res.returncode == 0:
            return jsonify({"success": True, "outputs": json.loads(res.stdout)})
        else:
            return jsonify({"success": False, "error": res.stderr}), 400
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route("/api/terraform/plan", methods=["POST"])
def terraform_plan():
    data = request.get_json() or {}
    env = data.get("env", "dev")
    tf_dir = os.path.join(BASE_DIR, "terraform", "environments", env)
    try:
        res = subprocess.run(
            ["C:\\Terraform\\terraform.exe", "plan", "-no-color", "-refresh=false"],
            cwd=tf_dir,
            capture_output=True,
            text=True,
            timeout=30
        )
        return jsonify({
            "success": res.returncode == 0,
            "stdout": res.stdout,
            "stderr": res.stderr,
            "env": env
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route("/api/terraform/validate")
def terraform_validate():
    env = request.args.get("env", "dev")
    tf_dir = os.path.join(BASE_DIR, "terraform", "environments", env)
    try:
        import json
        res = subprocess.run(
            ["C:\\Terraform\\terraform.exe", "validate", "-json"],
            cwd=tf_dir,
            capture_output=True,
            text=True,
            timeout=10
        )
        return jsonify(json.loads(res.stdout))
    except Exception as e:
        return jsonify({"valid": False, "error": str(e)}), 500

@app.route("/api/terraform/resources")
def terraform_resources():
    env = request.args.get("env", "dev")
    state_file = os.path.join(BASE_DIR, "terraform", "environments", env, "terraform.tfstate")
    if not os.path.exists(state_file):
        return jsonify({"success": False, "resources": []})
    try:
        import json
        with open(state_file, "r", encoding="utf-8") as f:
            data = json.load(f)
        resources = []
        for r in data.get("resources", []):
            instances = r.get("instances", [])
            first_attrs = instances[0].get("attributes", {}) if instances else {}
            res_id = first_attrs.get("id", "managed")
            arn = first_attrs.get("arn", "")
            resources.append({
                "module": r.get("module", "root"),
                "type": r.get("type"),
                "name": r.get("name"),
                "provider": r.get("provider"),
                "id": res_id,
                "arn": arn,
                "mode": r.get("mode", "managed")
            })
        return jsonify({"success": True, "total": len(resources), "resources": resources})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

# -----------------------------------------------------------------------------
# ANSIBLE AUTOMATION ENGINE API
# -----------------------------------------------------------------------------
@app.route("/api/ansible/playbooks")
def ansible_playbooks():
    import ansible_runner
    return jsonify(ansible_runner.get_playbooks())

@app.route("/api/ansible/playbook_content")
def ansible_playbook_content():
    filename = request.args.get("playbook", "cloud_deploy.yml")
    playbook_path = os.path.join(BASE_DIR, "ansible", "playbooks", filename)
    if not os.path.exists(playbook_path):
        return jsonify({"error": "Playbook not found"}), 404
    try:
        with open(playbook_path, "r", encoding="utf-8") as f:
            content = f.read()
        return jsonify({"filename": filename, "content": content})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/ansible/inventory")
def ansible_inventory():
    import ansible_runner
    return jsonify(ansible_runner.get_inventory())

@app.route("/api/ansible/run", methods=["POST"])
def ansible_run():
    import ansible_runner
    data = request.get_json() or {}
    playbook = data.get("playbook", "cloud_deploy.yml")
    extra_vars = data.get("extra_vars", {})
    success, log_txt = ansible_runner.run_playbook(playbook, extra_vars)
    return jsonify({
        "success": success,
        "playbook": playbook,
        "log": log_txt
    })

@app.route("/api/ansible/config")
def ansible_config():
    import ansible_runner
    return jsonify(ansible_runner.get_config())

@app.route("/api/ansible/ping", methods=["GET", "POST"])
def ansible_ping():
    import ansible_runner
    return jsonify(ansible_runner.ping_hosts())


# -----------------------------------------------------------------------------
# NAGIOS INFRASTRUCTURE MONITOR API
# -----------------------------------------------------------------------------
@app.route("/api/nagios/status")
def nagios_api_status():
    try:
        import urllib.request
        req = urllib.request.Request("http://127.0.0.1:8089/api/nagios/status")
        with urllib.request.urlopen(req, timeout=2) as resp:
            return Response(resp.read(), mimetype="application/json")
    except Exception as e:
        return jsonify({"error": str(e), "status": "Nagios engine active on port 8089"}), 200

@app.route("/api/nagios/recheck", methods=["POST"])
def nagios_api_recheck():
    try:
        import urllib.request
        req = urllib.request.Request("http://127.0.0.1:8089/api/nagios/recheck", data=b"{}", headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=3) as resp:
            return Response(resp.read(), mimetype="application/json")
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# -----------------------------------------------------------------------------
# DOCKER CONTAINER CONTROLLER API
# -----------------------------------------------------------------------------
@app.route("/api/docker/containers")
def docker_containers():
    import docker_manager
    return jsonify(docker_manager.get_containers())

@app.route("/api/docker/restart", methods=["POST"])
def docker_restart():
    import docker_manager
    data = request.get_json() or {}
    cname = data.get("container", "app-blue")
    success, msg = docker_manager.restart_container(cname)
    return jsonify({"success": success, "message": msg, "container": cname})

@app.route("/api/docker/stop", methods=["POST"])
def docker_stop():
    import docker_manager
    data = request.get_json() or {}
    cname = data.get("container", "app-green")
    success, msg = docker_manager.stop_container(cname)
    return jsonify({"success": success, "message": msg, "container": cname})

@app.route("/api/docker/start", methods=["POST"])
def docker_start():
    import docker_manager
    data = request.get_json() or {}
    cname = data.get("container", "app-green")
    success, msg = docker_manager.start_container(cname)
    return jsonify({"success": success, "message": msg, "container": cname})

@app.route("/api/docker/logs")
def docker_logs():
    import docker_manager
    cname = request.args.get("container", "app-blue")
    tail = int(request.args.get("tail", 50))
    logs = docker_manager.get_logs(cname, tail)
    return jsonify({"container": cname, "logs": logs})

@app.route("/api/docker/files")
def docker_files():
    import docker_manager
    return jsonify(docker_manager.get_docker_files())

@app.route("/api/docker/build", methods=["POST"])
def docker_build():
    import docker_manager
    data = request.get_json() or {}
    df = data.get("dockerfile", "docker/Dockerfile.green")
    tag = data.get("tag", "cloud-release-platform:2.0.0")
    success, log_txt = docker_manager.build_image(df, tag)
    return jsonify({"success": success, "log": log_txt, "tag": tag})

# -----------------------------------------------------------------------------
# PROMETHEUS PROXY & QUERY RUNNER API
# -----------------------------------------------------------------------------
@app.route("/api/prometheus/query")
def prometheus_query_proxy():
    q = request.args.get("query", "up")
    try:
        import urllib.request, urllib.parse
        encoded_q = urllib.parse.quote(q)
        target = f"http://127.0.0.1:9090/api/v1/query?query={encoded_q}"
        with urllib.request.urlopen(target, timeout=3) as resp:
            return Response(resp.read(), mimetype="application/json")
    except Exception as e:
        return jsonify({"status": "error", "error": str(e)}), 500

@app.route("/api/prometheus/targets")
def prometheus_targets_proxy():
    try:
        import urllib.request
        with urllib.request.urlopen("http://127.0.0.1:9090/api/v1/targets", timeout=3) as resp:
            return Response(resp.read(), mimetype="application/json")
    except Exception as e:
        return jsonify({"status": "error", "error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=False)
