from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import require_barista, require_manager
from ..database import get_db
from ..models import Application, BaristaProfile, CoffeeShop, Shift
from ..schemas import ApplicationCreate, ApplicationOut, ApplicationStatusUpdate

router = APIRouter()


@router.post("/shift/{shift_id}", response_model=ApplicationOut, status_code=201)
async def apply_to_shift(
    shift_id: UUID,
    body: ApplicationCreate,
    user: dict = Depends(require_barista),
    db: AsyncSession = Depends(get_db),
):
    profile = (
        await db.execute(
            select(BaristaProfile).where(BaristaProfile.user_id == UUID(user["sub"]))
        )
    ).scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Barista profile not found")

    shift = await db.get(Shift, shift_id)
    if not shift or shift.status != "open":
        raise HTTPException(status_code=400, detail="Shift not available")

    app = Application(shift_id=shift_id, barista_id=profile.id, **body.model_dump())
    db.add(app)
    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise HTTPException(status_code=409, detail="Already applied to this shift")
    await db.refresh(app)
    return app


@router.get("/my", response_model=list[ApplicationOut])
async def my_applications(
    user: dict = Depends(require_barista),
    db: AsyncSession = Depends(get_db),
):
    profile = (
        await db.execute(
            select(BaristaProfile).where(BaristaProfile.user_id == UUID(user["sub"]))
        )
    ).scalar_one_or_none()
    if not profile:
        return []
    return (
        await db.execute(select(Application).where(Application.barista_id == profile.id))
    ).scalars().all()


@router.get("/shift/{shift_id}", response_model=list[ApplicationOut])
async def shift_applications(
    shift_id: UUID,
    user: dict = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    shift = await db.get(Shift, shift_id)
    if not shift:
        raise HTTPException(status_code=404, detail="Shift not found")
    shop = await db.get(CoffeeShop, shift.shop_id)
    if shop.owner_id != UUID(user["sub"]):
        raise HTTPException(status_code=403, detail="Not your shop")
    return (
        await db.execute(select(Application).where(Application.shift_id == shift_id))
    ).scalars().all()


@router.patch("/{app_id}/status", response_model=ApplicationOut)
async def update_status(
    app_id: UUID,
    body: ApplicationStatusUpdate,
    user: dict = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    if body.status not in ("accepted", "rejected"):
        raise HTTPException(status_code=400, detail="Status must be accepted or rejected")

    app = await db.get(Application, app_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    shift = await db.get(Shift, app.shift_id)
    shop = await db.get(CoffeeShop, shift.shop_id)
    if shop.owner_id != UUID(user["sub"]):
        raise HTTPException(status_code=403, detail="Not your shop")

    app.status = body.status
    await db.commit()
    await db.refresh(app)
    return app
