from django.urls import path

from . import views

app_name = "interactions"

urlpatterns = [
    path("likes/", views.LikeToggleView.as_view(), name="like-toggle"),
    path("likes/list/", views.LikeListView.as_view(), name="like-list"),
    path("comments/", views.CommentListCreateView.as_view(), name="comment-list-create"),
    path("comments/<uuid:pk>/", views.CommentDeleteView.as_view(), name="comment-delete"),
    path("replies/", views.ReplyListCreateView.as_view(), name="reply-list-create"),
    path("replies/<uuid:pk>/", views.ReplyDeleteView.as_view(), name="reply-delete"),
]
