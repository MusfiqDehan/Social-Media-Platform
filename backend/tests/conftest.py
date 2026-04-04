import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def create_user(db):
    def _create(email="test@example.com", password="TestPass123!", **kwargs):
        kwargs.setdefault("first_name", "Test")
        kwargs.setdefault("last_name", "User")
        return User.objects.create_user(email=email, password=password, **kwargs)
    return _create


@pytest.fixture
def auth_client(api_client, create_user):
    """Returns an authenticated API client + the user."""
    user = create_user()
    api_client.force_authenticate(user=user)
    return api_client, user
