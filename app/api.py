from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_notes_session
from app.models.request.userid_input import UserIDInput
from app.models.request.delete_note_request import DeleteNoteRequest
from app.models.request.update_note_request import UpdateNoteRequest
from app.models.response.visitor_details_response import VisitorDetailsResponse
from app.models.response.metrics_response import MetricsResponse
from app.services.manage_notes_service import (
    fetch_existing_notes,
    delete_user_note,
    update_user_note,
    insert_user_note,
)
from app.services.metrics_service import get_metrics
from app.users.router import get_current_user
from app.users.db import get_async_session
from app.services.visitor_details_service import get_visitor_details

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

@router.delete("/notes/{note_id}")
async def delete_note(
    note_id: str,
    current_user=Depends(get_current_user),
    session: AsyncSession = Depends(get_notes_session),
):
    if current_user is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    result = await delete_user_note(
        DeleteNoteRequest(user_note_id=note_id),
        current_user.id,
        session,
    )

    if not result["deleted"]:
        raise HTTPException(status_code=404, detail="Note not found")

    return result

@router.patch("/notes")
async def update_note(
    input: UpdateNoteRequest,
    current_user=Depends(get_current_user),
    session: AsyncSession = Depends(get_notes_session),
):
    if current_user is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    result = await update_user_note(input, current_user.id, session)

    if not result["updated"]:
        raise HTTPException(status_code=404, detail="Note not found")

    return result

@router.post("/notes", status_code=201)
async def create_note(
    current_user=Depends(get_current_user),
    session: AsyncSession = Depends(get_notes_session),
):
    if current_user is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    await insert_user_note(current_user.id, session)
    return {"created": True}

@router.get("/visitordetails", response_model=VisitorDetailsResponse)
async def get_visitordetails(request: Request):
    details = get_visitor_details(request)
    if details["ip"] is None:
        raise HTTPException(status_code=503, detail="Visitor IP is unavailable")
    return details

@router.get("/metrics", response_model=MetricsResponse)
async def metrics(
    current_user=Depends(get_current_user),
    users_session: AsyncSession = Depends(get_async_session),
    notes_session: AsyncSession = Depends(get_notes_session),
):
    if current_user is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    return await get_metrics(users_session, notes_session)
