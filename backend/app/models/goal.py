import uuid
from datetime import datetime

from sqlalchemy import ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Goal(Base):
    """One step of an achievement, with its own reward."""

    __tablename__ = "goals"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, server_default=func.gen_random_uuid())
    # index=True: we will often ask for "all goals of this achievement".
    achievement_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("achievements.id"), index=True)
    title: Mapped[str]
    # Order inside the achievement. A chain is completed from the lowest position up.
    position: Mapped[int]
    reward_title: Mapped[str]
    reward_price: Mapped[int | None]
    # Soft delete: empty means active, a timestamp means removed.
    removed_at: Mapped[datetime | None]
