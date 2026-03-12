from math import cos, radians
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import get_current_user, require_manager
from ..database import get_db
from ..models import CoffeeShop, Shift
from ..schemas import ShopCreate, ShopOut, ShopUpdate

router = APIRouter()


@router.get("", response_model=list[ShopOut])
async def list_shops(
    lat: float | None = Query(None),
    lng: float | None = Query(None),
    radius_km: float = Query(30, alias="radius"),
    db: AsyncSession = Depends(get_db),
):
    open_shifts_sq = (
        select(Shift.shop_id, func.count(Shift.id).label("open_shifts"))
        .where(Shift.status == "open")
        .group_by(Shift.shop_id)
        .subquery()
    )

    stmt = select(
        CoffeeShop,
        func.coalesce(open_shifts_sq.c.open_shifts, 0).label("open_shifts"),
    ).outerjoin(open_shifts_sq, CoffeeShop.id == open_shifts_sq.c.shop_id)

    if lat is not None and lng is not None:
        lat_delta = radius_km / 111.0
        lng_delta = radius_km / (111.0 * cos(radians(lat)))
        stmt = stmt.where(
            and_(
                CoffeeShop.latitude.between(lat - lat_delta, lat + lat_delta),
                CoffeeShop.longitude.between(lng - lng_delta, lng + lng_delta),
            )
        )

    rows = (await db.execute(stmt)).all()
    result = []
    for shop, open_shifts in rows:
        out = ShopOut.model_validate(shop)
        out.open_shifts = open_shifts
        result.append(out)
    return result


@router.get("/{shop_id}", response_model=ShopOut)
async def get_shop(shop_id: UUID, db: AsyncSession = Depends(get_db)):
    shop = await db.get(CoffeeShop, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
    return shop


@router.post("", response_model=ShopOut, status_code=201)
async def create_shop(
    body: ShopCreate,
    user: dict = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    shop = CoffeeShop(**body.model_dump(), owner_id=UUID(user["sub"]))
    db.add(shop)
    await db.commit()
    await db.refresh(shop)
    return shop


@router.get("/mine", response_model=list[ShopOut])
async def my_shops(
    user: dict = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    open_shifts_sq = (
        select(Shift.shop_id, func.count(Shift.id).label("open_shifts"))
        .where(Shift.status == "open")
        .group_by(Shift.shop_id)
        .subquery()
    )
    stmt = (
        select(CoffeeShop, func.coalesce(open_shifts_sq.c.open_shifts, 0).label("open_shifts"))
        .outerjoin(open_shifts_sq, CoffeeShop.id == open_shifts_sq.c.shop_id)
        .where(CoffeeShop.owner_id == UUID(user["sub"]))
    )
    rows = (await db.execute(stmt)).all()
    result = []
    for shop, open_shifts in rows:
        out = ShopOut.model_validate(shop)
        out.open_shifts = open_shifts
        result.append(out)
    return result


@router.delete("/{shop_id}", status_code=204)
async def delete_shop(
    shop_id: UUID,
    user: dict = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    shop = await db.get(CoffeeShop, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
    if shop.owner_id != UUID(user["sub"]):
        raise HTTPException(status_code=403, detail="Not your shop")
    await db.delete(shop)
    await db.commit()


@router.patch("/{shop_id}", response_model=ShopOut)
async def update_shop(
    shop_id: UUID,
    body: ShopUpdate,
    user: dict = Depends(require_manager),
    db: AsyncSession = Depends(get_db),
):
    shop = await db.get(CoffeeShop, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
    if shop.owner_id != UUID(user["sub"]):
        raise HTTPException(status_code=403, detail="Not your shop")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(shop, field, value)
    await db.commit()
    await db.refresh(shop)
    return shop
