from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import require_manager
from ..database import get_db
from ..models import BaristaProfile, CoffeeShop, Rating, Shift
from ..schemas import RatingCreate, RatingOut

router = APIRouter()


@router.post("/shift/{shift_id}/barista/{barista_id}", response_model=RatingOut, status_code=201)
async def rate_barista(
    shift_id: UUID,
    barista_id: UUID,
    body: RatingCreate,
    user: dict = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    if not (1 <= body.score <= 5):
        raise HTTPException(status_code=400, detail="Score must be between 1 and 5")

    shift = await db.get(Shift, shift_id)
    if not shift or shift.status != "completed":
        raise HTTPException(status_code=400, detail="Shift must be completed before rating")

    shop = await db.get(CoffeeShop, shift.shop_id)
    if shop.owner_id != UUID(user["sub"]):
        raise HTTPException(status_code=403, detail="Not your shop")

    rating = Rating(
        shift_id=shift_id,
        barista_id=barista_id,
        manager_id=UUID(user["sub"]),
        **body.model_dump(),
    )
    db.add(rating)
    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise HTTPException(status_code=409, detail="Already rated this barista for this shift")

    # Recalculate avg_rating and rating_count on the barista profile
    agg = (
        await db.execute(
            select(func.avg(Rating.score), func.count(Rating.id))
            .where(Rating.barista_id == barista_id)
        )
    ).one()
    profile = await db.get(BaristaProfile, barista_id)
    if profile:
        profile.avg_rating = float(agg[0] or 0)
        profile.rating_count = int(agg[1])
        await db.commit()

    await db.refresh(rating)
    return rating
