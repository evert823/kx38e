from fastapi import APIRouter
from app.models.request.text_input import TextInput
from app.models.request.userid_input import UserIDInput
from app.services.manage_notes_service import fetch_existing_notes

router = APIRouter()

@router.post("/fetchexistingnotes")
def fetch_notes(input: UserIDInput):
    return fetch_existing_notes(input)
