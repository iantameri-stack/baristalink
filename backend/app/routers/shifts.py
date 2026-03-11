from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import get_current_user, require_manager
from ..database import get_db
from ..models import CoffeeShop, Shift
from ..schemas import ShiftCreate, ShiftOut

router = APIRouter()


@router.get("/shop/{shop_id}", response_model=list[ShiftOut])
async def list_shop_shifts(
    shop_id: UUID,
    status: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(get_current_user),
):
    stmt = select(Shift).where(Shift.shop_id == shop_id)
    if status:
        stmt = stmt.where(Shift.status == status)
    stmt = stmt.order_by(Shift.shift_date, Shift.start_time)
    return (await db.execute(stmt)).scalars().all()


@router.get("/{shift_id}", response_model=ShiftOut)
async def get_shift(
    shift_id: UUID,
    db: AsyncSession = Depends(get_db),
    _: dict = Depends(get_current_user),
):
    shift = await db.get(Shift, shift_id)
    if not shift:
        raise HTTPException(status_code=404, detail="Shift not found")
    return shift


@router.post("", response_model=ShiftOut, status_code=201)
async def create_shift(
    shop_id: UUID,
    body: ShiftCreate,
    user: dict = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    shop = await db.get(CoffeeShop, shop_id)
    if not shop or shop.owner_id != UUID(user["sub"]):
        raise HTTPException(status_code=403, detail="Not your shop")
    shift = Shift(**body.model_dump(), shop_id=shop_id)
    db.add(shift)
    await db.commit()
    await db.refresh(shift)
    return shift


@router.delete("/{shift_id}", status_code=204)
async def delete_shift(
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
    await db.delete(shift)
    await db.commit()


@router.patch("/{shift_id}/cancel", response_model=ShiftOut)
async def cancel_shift(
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
    shift.status = "cancelled"
    await db.commit()
    await db.refresh(shift)
    return shift


@router.patch("/{shift_id}/complete", response_model=ShiftOut)
async def complete_shift(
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
    shift.status = "completed"
    await db.commit()
    await db.refresh(shift)
    return shift
