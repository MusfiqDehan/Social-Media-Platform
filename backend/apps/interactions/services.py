from django.contrib.contenttypes.models import ContentType
from django.db.models import Count, Exists, OuterRef, Prefetch, Q

from .models import Like, Comment, Reply


def toggle_like(user, content_type, object_id):
    """
    Toggle a like. Returns (created: bool).
    True if like was created, False if removed.
    """
    like, created = Like.objects.get_or_create(
        user=user,
        content_type=content_type,
        object_id=object_id,
    )
    if not created:
        like.delete()
    return created


def get_likers(content_type, object_id):
    """Return queryset of users who liked the given object."""
    from django.contrib.auth import get_user_model

    User = get_user_model()
    user_ids = Like.objects.filter(
        content_type=content_type,
        object_id=object_id,
    ).values_list("user_id", flat=True)
    return User.objects.filter(id__in=user_ids)


def get_comments_for_post(post_id, user):
    """Return annotated comments for a post, with nested replies."""
    comment_ct = ContentType.objects.get_for_model(Comment)
    reply_ct = ContentType.objects.get_for_model(Reply)

    user_liked_comment = Like.objects.filter(
        content_type=comment_ct,
        object_id=OuterRef("pk"),
        user=user,
    )

    user_liked_reply = Like.objects.filter(
        content_type=reply_ct,
        object_id=OuterRef("pk"),
        user=user,
    )

    annotated_replies = (
        Reply.objects.select_related("author")
        .annotate(
            like_count=Count(
                "likes",
                filter=Q(likes__content_type=reply_ct),
                distinct=True,
            ),
            is_liked=Exists(user_liked_reply),
        )
        .order_by("created_at")
    )

    comments = (
        Comment.objects.filter(post_id=post_id)
        .select_related("author")
        .prefetch_related(Prefetch("replies", queryset=annotated_replies))
        .annotate(
            like_count=Count(
                "likes",
                filter=Q(likes__content_type=comment_ct),
                distinct=True,
            ),
            is_liked=Exists(user_liked_comment),
            reply_count=Count("replies", distinct=True),
        )
    )
    return comments


def get_replies_for_comment(comment_id, user):
    """Return annotated replies for a comment."""
    reply_ct = ContentType.objects.get_for_model(Reply)

    user_liked_reply = Like.objects.filter(
        content_type=reply_ct,
        object_id=OuterRef("pk"),
        user=user,
    )

    return (
        Reply.objects.filter(comment_id=comment_id)
        .select_related("author")
        .annotate(
            like_count=Count(
                "likes",
                filter=Q(likes__content_type=reply_ct),
                distinct=True,
            ),
            is_liked=Exists(user_liked_reply),
        )
    )


def create_comment(user, validated_data):
    return Comment.objects.create(author=user, **validated_data)


def create_reply(user, validated_data):
    return Reply.objects.create(author=user, **validated_data)
