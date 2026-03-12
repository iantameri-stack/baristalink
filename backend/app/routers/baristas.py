from uuid import UUID

import boto3
from botocore.exceptions import ClientError
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import get_current_user, require_barista
from ..config import get_settings
from ..database import get_db
from ..models import BaristaProfile, User, WorkExperience
from ..schemas import BaristaProfileOut, BaristaProfileUpdate, BaristaSetup

router = APIRouter()


@router.post("/setup", response_model=BaristaProfileOut)
async def barista_setup(
    body: BaristaSetup,
    user: dict = Depends(require_barista),
    db: AsyncSession = Depends(get_db),
):
    """Full onboarding — creates or updates barista profile with all fields."""
    user_id = UUID(user["sub"])

    # Update phone on user record if provided
    if body.phone:
        db_user = await db.get(User, user_id)
        if db_user:
            db_user.phone = body.phone

    # Find or create barista profile
    profile = (
        await db.execute(
            select(BaristaProfile).where(BaristaProfile.user_id == user_id)
        )
    ).scalar_one_or_none()

    if not profile:
        profile = BaristaProfile(user_id=user_id)
        db.add(profile)

    # Set all onboarding fields
    profile.country = body.country
    profile.region = body.region
    profile.work_authorized = body.work_authorized
    profile.date_of_birth = body.date_of_birth
    profile.years_exp = body.years_exp
    profile.hourly_rate = body.hourly_rate
    profile.bio = body.bio
    profile.skills = body.skills
    profile.photo_url = body.photo_url
    profile.cv_url = body.cv_url

    await db.flush()  # Get profile.id

    # Add work experiences
    if body.work_experiences:
        for exp in body.work_experiences:
            db.add(WorkExperience(
                barista_id=profile.id,
                company=exp.company,
                role=exp.role,
                start_date=exp.start_date,
                end_date=exp.end_date,
                description=exp.description,
            ))

    await db.commit()
    await db.refresh(profile)
    return profile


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


class UploadUrlRequest(BaseModel):
    file_type: str  # "photo" | "cv"
    content_type: str  # e.g. "image/jpeg" | "application/pdf"


class UploadUrlOut(BaseModel):
    upload_url: str
    key: str


@router.post("/upload-url", response_model=UploadUrlOut)
async def get_upload_url(
    body: UploadUrlRequest,
    user: dict = Depends(require_barista),
    _db: AsyncSession = Depends(get_db),
):
    s = get_settings()
    if not s.s3_bucket:
        raise HTTPException(status_code=503, detail="Storage not configured")
    if body.file_type not in ("photo", "cv"):
        raise HTTPException(status_code=400, detail="file_type must be photo or cv")

    user_id = user["sub"]
    ext = "pdf" if body.file_type == "cv" else body.content_type.split("/")[-1]
    key = f"baristas/{user_id}/{body.file_type}.{ext}"

    try:
        s3 = boto3.client("s3", region_name=s.aws_region)
        upload_url = s3.generate_presigned_url(
            "put_object",
            Params={"Bucket": s.s3_bucket, "Key": key, "ContentType": body.content_type},
            ExpiresIn=300,
        )
    except ClientError as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    return UploadUrlOut(upload_url=upload_url, key=key)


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
