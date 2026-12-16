# Importing every model here registers its table on Base.metadata,
# which is what Alembic reads to build migrations.
from app.models.achievement import Achievement
from app.models.base import Base
from app.models.goal import Goal
from app.models.goal_completion import GoalCompletion
from app.models.invite import Invite
from app.models.participant import Participant
from app.models.profile import Profile

__all__ = ["Achievement", "Base", "Goal", "GoalCompletion", "Invite", "Participant", "Profile"]
