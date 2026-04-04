from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from common.pagination import CursorPagination
from common.permissions import IsOwner
from .models import Comment, Reply
from .serializers import (
    LikeToggleSerializer,
    LikeUserSerializer,
    CommentSerializer,
    CommentCreateSerializer,
    ReplySerializer,
    ReplyCreateSerializer,
)
from . import services


class LikeToggleView(APIView):
    """POST /api/v1/interactions/likes/ — toggle like on any object."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LikeToggleSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        content_type = serializer.validated_data["content_type"]
        object_id = serializer.validated_data["object_id"]
        created = services.toggle_like(request.user, content_type, object_id)
        return Response(
            {"liked": created},
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class LikeListView(APIView):
    """GET /api/v1/interactions/likes/?content_type=posts.post&object_id=<uuid>"""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = LikeToggleSerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)
        content_type = serializer.validated_data["content_type"]
        object_id = serializer.validated_data["object_id"]
        users = services.get_likers(content_type, object_id)
        return Response(LikeUserSerializer(users, many=True).data)


class CommentListCreateView(APIView):
    """
    GET  /api/v1/interactions/comments/?post_id=<uuid>
    POST /api/v1/interactions/comments/
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        post_id = request.query_params.get("post_id")
        if not post_id:
            return Response(
                {"error": {"code": "bad_request", "message": "post_id is required."}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        comments = services.get_comments_for_post(post_id, request.user)
        paginator = CursorPagination()
        paginator.ordering = "created_at"
        page = paginator.paginate_queryset(comments, request)
        serializer = CommentSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    def post(self, request):
        serializer = CommentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        comment = services.create_comment(request.user, serializer.validated_data)
        return Response(CommentSerializer(comment).data, status=status.HTTP_201_CREATED)


class CommentDeleteView(APIView):
    """DELETE /api/v1/interactions/comments/<id>/"""

    permission_classes = [IsAuthenticated, IsOwner]

    def delete(self, request, pk):
        try:
            comment = Comment.objects.get(pk=pk)
        except Comment.DoesNotExist:
            return Response(
                {"error": {"code": "not_found", "message": "Comment not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        self.check_object_permissions(request, comment)
        comment.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ReplyListCreateView(APIView):
    """
    GET  /api/v1/interactions/replies/?comment_id=<uuid>
    POST /api/v1/interactions/replies/
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        comment_id = request.query_params.get("comment_id")
        if not comment_id:
            return Response(
                {"error": {"code": "bad_request", "message": "comment_id is required."}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        replies = services.get_replies_for_comment(comment_id, request.user)
        paginator = CursorPagination()
        paginator.ordering = "created_at"
        page = paginator.paginate_queryset(replies, request)
        serializer = ReplySerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    def post(self, request):
        serializer = ReplyCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reply = services.create_reply(request.user, serializer.validated_data)
        return Response(ReplySerializer(reply).data, status=status.HTTP_201_CREATED)


class ReplyDeleteView(APIView):
    """DELETE /api/v1/interactions/replies/<id>/"""

    permission_classes = [IsAuthenticated, IsOwner]

    def delete(self, request, pk):
        try:
            reply = Reply.objects.get(pk=pk)
        except Reply.DoesNotExist:
            return Response(
                {"error": {"code": "not_found", "message": "Reply not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        self.check_object_permissions(request, reply)
        reply.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
