"""
Root URL configuration.
"""
import re
from urllib.parse import urlsplit

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve
from django.urls import re_path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)


def _local_file_pattern(prefix: str, document_root):
    url_path = urlsplit(prefix).path or prefix
    normalized = url_path.strip("/")

    if not normalized:
        return None

    return re_path(
        rf"^{re.escape(normalized)}/(?P<path>.*)$",
        serve,
        {"document_root": document_root},
    )

urlpatterns = [
    # Admin site
    path("admin/", admin.site.urls),
    # API endpoints
    path("api/v1/identity/", include("apps.identity.urls")),
    path("api/v1/posts/", include("apps.posts.urls")),
    path("api/v1/interactions/", include("apps.interactions.urls")),
    # OpenAPI schema & docs
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
else:
    if getattr(settings, "SERVE_STATIC_LOCALLY", False):
        static_pattern = _local_file_pattern(settings.STATIC_URL, settings.STATIC_ROOT)
        if static_pattern is not None:
            urlpatterns.append(static_pattern)

    if getattr(settings, "SERVE_MEDIA_LOCALLY", False):
        media_pattern = _local_file_pattern(settings.MEDIA_URL, settings.MEDIA_ROOT)
        if media_pattern is not None:
            urlpatterns.append(media_pattern)
