from pydantic import BaseModel

class DeleteNoteRequest(BaseModel):
    user_note_id: str
