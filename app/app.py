"""
Cloud Release Platform — Main Flask Application.

Provides health checks, version info, Prometheus metrics,
failure simulation, and a Bootstrap 5 dashboard.
"""

import logging
import sys
import time
from datetime import datetime, timezone

from flask import Flask, jsonify, render_template, request
from prometheus_client import (
    REGISTRY,
    Counter,
    Gauge,
    Histogram,
    generate_latest,
    CONTENT_TYPE_LATEST,
)

try:
    # When running as a package (e.g., via gunicorn app.wsgi:app)
    from app.config import AppConfig
except ImportError:
    # When running standalone (python app.py)
    from config import AppConfig

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=getattr(logging, AppConfig.LOG_LEVEL, logging.INFO),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    stream=sys.stdout,
)
logger = logging.getLogger("cloud-release-platform")

# ---------------------------------------------------------------------------
# Prometheus metrics
# ---------------------------------------------------------------------------
def _get_or_create_metric(collector_cls, name, documentation, *args, **kwargs):
    if name in REGISTRY._names_to_collectors:
        return REGISTRY._names_to_collectors[name]
    return collector_cls(name, documentation, *args, **kwargs)

REQUEST_COUNT = _get_or_create_metric(
    Counter,
    "http_requests_total",
    "Total HTTP requests",
    ["method", "endpoint", "status"],
)
REQUEST_DURATION = _get_or_create_metric(
    Histogram,
    "http_request_duration_seconds",
    "HTTP request duration in seconds",
    ["method", "endpoint"],
)
APP_INFO = _get_or_create_metric(
    Gauge,
    "app_info",
    "Application metadata",
    ["version", "environment"],
)
APP_UP = _get_or_create_metric(
    Gauge,
    "app_up",
    "Whether the application is up (1) or in failure mode (0)",
)

# Set initial metric values
APP_INFO.labels(version=AppConfig.APP_VERSION, environment=AppConfig.APP_ENV).set(1)
APP_UP.set(1)

# ---------------------------------------------------------------------------
# Application state
# ---------------------------------------------------------------------------
_start_time: float = time.time()
_failure_mode: bool = False


def create_app() -> Flask:
    """Application factory."""
    app = Flask(__name__)
    app.config["APP_VERSION"] = AppConfig.APP_VERSION
    app.config["APP_ENV"] = AppConfig.APP_ENV

    # ------------------------------------------------------------------
    # Request / response middleware for metrics
    # ------------------------------------------------------------------
    @app.before_request
    def _start_timer():
        request._start_time = time.time()  # type: ignore[attr-defined]

    @app.after_request
    def _record_metrics(response):
        # Avoid tracking the /metrics endpoint itself to prevent feedback loops
        if request.path == "/metrics":
            return response

        elapsed = time.time() - getattr(request, "_start_time", time.time())
        endpoint = request.path
        REQUEST_COUNT.labels(
            method=request.method,
            endpoint=endpoint,
            status=response.status_code,
        ).inc()
        REQUEST_DURATION.labels(
            method=request.method,
            endpoint=endpoint,
        ).observe(elapsed)

        logger.info(
            "method=%s path=%s status=%s duration=%.4fs",
            request.method,
            request.path,
            response.status_code,
            elapsed,
        )
        return response

    # ------------------------------------------------------------------
    # Routes
    # ------------------------------------------------------------------
    @app.route("/")
    def index():
        """Render the Bootstrap 5 dashboard."""
        return render_template(
            "index.html",
            app_name="Cloud Release Platform",
            version=AppConfig.APP_VERSION,
            environment=AppConfig.APP_ENV,
            deployment_timestamp=AppConfig.DEPLOYMENT_TIMESTAMP,
            failure_mode=_failure_mode,
        )

    @app.route("/health")
    def health():
        """Health-check endpoint. Returns 503 when in failure mode."""
        global _failure_mode
        status = "unhealthy" if _failure_mode else "healthy"
        code = 503 if _failure_mode else 200
        payload = {
            "status": status,
            "environment": AppConfig.APP_ENV,
            "version": AppConfig.APP_VERSION,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "uptime_seconds": round(time.time() - _start_time, 2),
        }
        return jsonify(payload), code

    @app.route("/version")
    def version():
        """Return version metadata."""
        return jsonify(
            {
                "version": AppConfig.APP_VERSION,
                "git_commit": AppConfig.GIT_COMMIT,
                "build_date": AppConfig.DEPLOYMENT_TIMESTAMP,
                "environment": AppConfig.APP_ENV,
            }
        )

    @app.route("/metrics")
    def metrics():
        """Prometheus-compatible metrics endpoint."""
        return generate_latest(), 200, {"Content-Type": CONTENT_TYPE_LATEST}

    @app.route("/simulate-failure", methods=["POST"])
    def simulate_failure():
        """Put the application into failure mode."""
        global _failure_mode
        _failure_mode = True
        APP_UP.set(0)
        logger.warning("Failure mode ACTIVATED")
        return jsonify({"message": "Failure mode activated", "failure_mode": True})

    @app.route("/simulate-recovery", methods=["POST"])
    def simulate_recovery():
        """Recover the application from failure mode."""
        global _failure_mode
        _failure_mode = False
        APP_UP.set(1)
        logger.info("Failure mode DEACTIVATED — recovered")
        return jsonify({"message": "Recovery complete", "failure_mode": False})

    @app.route("/api/status")
    def api_status():
        """Full status JSON combining health, version, and config info."""
        return jsonify(
            {
                "app_name": "Cloud Release Platform",
                "version": AppConfig.APP_VERSION,
                "environment": AppConfig.APP_ENV,
                "git_commit": AppConfig.GIT_COMMIT,
                "deployment_timestamp": AppConfig.DEPLOYMENT_TIMESTAMP,
                "uptime_seconds": round(time.time() - _start_time, 2),
                "failure_mode": _failure_mode,
                "status": "unhealthy" if _failure_mode else "healthy",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
        )

    return app


# ---------------------------------------------------------------------------
# Standalone execution
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    application = create_app()
    application.run(
        host="0.0.0.0",
        port=AppConfig.PORT,
        debug=AppConfig.DEBUG,
    )
