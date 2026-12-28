from typing import Optional

from pydantic import BaseModel


class MetricsResponse(BaseModel):
    active_user_count: Optional[int]
    inactive_user_count: Optional[int]
    token_count: Optional[int]
    note_count: Optional[int]
    failed_login_attempt_count: Optional[int]
    security_event_count: Optional[int]
