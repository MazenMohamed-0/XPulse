import uuid
from datetime import datetime

from sqlalchemy import ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class GoalCompletion(Base):
    """One person completed one goal."""

    __tablename__ = "goal_completions"

    # The pair is the primary key, so the same goal cannot be completed twice.
    goal_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("goals.id"), primary_key=True)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("profiles.id"), primary_key=True, index=True
    )
    completed_at: Mapped[datetime] = mapped_column(server_default=func.now())
    # Empty until the person claims the reward.
    reward_claimed_at: Mapped[datetime | None]
