from datetime import datetime, timezone

from fastapi import Request


def get_visitor_details(request: Request) -> dict:
    return {
        "ip": request.client.host if request.client else None,
        "user_agent": request.headers.get("user-agent"),
        "referer": request.headers.get("referer"),
        "accept_language": request.headers.get("accept-language"),
        "server_timestamp_utc": datetime.now(timezone.utc),
    }
