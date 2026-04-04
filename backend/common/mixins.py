import uuid

from django.db import models


class UUIDMixin(models.Model):
    """Provides a UUID primary key."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    class Meta:
        abstract = True


class TimestampMixin(models.Model):
    """Provides created_at / updated_at timestamps."""

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class BaseModel(UUIDMixin, TimestampMixin):
    """Standard base model with UUID pk + timestamps."""

    class Meta:
        abstract = True
