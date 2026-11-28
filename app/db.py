import os

from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.orm import declarative_base

NOTES_DATABASE_URL = os.getenv(
    "NOTES_DATABASE_URL",
    "sqlite+aiosqlite:///./notes.db",
)

notes_engine = create_async_engine(NOTES_DATABASE_URL, echo=False, future=True)
NotesBase = declarative_base()


async def init_notes_db() -> None:
    async with notes_engine.begin() as conn:
        await conn.run_sync(NotesBase.metadata.create_all)
