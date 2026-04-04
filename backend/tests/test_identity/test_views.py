import pytest
from django.urls import reverse


@pytest.mark.django_db
class TestRegister:
    url = "/api/v1/identity/register/"

    def test_register_success(self, api_client):
        data = {
            "email": "new@example.com",
            "first_name": "Jane",
            "last_name": "Doe",
            "password": "StrongPass123!",
            "password_confirm": "StrongPass123!",
        }
        resp = api_client.post(self.url, data)
        assert resp.status_code == 201
        assert "tokens" in resp.data
        assert resp.data["user"]["email"] == "new@example.com"

    def test_register_duplicate_email(self, api_client, create_user):
        create_user(email="dup@example.com")
        data = {
            "email": "dup@example.com",
            "first_name": "Jane",
            "last_name": "Doe",
            "password": "StrongPass123!",
            "password_confirm": "StrongPass123!",
        }
        resp = api_client.post(self.url, data)
        assert resp.status_code == 400

    def test_register_password_mismatch(self, api_client):
        data = {
            "email": "new@example.com",
            "first_name": "Jane",
            "last_name": "Doe",
            "password": "StrongPass123!",
            "password_confirm": "WrongPass456!",
        }
        resp = api_client.post(self.url, data)
        assert resp.status_code == 400


@pytest.mark.django_db
class TestLogin:
    url = "/api/v1/identity/login/"

    def test_login_success(self, api_client, create_user):
        create_user(email="login@example.com", password="TestPass123!")
        resp = api_client.post(self.url, {"email": "login@example.com", "password": "TestPass123!"})
        assert resp.status_code == 200
        assert "tokens" in resp.data

    def test_login_invalid_password(self, api_client, create_user):
        create_user(email="login@example.com", password="TestPass123!")
        resp = api_client.post(self.url, {"email": "login@example.com", "password": "wrong"})
        assert resp.status_code == 401


@pytest.mark.django_db
class TestMe:
    url = "/api/v1/identity/me/"

    def test_me_authenticated(self, auth_client):
        client, user = auth_client
        resp = client.get(self.url)
        assert resp.status_code == 200
        assert resp.data["email"] == user.email

    def test_me_unauthenticated(self, api_client):
        resp = api_client.get(self.url)
        assert resp.status_code == 401
