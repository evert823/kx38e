from pydantic import BaseModel

class UserIDInput(BaseModel):
    user_id: str
