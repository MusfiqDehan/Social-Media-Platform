from django.conf import settings
from django.contrib.contenttypes.fields import GenericForeignKey, GenericRelation
from django.contrib.contenttypes.models import ContentType
from django.db import models

from common.mixins import BaseModel


class Like(BaseModel):
    """
    Generic like — works for Post, Comment, and Reply via ContentType.
    """

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="likes",
    )
    content_type = models.ForeignKey(ContentType, on_delete=models.CASCADE)
    object_id = models.UUIDField()
    content_object = GenericForeignKey("content_type", "object_id")

    class Meta:
        db_table = "likes"
        constraints = [
            models.UniqueConstraint(
                fields=["user", "content_type", "object_id"],
                name="unique_like_per_user_per_object",
            )
        ]
        ordering = ["-created_at"]

    def __str__(self):
        return f"Like by {self.user_id} on {self.content_type} {self.object_id}"


class Comment(BaseModel):
    """Top-level comment on a Post."""

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="comments",
    )
    post = models.ForeignKey(
        "posts.Post",
        on_delete=models.CASCADE,
        related_name="comments",
    )
    content = models.TextField()
    likes = GenericRelation(Like)

    class Meta:
        db_table = "comments"
        ordering = ["created_at"]

    def __str__(self):
        return f"Comment by {self.author_id} on post {self.post_id}"


class Reply(BaseModel):
    """Reply to a Comment."""

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="replies",
    )
    comment = models.ForeignKey(
        Comment,
        on_delete=models.CASCADE,
        related_name="replies",
    )
    content = models.TextField()
    likes = GenericRelation(Like)

    class Meta:
        db_table = "replies"
        ordering = ["created_at"]

    def __str__(self):
        return f"Reply by {self.author_id} on comment {self.comment_id}"
