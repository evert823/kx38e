from typing import Optional

from fastapi import Request


def get_visitor_ip(request: Request) -> Optional[str]:
    if request.client is None:
        return None
    return request.client.host
