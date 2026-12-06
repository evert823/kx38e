from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class VisitorDetailsResponse(BaseModel):
    ip: Optional[str] = None
    user_agent: Optional[str] = None
    referer: Optional[str] = None
    accept_language: Optional[str] = None
    server_timestamp_utc: datetime
