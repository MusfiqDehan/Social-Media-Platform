# Social Media Platform

A full-stack social media application with a Django REST Framework backend, Next.js frontend, PostgreSQL database, and Nginx reverse proxy — all orchestrated with Docker Compose.

---

## Table of Contents

- [What Was Built](#what-was-built)
- [Architecture & Key Decisions](#architecture--key-decisions)
- [Design Priorities](#design-priorities)
- [Tech Stack](#tech-stack)
- [Running the Project](#running-the-project)
- [Running Tests](#running-tests)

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

## Design Priorities

This system was designed with the following priorities in mind.

### 1. Development, Security, and Performance Best Practices

Yes. The implementation intentionally follows standard backend and frontend practices rather than putting everything into controllers or page components.

- **Layered backend design**: each Django app follows a `views -> services -> models` flow so HTTP handling, business rules, and persistence stay separated.
- **Small, reusable units**: custom permissions, pagination, exception handling, storage backends, and authentication logic live in dedicated modules instead of being repeated across endpoints.
- **Environment separation**: development and production settings are split so local convenience does not leak into deployment security.
- **Stateless API design**: JWT-based authentication keeps the API horizontally scalable behind a load balancer or reverse proxy.
- **Production-oriented delivery**: Docker, Nginx, PostgreSQL, and dedicated static/media handling reduce coupling between app code and infrastructure.
- **Query efficiency**: feed endpoints use cursor pagination and database annotations to avoid unnecessary round trips and reduce expensive per-row lookups.
- **Test coverage**: authentication, permissions, feed visibility, and interaction flows are covered with pytest so core behavior is verified continuously.

### 2. Standard Database Design and Modeling Practices

Yes. The data model uses normalized relationships, explicit ownership, constraints, and stable identifiers.

- **Normalized entities**: `User`, `Post`, `Comment`, `Reply`, and `Like` are modeled as separate concerns with clear foreign-key boundaries.
- **Consistent primary keys**: UUID primary keys are used across models for globally unique identifiers and safer public exposure.
- **Ownership and timestamps**: shared model mixins provide `created_at`, `updated_at`, and consistent identity fields across tables.
- **Referential integrity**: posts belong to authors, comments belong to posts, replies belong to comments, and deletes respect those parent-child relationships.
- **Constraint-driven modeling**: likes use a unique `(user, content_type, object_id)` constraint to prevent duplicate reactions.
- **Controlled enums**: post visibility is modeled explicitly rather than as free-form text, which makes query logic safer and more maintainable.
- **App boundaries**: the apps are decoupled by responsibility so each domain can evolve independently and is easier to extract later if needed.

### 3. Design for Millions of Posts and Reads

Yes. The current implementation is intentionally shaped around read-heavy scale, even though some later-stage optimizations would be added when traffic justifies them.

- **Cursor pagination over offset pagination**: this is the right default for large feeds because it stays performant and stable as rows grow into the millions.
- **Read-heavy feed assumptions**: the feed query is optimized to compute `like_count`, `comment_count`, and per-user `is_liked` in one query instead of creating an N+1 pattern.
- **PostgreSQL-first production design**: SQLite is used only for local development; the production path assumes PostgreSQL for indexing, concurrency, and query planning.
- **Stateless services**: JWT auth and separated frontend/backend services make horizontal scaling straightforward.
- **Nginx at the edge**: static/media traffic is offloaded from application workers so Django and Next.js focus on dynamic requests.
- **Decoupled domains**: identity, posts, and interactions are separated so hot paths can be optimized or isolated independently as scale increases.
- **Extension path for very high scale**: the structure leaves room for caching, background workers, read replicas, CDN delivery, denormalized counters, and search indexing without redesigning the core domain model.

### 4. Security and UX as Top Priorities

Yes. Security and UX were treated as first-class concerns instead of tradeoffs against each other.

**Security decisions**

- Authentication is handled with JWT plus refresh-token blacklisting on logout.
- UUIDs are used in public-facing URLs to avoid exposing sequential IDs.
- Owner-based permission classes enforce write/delete access at the object level.
- Production settings enable HSTS, secure cookies, SSL redirect, and stricter deployment defaults.
- Secrets and environment-specific values are kept outside source code through environment variables.

**UX decisions**

- The frontend preserves the provided design template closely so the delivered UI matches the expected visual system.
- Auth flows are simple and predictable: register, login, logout, and `/me` profile retrieval.
- `apiFetch` transparently refreshes expired access tokens so users are less likely to hit disruptive session failures.
- The feed is paginated for smoother loading rather than attempting to render an unbounded dataset at once.
- The layout is responsive and structured into reusable components so the UI remains maintainable as more features are added.

In short, the system was designed to be secure by default, readable for developers, and scalable for a high-read social feed, while still keeping the user-facing experience smooth and familiar.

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
uv pip install -r requirements.txt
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

