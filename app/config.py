"""
Configuration module for the Cloud Release Platform.
Reads settings from environment variables with sensible defaults.
"""

import os
from datetime import datetime, timezone


class AppConfig:
    """Application configuration loaded from environment variables."""

    # Application identity
    APP_VERSION: str = os.environ.get("APP_VERSION", "1.0.0")
    APP_ENV: str = os.environ.get("APP_ENV", "blue").lower()
    GIT_COMMIT: str = os.environ.get("GIT_COMMIT", "unknown")

    # Server settings
    PORT: int = int(os.environ.get("PORT", "8000"))
    DEBUG: bool = os.environ.get("DEBUG", "false").lower() in ("true", "1", "yes")
    LOG_LEVEL: str = os.environ.get("LOG_LEVEL", "INFO").upper()

    # Deployment metadata
    DEPLOYMENT_TIMESTAMP: str = os.environ.get(
        "DEPLOYMENT_TIMESTAMP",
        datetime.now(timezone.utc).isoformat(),
    )

    @classmethod
    def as_dict(cls) -> dict:
        """Return all configuration values as a dictionary."""
        return {
            "app_version": cls.APP_VERSION,
            "app_env": cls.APP_ENV,
            "git_commit": cls.GIT_COMMIT,
            "port": cls.PORT,
            "debug": cls.DEBUG,
            "log_level": cls.LOG_LEVEL,
            "deployment_timestamp": cls.DEPLOYMENT_TIMESTAMP,
        }
