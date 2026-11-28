from app.models.request.userid_input import UserIDInput

def fetch_existing_notes(input: UserIDInput):
    try:
        something = "abcdefg"
        return {
            "existing_notes": f"{something}",
            "input_userid": f"{input.user_id}"
        }
    except Exception as e:
        return {"message": f"Error: {e}"}
    
