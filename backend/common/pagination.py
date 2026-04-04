from rest_framework.pagination import CursorPagination as BaseCursorPagination


class CursorPagination(BaseCursorPagination):
    """Default cursor-based pagination for scalable feeds."""

    page_size = 20
    ordering = "-created_at"
    cursor_query_param = "cursor"
