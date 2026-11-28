from uuid import uuid4

from sqlalchemy import Column, DateTime, String, Text, func

from app.db import NotesBase


class UserNote(NotesBase):
    __tablename__ = "notes"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid4()))
    user_id = Column(String(36), nullable=False, index=True)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now(), nullable=False)
