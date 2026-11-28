from fastapi import APIRouter, Depends, HTTPException
from app.users.router import get_current_user
from app.models.request.text_input import TextInput
from app.models.request.userid_input import UserIDInput
from app.services.manage_notes_service import fetch_existing_notes

router = APIRouter()

@router.post("/fetchexistingnotes")
async def fetch_notes(current_user = Depends(get_current_user)):
    if current_user is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    input = UserIDInput(user_id=current_user.id)
    return fetch_existing_notes(input)
