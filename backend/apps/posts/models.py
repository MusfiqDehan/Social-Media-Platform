from django.conf import settings
from django.contrib.contenttypes.fields import GenericRelation
from django.db import models

from common.mixins import BaseModel


class Visibility(models.TextChoices):
    PUBLIC = "public", "Public"
    PRIVATE = "private", "Private"


class Post(BaseModel):
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="posts",
    )
    content = models.TextField(blank=True, default="")
    image = models.ImageField(upload_to="posts/images/", blank=True, null=True)
    visibility = models.CharField(
        max_length=10,
        choices=Visibility.choices,
        default=Visibility.PUBLIC,
        db_index=True,
    )
    likes = GenericRelation("interactions.Like")

    class Meta:
        db_table = "posts"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Post by {self.author_id} – {self.content[:40]}"
