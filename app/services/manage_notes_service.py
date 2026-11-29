from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.request.userid_input import UserIDInput
from app.models.user_note import UserNote


async def fetch_existing_notes(
    input: UserIDInput,
    session: AsyncSession,
) -> dict:
    result = await session.execute(
        select(UserNote)
        .where(UserNote.user_id == input.user_id)
        .order_by(UserNote.updated_at.desc())
    )
    notes = result.scalars().all()

    return {
        "existing_notes": [
            {
                "id": note.id,
                "user_id": note.user_id,
                "content": note.content,
                "created_at": note.created_at,
                "updated_at": note.updated_at,
            }
            for note in notes
        ],
        "input_userid": input.user_id,
        "count": len(notes),
    }
