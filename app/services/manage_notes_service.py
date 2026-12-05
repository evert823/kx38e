from sqlalchemy import select, delete, update, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.request.userid_input import UserIDInput
from app.models.request.delete_note_request import DeleteNoteRequest
from app.models.request.update_note_request import UpdateNoteRequest
from app.models.user_note import UserNote


async def insert_user_note(
    user_id: str,
    session: AsyncSession,
) -> None:
    note = UserNote(user_id=user_id, content="")
    session.add(note)
    await session.commit()

async def update_user_note(
    input: UpdateNoteRequest,
    user_id: str,
    session: AsyncSession,
) -> dict:
    result = await session.execute(
        update(UserNote)
        .where(
            UserNote.id == input.user_note_id,
            UserNote.user_id == user_id,
        )
        .values(
            content=input.modified_content,
            updated_at=func.now(),
        )
    )
    await session.commit()

    return {"updated": result.rowcount == 1}

async def delete_user_note(
    input: DeleteNoteRequest,
    user_id: str,
    session: AsyncSession,
) -> dict:
    result = await session.execute(
        delete(UserNote).where(
            UserNote.id == input.user_note_id,
            UserNote.user_id == user_id,
        )
    )
    await session.commit()

    return {"deleted": result.rowcount == 1}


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
