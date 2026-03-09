from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import get_current_user, require_barista
from ..database import get_db
from ..models import BaristaProfile
from ..schemas import BaristaProfileOut, BaristaProfileUpdate

router = APIRouter()


@router.get("/me", response_model=BaristaProfileOut)
async def get_my_profile(
    user: dict = Depends(require_barista),
    db: AsyncSession = Depends(get_db),
):
    profile = (
        await db.execute(
            select(BaristaProfile).where(BaristaProfile.user_id == UUID(user["sub"]))
        )
    ).scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.patch("/me", response_model=BaristaProfileOut)
async def update_my_profile(
    body: BaristaProfileUpdate,
    user: dict = Depends(require_barista),
    db: AsyncSession = Depends(get_db),
):
    profile = (
        await db.execute(
            select(BaristaProfile).where(BaristaProfile.user_id == UUID(user["sub"]))
        )
    ).scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(profile, field, value)
    await db.commit()
    await db.refresh(profile)
    return profile


@router.get("/{barista_id}", response_model=BaristaProfileOut)
async def get_barista(
    barista_id: UUID,
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(get_current_user),
):
    profile = await db.get(BaristaProfile, barista_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Barista not found")
    return profile
