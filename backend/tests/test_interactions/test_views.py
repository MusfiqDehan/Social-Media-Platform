import pytest

from apps.posts.models import Post
from apps.interactions.models import Comment, Reply


@pytest.fixture
def post(db, create_user):
    user = create_user(email="author@example.com")
    return Post.objects.create(author=user, content="Test post", visibility="public")


@pytest.fixture
def comment(db, post, create_user):
    user = create_user(email="commenter@example.com")
    return Comment.objects.create(author=user, post=post, content="Nice post!")


@pytest.mark.django_db
class TestLikeToggle:
    url = "/api/v1/interactions/likes/"

    def test_like_post(self, auth_client, post):
        client, _ = auth_client
        resp = client.post(self.url, {"content_type": "posts.post", "object_id": str(post.id)})
        assert resp.status_code == 201
        assert resp.data["liked"] is True

    def test_unlike_post(self, auth_client, post):
        client, _ = auth_client
        client.post(self.url, {"content_type": "posts.post", "object_id": str(post.id)})
        resp = client.post(self.url, {"content_type": "posts.post", "object_id": str(post.id)})
        assert resp.status_code == 200
        assert resp.data["liked"] is False

    def test_like_comment(self, auth_client, comment):
        client, _ = auth_client
        resp = client.post(self.url, {"content_type": "interactions.comment", "object_id": str(comment.id)})
        assert resp.status_code == 201


@pytest.mark.django_db
class TestLikeList:
    url = "/api/v1/interactions/likes/list/"

    def test_list_likers(self, auth_client, post):
        client, user = auth_client
        client.post("/api/v1/interactions/likes/", {"content_type": "posts.post", "object_id": str(post.id)})
        resp = client.get(self.url, {"content_type": "posts.post", "object_id": str(post.id)})
        assert resp.status_code == 200
        assert len(resp.data) == 1
        assert resp.data[0]["id"] == str(user.id)


@pytest.mark.django_db
class TestComments:
    url = "/api/v1/interactions/comments/"

    def test_create_comment(self, auth_client, post):
        client, _ = auth_client
        resp = client.post(self.url, {"post": str(post.id), "content": "Great post!"})
        assert resp.status_code == 201

    def test_list_comments(self, auth_client, post, comment):
        client, _ = auth_client
        resp = client.get(self.url, {"post_id": str(post.id)})
        assert resp.status_code == 200
        assert len(resp.data["results"]) >= 1

    def test_delete_own_comment(self, auth_client, post):
        client, user = auth_client
        c = Comment.objects.create(author=user, post=post, content="My comment")
        resp = client.delete(f"{self.url}{c.id}/")
        assert resp.status_code == 204


@pytest.mark.django_db
class TestReplies:
    url = "/api/v1/interactions/replies/"

    def test_create_reply(self, auth_client, comment):
        client, _ = auth_client
        resp = client.post(self.url, {"comment": str(comment.id), "content": "I agree!"})
        assert resp.status_code == 201

    def test_list_replies(self, auth_client, comment):
        client, user = auth_client
        Reply.objects.create(author=user, comment=comment, content="Reply text")
        resp = client.get(self.url, {"comment_id": str(comment.id)})
        assert resp.status_code == 200
        assert len(resp.data["results"]) == 1
