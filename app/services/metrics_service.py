from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.response.metrics_response import MetricsResponse
from app.models.user_note import UserNote
from app.users.models import Token, User, SecurityEvent


async def get_metrics(
    users_session: AsyncSession,
    notes_session: AsyncSession,
) -> MetricsResponse:
    inactive_user_count = (
        await users_session.execute(
            select(func.count())
            .select_from(User)
            .where(User.is_active.is_(False))
        )
    ).scalar_one()

    active_user_count = (
        await users_session.execute(
            select(func.count())
            .select_from(User)
            .where(User.is_active.is_(True))
        )
    ).scalar_one()

    token_count = (
        await users_session.execute(
            select(func.count()).select_from(Token)
        )
    ).scalar_one()

    note_count = (
        await notes_session.execute(
            select(func.count()).select_from(UserNote)
        )
    ).scalar_one()

    failed_login_attempt_count = (
        await users_session.execute(
            select(func.count())
            .select_from(SecurityEvent)
            .where(
                SecurityEvent.security_event_type.in_(
                    ("login_invalid_user", "login_invalid_password")
                )
            )
        )
    ).scalar_one()

    security_event_count = (
        await users_session.execute(
            select(func.count()).select_from(SecurityEvent)
        )
    ).scalar_one()

    return MetricsResponse(
        inactive_user_count=inactive_user_count,
        active_user_count=active_user_count,
        token_count=token_count,
        note_count=note_count,
        failed_login_attempt_count=failed_login_attempt_count,
        security_event_count=security_event_count,
    )
