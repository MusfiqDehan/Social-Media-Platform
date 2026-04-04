from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from common.pagination import CursorPagination
from common.permissions import IsOwnerOrReadOnly
from .models import Post
from .serializers import PostSerializer, PostCreateSerializer
from . import services


class PostListCreateView(APIView):
    """
    GET  /api/v1/posts/        — paginated feed
    POST /api/v1/posts/        — create a new post
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = services.get_feed_queryset(request.user)
        paginator = CursorPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = PostSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    def post(self, request):
        serializer = PostCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        post = services.create_post(request.user, serializer.validated_data)
        return Response(PostSerializer(post).data, status=status.HTTP_201_CREATED)


class PostDetailView(APIView):
    """
    GET    /api/v1/posts/<id>/  — single post
    PATCH  /api/v1/posts/<id>/  — update post (owner only)
    DELETE /api/v1/posts/<id>/  — delete post (owner only)
    """

    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]

    def _get_post(self, pk):
        try:
            return Post.objects.select_related("author").get(pk=pk)
        except Post.DoesNotExist:
            return None

    def get(self, request, pk):
        post = self._get_post(pk)
        if post is None:
            return Response(
                {"error": {"code": "not_found", "message": "Post not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        self.check_object_permissions(request, post)
        return Response(PostSerializer(post).data)

    def patch(self, request, pk):
        post = self._get_post(pk)
        if post is None:
            return Response(
                {"error": {"code": "not_found", "message": "Post not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        self.check_object_permissions(request, post)
        serializer = PostCreateSerializer(post, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(PostSerializer(post).data)

    def delete(self, request, pk):
        post = self._get_post(pk)
        if post is None:
            return Response(
                {"error": {"code": "not_found", "message": "Post not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        self.check_object_permissions(request, post)
        post.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
