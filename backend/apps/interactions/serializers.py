from django.contrib.auth import get_user_model
from django.contrib.contenttypes.models import ContentType
from django.db.models import Count, Exists, OuterRef
from rest_framework import serializers

from .models import Like, Comment, Reply

User = get_user_model()


class LikeUserSerializer(serializers.Serializer):
    """Lightweight user representation for 'who liked' lists."""

    id = serializers.UUIDField()
    full_name = serializers.CharField()
    avatar = serializers.ImageField()


class LikeToggleSerializer(serializers.Serializer):
    content_type = serializers.CharField(help_text="app_label.model, e.g. posts.post")
    object_id = serializers.UUIDField()

    def validate_content_type(self, value):
        try:
            app_label, model = value.lower().split(".")
            ct = ContentType.objects.get(app_label=app_label, model=model)
        except (ValueError, ContentType.DoesNotExist):
            raise serializers.ValidationError("Invalid content_type. Use format: app_label.model")
        return ct

    def validate(self, attrs):
        content_type = attrs["content_type"]
        object_id = attrs["object_id"]

        model_class = content_type.model_class()
        if model_class is None:
            raise serializers.ValidationError({"content_type": "Invalid content_type model."})

        if not model_class.objects.filter(pk=object_id).exists():
            raise serializers.ValidationError({"object_id": "Target object does not exist."})

        return attrs


class ReplySerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.full_name", read_only=True)
    author_avatar = serializers.ImageField(source="author.avatar", read_only=True)
    like_count = serializers.IntegerField(read_only=True, default=0)
    is_liked = serializers.BooleanField(read_only=True, default=False)

    class Meta:
        model = Reply
        fields = [
            "id",
            "author",
            "author_name",
            "author_avatar",
            "comment",
            "content",
            "like_count",
            "is_liked",
            "created_at",
        ]
        read_only_fields = ["id", "author", "created_at"]


class ReplyCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reply
        fields = ["comment", "content"]


class CommentSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.full_name", read_only=True)
    author_avatar = serializers.ImageField(source="author.avatar", read_only=True)
    like_count = serializers.IntegerField(read_only=True, default=0)
    is_liked = serializers.BooleanField(read_only=True, default=False)
    reply_count = serializers.IntegerField(read_only=True, default=0)
    replies = ReplySerializer(many=True, read_only=True)

    class Meta:
        model = Comment
        fields = [
            "id",
            "author",
            "author_name",
            "author_avatar",
            "post",
            "content",
            "like_count",
            "is_liked",
            "reply_count",
            "replies",
            "created_at",
        ]
        read_only_fields = ["id", "author", "created_at"]


class CommentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = ["post", "content"]
