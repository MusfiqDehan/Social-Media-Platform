"""
Development-specific settings.
"""
from .base import *  # noqa: F401,F403

DEBUG = True

# Use SQLite for quick local dev if Postgres is unavailable
DATABASES = {
    "default": {
        "ENGINE": config("DB_ENGINE", default="django.db.backends.sqlite3"),
        "NAME": config("DB_NAME", default=str(BASE_DIR / "db.sqlite3")),
        "USER": config("DB_USER", default=""),
        "PASSWORD": config("DB_PASSWORD", default=""),
        "HOST": config("DB_HOST", default=""),
        "PORT": config("DB_PORT", default=""),
    }
}

# Allow all origins in dev
CORS_ALLOW_ALL_ORIGINS = True

# Store files locally in dev
DEFAULT_FILE_STORAGE = "django.core.files.storage.FileSystemStorage"
