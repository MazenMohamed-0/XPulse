import uuid
from datetime import date, datetime

from sqlalchemy import ForeignKey, func, true
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Achievement(Base):
    """The shared container for goals."""

    __tablename__ = "achievements"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, server_default=func.gen_random_uuid())
    owner_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("profiles.id"))
    title: Mapped[str]
    description: Mapped[str] = mapped_column(server_default="")
    # Chain on or off. Chosen at creation; the services must never change it.
    ordered: Mapped[bool] = mapped_column(server_default=true())
    # "| None" means the column may be empty (NULL).
    deadline: Mapped[date | None]
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
