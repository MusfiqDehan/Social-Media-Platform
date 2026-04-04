import pytest

from apps.posts.models import Post


@pytest.fixture
def create_post(db, create_user):
    def _create(author=None, **kwargs):
        if author is None:
            author = create_user()
        kwargs.setdefault("content", "Hello world")
        kwargs.setdefault("visibility", "public")
        return Post.objects.create(author=author, **kwargs)
    return _create


@pytest.mark.django_db
class TestPostListCreate:
    url = "/api/v1/posts/"

    def test_create_post(self, auth_client):
        client, user = auth_client
        resp = client.post(self.url, {"content": "My first post", "visibility": "public"})
        assert resp.status_code == 201
        assert resp.data["content"] == "My first post"
        assert str(resp.data["author"]) == str(user.id)

    def test_feed_returns_public_posts(self, auth_client, create_post, create_user):
        client, user = auth_client
        other = create_user(email="other@example.com")
        create_post(author=other, content="Public post", visibility="public")
        create_post(author=other, content="Private post", visibility="private")
        resp = client.get(self.url)
        assert resp.status_code == 200
        contents = [p["content"] for p in resp.data["results"]]
        assert "Public post" in contents
        assert "Private post" not in contents

    def test_feed_shows_own_private(self, auth_client):
        client, user = auth_client
        Post.objects.create(author=user, content="My private", visibility="private")
        resp = client.get(self.url)
        contents = [p["content"] for p in resp.data["results"]]
        assert "My private" in contents

    def test_empty_post_rejected(self, auth_client):
        client, _ = auth_client
        resp = client.post(self.url, {"content": "", "visibility": "public"})
        assert resp.status_code == 400


@pytest.mark.django_db
class TestPostDetail:

    def test_get_post(self, auth_client, create_post):
        client, user = auth_client
        post = create_post(author=user)
        resp = client.get(f"/api/v1/posts/{post.id}/")
        assert resp.status_code == 200

    def test_delete_own_post(self, auth_client, create_post):
        client, user = auth_client
        post = create_post(author=user)
        resp = client.delete(f"/api/v1/posts/{post.id}/")
        assert resp.status_code == 204

    def test_cannot_delete_other_post(self, auth_client, create_post, create_user):
        client, _ = auth_client
        other = create_user(email="other2@example.com")
        post = create_post(author=other)
        resp = client.delete(f"/api/v1/posts/{post.id}/")
        assert resp.status_code == 403
