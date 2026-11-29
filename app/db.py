import os
from typing import AsyncIterator

from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import declarative_base, sessionmaker

NOTES_DATABASE_URL = os.getenv(
    "NOTES_DATABASE_URL",
    "sqlite+aiosqlite:///./notes.db",
)

notes_engine = create_async_engine(NOTES_DATABASE_URL, echo=False, future=True)
NotesAsyncSessionLocal = sessionmaker(
    notes_engine,
    class_=AsyncSession,
    expire_on_commit=False,
)
NotesBase = declarative_base()

async def get_notes_session() -> AsyncIterator[AsyncSession]:
    async with NotesAsyncSessionLocal() as session:
        yield session

async def init_notes_db() -> None:
    async with notes_engine.begin() as conn:
        await conn.run_sync(NotesBase.metadata.create_all)
