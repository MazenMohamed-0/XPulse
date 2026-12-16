import uuid
from datetime import datetime

from sqlalchemy import ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Invite(Base):
    """Invite people to your achievements."""

    __tablename__ = "invites"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, server_default=func.gen_random_uuid())

    achievement_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("achievements.id"), index=True)

    token: Mapped[str] = mapped_column(unique=True)

    created_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("profiles.id"))

    expires_at: Mapped[datetime]

    revoked_at: Mapped[datetime | None]