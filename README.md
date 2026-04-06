# Social Media Platform

A full-stack social media application with a Django REST Framework backend, Next.js frontend, PostgreSQL database, and Nginx reverse proxy — all orchestrated with Docker Compose.

---

## What Was Built

### Backend (Django + DRF)

Three Django applications with a clean **views → services → models** layered architecture. Views handle HTTP concerns only; all business logic lives in per-app `services.py` modules.

**`identity`** — User management
- Custom `User` model with email as the login identifier (no username field)
- Registration with password confirmation, JWT login/logout (with token blacklisting), and a `/me` profile endpoint

**`posts`** — Content
- `Post` model with text, optional image, and public/private visibility
- Paginated feed exposing all public posts plus the authenticated user's own private posts
- Annotated with `like_count`, `comment_count`, and per-user `is_liked` in a single database query

**`interactions`** — Social graph
- **Likes** — Generic polymorphic system using Django's `ContentType` framework; a single `Like` model can like any object type (Post, Comment, Reply) via a unique `(user, content_type, object_id)` constraint
- **Comments** — Top-level comments on posts, paginated per post
- **Replies** — Nested replies on comments
- All three entities are independently likeable via a single toggle endpoint

### Frontend (Next.js + TypeScript)

Next.js 16 App Router application with Bootstrap 5 styling.

- Pages: `/` (landing), `/login`, `/register`, `/feed`
- Feed components: post creation, post cards with like/comment actions, comment section, sidebars
- `apiFetch` in `lib/api.ts` implements transparent JWT access token refresh — on a `401` it silently calls the refresh endpoint, stores the new access token, and retries the original request

---

## Architecture & Key Decisions

### Custom email-based authentication
`User` uses `email` as `USERNAME_FIELD`, a custom `UserManager`, and a custom `EmailBackend`. JWT tokens are issued by simplejwt; logout blacklists the refresh token so tokens cannot be reused after sign-out.

### UUID primary keys everywhere
All models inherit from a `BaseModel` mixin that provides a UUID primary key and `created_at`/`updated_at` timestamps. UUIDs are used directly in URL patterns (`<uuid:pk>`), avoiding enumerable integer IDs.

### Generic/polymorphic likes via ContentType
Rather than separate like tables for posts, comments, and replies, a single `Like` model uses `GenericForeignKey`. A unique constraint prevents duplicate likes and a single toggle endpoint handles all content types.

### Cursor-based pagination
`CursorPagination` (page size 20, ordered by `-created_at`) is used instead of offset pagination. This is stable under concurrent inserts and scales well for an infinite-scroll feed.

### Feed annotations with a single query
The feed queryset uses `Exists(OuterRef(...))` subqueries for `is_liked` and `Count(..., distinct=True)` for `like_count`/`comment_count`, computing all counts in a single database query.

### Environment-split settings
`development.py` uses SQLite and `CORS_ALLOW_ALL_ORIGINS = True`. `production.py` adds HSTS, secure cookies, SSL redirect, PostgreSQL, and AWS S3 storage backends for media and static files.

### Two custom permission classes
- `IsOwnerOrReadOnly` — Safe methods pass for anyone; write methods require `obj.author == request.user`
- `IsOwner` — Any method requires ownership (used for delete-only endpoints)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Django 6, Django REST Framework 3 |
| Auth | JWT via `djangorestframework-simplejwt` |
| API docs | `drf-spectacular` (Swagger + ReDoc) |
| Database | PostgreSQL 16 (dev fallback: SQLite) |
| File storage | Local (dev) / AWS S3 via `django-storages` (prod) |
| Frontend | Next.js 16, TypeScript, React 19 |
| Styling | Bootstrap 5.3 |
| Containerization | Docker Compose (backend, frontend, db, nginx) |
| Tests | pytest + pytest-django |

---

## Running the Project

### With Docker (recommended)

```bash
docker compose up --build
```

| URL | Service |
|---|---|
| `http://localhost` | Nginx (main entry point) |
| `http://localhost:8000` | Django API |
| `http://localhost:3000` | Next.js |

Create a `backend/.env` file with at minimum:

```env
SECRET_KEY=your-secret-key
DB_NAME=social_media_db
DB_USER=smp_user
DB_PASSWORD=smp_password
DB_HOST=db
DB_PORT=5432
```

Production deployments additionally require `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_STORAGE_BUCKET_NAME`, and `AWS_S3_REGION_NAME`.

### Without Docker

```bash
# Backend
cd backend
pip install -r requirements.txt
DJANGO_SETTINGS_MODULE=config.settings.development python manage.py migrate
DJANGO_SETTINGS_MODULE=config.settings.development python manage.py runserver

# Frontend
cd frontend
npm install
npm run dev
```

API documentation is available at `http://localhost:8000/api/docs/` (Swagger UI) and `http://localhost:8000/api/redoc/`.

---

## Running Tests

```bash
cd backend
pytest
```

Tests cover registration, login, feed visibility rules, post CRUD permissions, like toggle, comment/reply CRUD, and cross-user permission enforcement.

