#!/usr/bin/env bash
# =============================================================================
# Linux / macOS / WSL One-Command Self-Contained Deployment Runner
# =============================================================================
set -e

echo "========================================================================"
echo " Starting Cloud Release Platform (Zero-Dependency Engine)"
echo "========================================================================"

python3 -m pip install -r app/requirements.txt
python3 server.py
