"""
VPS production settings — no AWS required, Django serves local static/media files.
"""
from .base import *  # noqa: F401,F403
from decouple import config, Csv

DEBUG = False

# ---------------------------------------------------------------------------
# Security
# ---------------------------------------------------------------------------
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
# Nginx handles SSL termination, so we must NOT redirect internally
SECURE_SSL_REDIRECT = False
# Trust the X-Forwarded-Proto header set by nginx
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True

# ---------------------------------------------------------------------------
# Hosts & CORS
# ---------------------------------------------------------------------------
ALLOWED_HOSTS = config(
    "ALLOWED_HOSTS",
    default="socialmedia-api.musfiqdehan.com,socialmedia.musfiqdehan.com",
    cast=Csv(),
)

CORS_ALLOWED_ORIGINS = config(
    "CORS_ALLOWED_ORIGINS",
    default="https://socialmedia.musfiqdehan.com",
    cast=Csv(),
)
CORS_ALLOW_CREDENTIALS = True

CSRF_TRUSTED_ORIGINS = config(
    "CSRF_TRUSTED_ORIGINS",
    default="https://socialmedia-api.musfiqdehan.com,https://socialmedia.musfiqdehan.com",
    cast=Csv(),
)

# ---------------------------------------------------------------------------
# Database — PostgreSQL (Docker service)
# ---------------------------------------------------------------------------
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": config("DB_NAME"),
        "USER": config("DB_USER"),
        "PASSWORD": config("DB_PASSWORD"),
        "HOST": config("DB_HOST", default="db"),
        "PORT": config("DB_PORT", default="5432"),
        "OPTIONS": {
            "connect_timeout": 5,
        },
    }
}

# ---------------------------------------------------------------------------
# Static & Media — served locally from Docker volumes via Django
# ---------------------------------------------------------------------------
STATIC_URL = "https://socialmedia-api.musfiqdehan.com/static/"
MEDIA_URL = "https://socialmedia-api.musfiqdehan.com/media/"
SERVE_STATIC_LOCALLY = True
SERVE_MEDIA_LOCALLY = True
