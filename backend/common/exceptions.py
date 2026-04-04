from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Wrap DRF exceptions into a consistent JSON envelope:
    { "error": { "code": "...", "message": "...", "details": {...} } }
    """
    response = exception_handler(exc, context)

    if response is not None:
        error_payload = {
            "error": {
                "code": _get_error_code(response.status_code),
                "message": _get_error_message(response.data),
                "details": response.data,
            }
        }
        response.data = error_payload

    return response


def _get_error_code(status_code):
    mapping = {
        400: "bad_request",
        401: "unauthorized",
        403: "forbidden",
        404: "not_found",
        405: "method_not_allowed",
        429: "throttled",
    }
    return mapping.get(status_code, "error")


def _get_error_message(data):
    if isinstance(data, dict):
        first_key = next(iter(data), None)
        if first_key:
            value = data[first_key]
            if isinstance(value, list):
                return str(value[0])
            return str(value)
    if isinstance(data, list) and data:
        return str(data[0])
    return "An error occurred."
