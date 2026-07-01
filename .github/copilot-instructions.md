# Copilot Instructions

## Build, test, and lint commands

### Run the full stack

```bash
docker compose up --build
```

Main dev endpoints:

- `http://localhost` -> nginx
- `http://localhost:8002` -> Django API
- `http://localhost:3002` -> Next.js app

### Backend (Django / DRF)

```bash
cd backend
uv pip install -r requirements.txt
DJANGO_SETTINGS_MODULE=config.settings.development python manage.py migrate
DJANGO_SETTINGS_MODULE=config.settings.development python manage.py runserver
```

Run the full backend test suite:

```bash
cd backend
pytest
```

Run a single backend test file:

```bash
cd backend
pytest tests/test_posts/test_views.py -q
```

Run a single backend test:

```bash
cd backend
pytest tests/test_identity/test_views.py::TestLogin::test_login_success -q
```

### Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Lint the frontend:

```bash
cd frontend
npm run lint
```

Build the frontend:

```bash
cd frontend
npm run build
```

## High-level architecture

- This is a Dockerized full-stack app: Django REST API in `backend/`, Next.js App Router frontend in `frontend/`, PostgreSQL in Compose, and nginx as the local entry point. `docker-compose.prod.yml` uses `config.settings.vps` for the VPS deployment path.
- The backend is organized by domain into `apps.identity`, `apps.posts`, and `apps.interactions`. Each app follows a thin `views.py` -> `services.py` -> `models.py` flow. Shared cross-cutting behavior lives in `backend/common/` (`pagination.py`, `permissions.py`, `exceptions.py`, `storage.py`, `mixins.py`).
- Authentication is email-first. The custom `User` model has no username field, `EmailBackend` authenticates by email, JWTs come from SimpleJWT, and logout blacklists the refresh token.
- The posts feed is assembled in `apps.posts.services.get_feed_queryset()`: it returns all public posts plus the requesting user's own private posts, and annotates `like_count`, `comment_count`, and `is_liked` in the queryset.
- Likes are polymorphic. `apps.interactions.models.Like` uses `ContentType`/`GenericForeignKey` so the same toggle/list endpoints work for posts, comments, and replies.
- Comments and replies are not fetched as separate pages in the UI first. `apps.interactions.services.get_comments_for_post()` returns comments already annotated with nested reply data, reply counts, and per-user like state.
- The frontend uses `AuthProvider` in `frontend/lib/AuthContext.tsx` for session bootstrap. It reads tokens from `localStorage`, calls `/identity/me/` to hydrate the user, and clears tokens if auth recovery fails.
- All browser API calls go through `frontend/lib/api.ts`. `apiFetch()` adds the Bearer token, retries once after a `401` by calling `/identity/token/refresh/`, and skips setting `Content-Type` when the request body is `FormData`.
- Media URLs must go through `resolveMediaUrl()` because Django may return relative media paths while production can serve absolute URLs. The frontend also depends on `NEXT_PUBLIC_API_URL`; in Docker builds that value is baked into the client bundle in `frontend/Dockerfile`.

## Key conventions

- Keep backend business rules in `services.py`. Views are expected to stay focused on HTTP concerns, serialization, pagination, and permission checks.
- Shared model identity comes from `common.mixins`: most domain models use UUID primary keys plus `created_at` / `updated_at`. URL patterns and serializers expose UUIDs directly.
- Preserve the API error envelope from `common.exceptions.custom_exception_handler`: backend errors should look like `{ "error": { "code": "...", "message": "...", "details": ... } }`. Frontend auth and form pages read that exact shape.
- Preserve denormalized serializer fields that the frontend renders directly: `author_name`, `author_avatar`, `like_count`, `is_liked`, `comment_count`, and `reply_count`.
- Polymorphic like requests use string content types in `app_label.model` form, e.g. `posts.post`, `interactions.comment`, and `interactions.reply`.
- Default DRF pagination is cursor-based via `common.pagination.CursorPagination` ordered by `-created_at`. Comment and reply list views intentionally override the paginator ordering to `created_at` so older discussion items appear first.
- Backend tests live under `backend/tests/test_<domain>/...` and rely on fixtures from `backend/tests/conftest.py`, especially `api_client`, `create_user`, and `auth_client`.
- Frontend auth state is stored in `localStorage` keys `access_token` and `refresh_token`. When changing auth flows, keep `AuthContext` and `apiFetch()` in sync rather than duplicating token logic in page components.
- Local development expects `config.settings.development`, which defaults to SQLite and `CORS_ALLOW_ALL_ORIGINS = True`. Production-style deployments use the stricter settings modules under `backend/config/settings/`.
