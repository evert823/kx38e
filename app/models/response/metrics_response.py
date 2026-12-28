from typing import Optional

from pydantic import BaseModel


class MetricsResponse(BaseModel):
    active_user_count: Optional[int]
    inactive_user_count: Optional[int]
    token_count: Optional[int]
    note_count: Optional[int]

