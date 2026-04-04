from django.contrib.contenttypes.models import ContentType
from django.db.models import Count, Exists, OuterRef, Q

from .models import Post, Visibility


def get_feed_queryset(user):
    """
    Return posts visible to the given user:
    - All public posts
    - User's own private posts
    Annotated with like_count, comment_count, is_liked.
    """
    from apps.interactions.models import Like, Comment

    post_ct = ContentType.objects.get_for_model(Post)

    qs = Post.objects.filter(
        Q(visibility=Visibility.PUBLIC) | Q(author=user)
    ).select_related("author")

    qs = _annotate_counts(qs, post_ct, user)
    return qs


def _annotate_counts(qs, post_ct, user):
    """Add like_count, comment_count, is_liked annotations."""
    from apps.interactions.models import Like, Comment

    user_liked = Like.objects.filter(
        content_type=post_ct,
        object_id=OuterRef("pk"),
        user=user,
    )

    return qs.annotate(
        like_count=Count(
            "likes",
            filter=Q(likes__content_type=post_ct),
            distinct=True,
        ),
        comment_count=Count("comments", distinct=True),
        is_liked=Exists(user_liked),
    )


def create_post(user, validated_data):
    """Create a post for the given user."""
    return Post.objects.create(author=user, **validated_data)
