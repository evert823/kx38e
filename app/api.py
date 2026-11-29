from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_notes_session
from app.models.request.userid_input import UserIDInput
from app.services.manage_notes_service import fetch_existing_notes
from app.users.router import get_current_user

router = APIRouter()

@router.post("/fetchexistingnotes")
async def fetch_notes(
    current_user=Depends(get_current_user),
    session: AsyncSession = Depends(get_notes_session),
):
    if current_user is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    user_input = UserIDInput(user_id=current_user.id)
    return await fetch_existing_notes(user_input, session)
