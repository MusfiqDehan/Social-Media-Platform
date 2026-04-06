import pytest
import uuid

from apps.posts.models import Post
from apps.interactions.models import Comment, Reply
from apps.interactions.services import toggle_like
from django.contrib.contenttypes.models import ContentType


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

    def test_like_reply(self, auth_client, comment, create_user):
        client, _ = auth_client
        reply_author = create_user(email="reply-author@example.com")
        reply = Reply.objects.create(author=reply_author, comment=comment, content="Reply here")
        resp = client.post(self.url, {"content_type": "interactions.reply", "object_id": str(reply.id)})
        assert resp.status_code == 201
        assert resp.data["liked"] is True

    def test_like_nonexistent_target_returns_400(self, auth_client):
        client, _ = auth_client
        resp = client.post(self.url, {"content_type": "interactions.comment", "object_id": str(uuid.uuid4())})
        assert resp.status_code == 400
        assert "object_id" in resp.data["error"]["details"]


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

    def test_list_comments_contains_nested_reply_like_annotations(self, auth_client, post, create_user):
        client, user = auth_client
        comment_author = create_user(email="comment-author@example.com")
        reply_author = create_user(email="nested-reply-author@example.com")

        c = Comment.objects.create(author=comment_author, post=post, content="comment")
        r = Reply.objects.create(author=reply_author, comment=c, content="reply")

        reply_ct = ContentType.objects.get_for_model(Reply)
        toggle_like(user, reply_ct, r.id)

        resp = client.get(self.url, {"post_id": str(post.id)})
        assert resp.status_code == 200

        target_comment = next(item for item in resp.data["results"] if item["id"] == str(c.id))
        target_reply = next(item for item in target_comment["replies"] if item["id"] == str(r.id))
        assert target_reply["like_count"] == 1
        assert target_reply["is_liked"] is True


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
