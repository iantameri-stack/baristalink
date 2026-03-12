from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import require_barista, require_manager
from ..database import get_db
from ..models import BaristaProfile, CoffeeShop, RosterApplication, User
from ..schemas import (
    RosterApplicationCreate,
    RosterApplicationEnriched,
    RosterApplicationOut,
    RosterCheckOut,
    RosterStatusUpdate,
)

router = APIRouter()


@router.post("/apply/{shop_id}", response_model=RosterApplicationOut, status_code=201)
async def apply_to_roster(
    shop_id: UUID,
    body: RosterApplicationCreate,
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

    shop = await db.get(CoffeeShop, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")

    app = RosterApplication(shop_id=shop_id, barista_id=profile.id, **body.model_dump())
    db.add(app)
    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise HTTPException(status_code=409, detail="Already applied to this shop's roster")
    await db.refresh(app)
    return app


@router.get("/my", response_model=list[RosterApplicationOut])
async def my_roster_applications(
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
        await db.execute(
            select(RosterApplication).where(RosterApplication.barista_id == profile.id)
        )
    ).scalars().all()


@router.get("/check/{shop_id}", response_model=RosterCheckOut)
async def check_roster_status(
    shop_id: UUID,
    user: dict = Depends(require_barista),
    db: AsyncSession = Depends(get_db),
):
    profile = (
        await db.execute(
            select(BaristaProfile).where(BaristaProfile.user_id == UUID(user["sub"]))
        )
    ).scalar_one_or_none()
    if not profile:
        return RosterCheckOut(status=None)

    app = (
        await db.execute(
            select(RosterApplication).where(
                RosterApplication.shop_id == shop_id,
                RosterApplication.barista_id == profile.id,
            )
        )
    ).scalar_one_or_none()
    return RosterCheckOut(status=app.status if app else None)


@router.get("/shop/{shop_id}", response_model=list[RosterApplicationEnriched])
async def shop_roster(
    shop_id: UUID,
    user: dict = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    shop = await db.get(CoffeeShop, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
    if shop.owner_id != UUID(user["sub"]):
        raise HTTPException(status_code=403, detail="Not your shop")

    rows = (
        await db.execute(
            select(RosterApplication, BaristaProfile, User)
            .join(BaristaProfile, RosterApplication.barista_id == BaristaProfile.id)
            .join(User, BaristaProfile.user_id == User.id)
            .where(RosterApplication.shop_id == shop_id)
            .order_by(RosterApplication.applied_at.desc())
        )
    ).all()

    result = []
    for app, profile, db_user in rows:
        result.append(
            RosterApplicationEnriched(
                id=app.id,
                shop_id=app.shop_id,
                barista_id=app.barista_id,
                status=app.status,
                message=app.message,
                applied_at=app.applied_at,
                barista_first_name=db_user.first_name,
                barista_last_name=db_user.last_name,
                barista_years_exp=profile.years_exp,
                barista_avg_rating=float(profile.avg_rating),
                barista_skills=profile.skills,
                barista_phone=db_user.phone,
            )
        )
    return result


@router.patch("/{app_id}/status", response_model=RosterApplicationOut)
async def update_roster_status(
    app_id: UUID,
    body: RosterStatusUpdate,
    user: dict = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    if body.status not in ("approved", "rejected"):
        raise HTTPException(status_code=400, detail="Status must be approved or rejected")

    app = await db.get(RosterApplication, app_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    shop = await db.get(CoffeeShop, app.shop_id)
    if shop.owner_id != UUID(user["sub"]):
        raise HTTPException(status_code=403, detail="Not your shop")

    app.status = body.status
    await db.commit()
    await db.refresh(app)
    return app
