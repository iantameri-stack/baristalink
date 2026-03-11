from functools import lru_cache

import httpx
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt

from .config import get_settings

security = HTTPBearer(auto_error=False)


@lru_cache(maxsize=1)
def _get_jwks(user_pool_id: str, region: str) -> dict:
    url = f"https://cognito-idp.{region}.amazonaws.com/{user_pool_id}/.well-known/jwks.json"
    resp = httpx.get(url, timeout=10)
    resp.raise_for_status()
    return resp.json()


def _verify(token: str) -> dict:
    s = get_settings()
    jwks = _get_jwks(s.cognito_user_pool_id, s.aws_region)
    try:
        header = jwt.get_unverified_header(token)
        key = next((k for k in jwks["keys"] if k["kid"] == header["kid"]), None)
        if not key:
            raise HTTPException(status_code=401, detail="Token key not found")
        return jwt.decode(
            token,
            key,
            algorithms=["RS256"],
            audience=s.cognito_client_id,
            options={"verify_at_hash": False},
        )
    except JWTError as exc:
        raise HTTPException(status_code=401, detail=str(exc))


def _is_dev_mode() -> bool:
    s = get_settings()
    return s.environment == "dev" and not s.cognito_user_pool_id


async def get_current_user(
    request: Request,
    creds: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    if _is_dev_mode():
        role = request.headers.get("x-dev-role", "barista")
        if role not in ("barista", "manager"):
            raise HTTPException(status_code=400, detail="x-dev-role must be 'barista' or 'manager'")
        return {"sub": "dev-user", "custom:role": role, "email": f"dev-{role}@local"}
    if not creds:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return _verify(creds.credentials)


async def require_barista(user: dict = Depends(get_current_user)) -> dict:
    if user.get("custom:role") != "barista":
        raise HTTPException(status_code=403, detail="Baristas only")
    return user


async def require_manager(user: dict = Depends(get_current_user)) -> dict:
    if user.get("custom:role") != "manager":
        raise HTTPException(status_code=403, detail="Managers only")
    return user
