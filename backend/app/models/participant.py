import uuid
from datetime import datetime

from sqlalchemy import CheckConstraint, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Participant(Base):
    """Who belongs to which achievement, plus that person's own state."""

    __tablename__ = "participants"
    # The database itself rejects any other role.
    __table_args__ = (CheckConstraint("role in ('owner', 'member')", name="role"),)

    # Two primary key columns: one row per person per achievement.
    achievement_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("achievements.id"), primary_key=True
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("profiles.id"), primary_key=True, index=True
    )
    role: Mapped[str]
    joined_at: Mapped[datetime] = mapped_column(server_default=func.now())
    left_at: Mapped[datetime | None]
    archived_at: Mapped[datetime | None]
