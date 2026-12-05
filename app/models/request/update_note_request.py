from pydantic import BaseModel

class UpdateNoteRequest(BaseModel):
    user_note_id: str
    modified_content: str
