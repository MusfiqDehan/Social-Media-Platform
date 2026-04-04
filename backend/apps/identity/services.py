from django.contrib.auth import get_user_model, authenticate
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


def create_user(validated_data):
    """Create a new user from validated registration data."""
    return User.objects.create_user(
        email=validated_data["email"],
        first_name=validated_data["first_name"],
        last_name=validated_data["last_name"],
        password=validated_data["password"],
    )


def authenticate_user(email, password):
    """Authenticate and return the user or None."""
    return authenticate(email=email, password=password)


def get_tokens_for_user(user):
    """Generate JWT access + refresh token pair."""
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }


def blacklist_refresh_token(refresh_token_str):
    """Blacklist a refresh token so it can't be reused."""
    token = RefreshToken(refresh_token_str)
    token.blacklist()
