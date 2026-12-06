from pydantic import BaseModel, Field

class UpdateNoteRequest(BaseModel):
    user_note_id: str
    modified_content: str = Field(max_length=50000)
