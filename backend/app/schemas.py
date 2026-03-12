from datetime import date, datetime, time
from typing import Optional
from uuid import UUID

from pydantic import BaseModel


# ── Coffee Shops ──────────────────────────────────────────────────────────────

class ShopCreate(BaseModel):
    name: str
    description: Optional[str] = None
    address: str
    city: str
    state: Optional[str] = None
    country: str = "US"
    zip: Optional[str] = None
    latitude: float
    longitude: float
    website: Optional[str] = None


class ShopUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None


class ShopOut(ShopCreate):
    id: UUID
    owner_id: UUID
    photo_url: Optional[str] = None
    open_shifts: int = 0
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Shifts ────────────────────────────────────────────────────────────────────

class ShiftCreate(BaseModel):
    title: str
    description: Optional[str] = None
    shift_date: date
    start_time: time
    end_time: time
    hourly_pay: float
    required_exp: int = 0
    required_skills: Optional[list[str]] = None
    spots: int = 1


class ShiftOut(ShiftCreate):
    id: UUID
    shop_id: UUID
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Applications ──────────────────────────────────────────────────────────────

class ApplicationCreate(BaseModel):
    message: Optional[str] = None


class ApplicationStatusUpdate(BaseModel):
    status: str  # accepted | rejected


class ApplicationOut(BaseModel):
    id: UUID
    shift_id: UUID
    barista_id: UUID
    status: str
    message: Optional[str] = None
    applied_at: datetime

    model_config = {"from_attributes": True}


class ApplicationEnriched(BaseModel):
    """Application with joined barista info — returned to managers."""
    id: UUID
    shift_id: UUID
    barista_id: UUID
    status: str
    message: Optional[str] = None
    applied_at: datetime
    barista_first_name: Optional[str] = None
    barista_last_name: Optional[str] = None
    barista_years_exp: int = 0
    barista_avg_rating: float = 0.0
    barista_skills: Optional[list[str]] = None
    barista_phone: Optional[str] = None

    model_config = {"from_attributes": True}


# ── Barista Profile ───────────────────────────────────────────────────────────

class WorkExperienceCreate(BaseModel):
    company: str
    role: str
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    description: Optional[str] = None


class WorkExperienceOut(BaseModel):
    id: UUID
    company: str
    role: str
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    description: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class BaristaSetup(BaseModel):
    """Full onboarding payload — sent once when barista completes setup."""
    phone: Optional[str] = None
    country: str
    region: Optional[str] = None
    work_authorized: bool = True
    date_of_birth: Optional[date] = None
    years_exp: int = 0
    hourly_rate: Optional[float] = None
    bio: Optional[str] = None
    skills: Optional[list[str]] = None
    photo_url: Optional[str] = None
    cv_url: Optional[str] = None
    work_experiences: Optional[list[WorkExperienceCreate]] = None


class BaristaProfileUpdate(BaseModel):
    bio: Optional[str] = None
    skills: Optional[list[str]] = None
    years_exp: Optional[int] = None
    hourly_rate: Optional[float] = None
    is_available: Optional[bool] = None
    country: Optional[str] = None
    region: Optional[str] = None
    photo_url: Optional[str] = None
    cv_url: Optional[str] = None


class BaristaProfileOut(BaseModel):
    id: UUID
    user_id: UUID
    bio: Optional[str] = None
    skills: Optional[list[str]] = None
    years_exp: int
    photo_url: Optional[str] = None
    avg_rating: float
    rating_count: int
    is_available: bool
    hourly_rate: Optional[float] = None
    country: Optional[str] = None
    region: Optional[str] = None
    work_authorized: bool = False
    date_of_birth: Optional[date] = None
    cv_url: Optional[str] = None

    model_config = {"from_attributes": True}


# ── Roster Applications ───────────────────────────────────────────────────────

class RosterApplicationCreate(BaseModel):
    message: Optional[str] = None


class RosterStatusUpdate(BaseModel):
    status: str  # approved | rejected


class RosterCheckOut(BaseModel):
    status: Optional[str] = None  # None means not applied


class RosterApplicationOut(BaseModel):
    id: UUID
    shop_id: UUID
    barista_id: UUID
    status: str
    message: Optional[str] = None
    applied_at: datetime

    model_config = {"from_attributes": True}


class RosterApplicationEnriched(BaseModel):
    """Roster application with joined barista info — returned to managers."""
    id: UUID
    shop_id: UUID
    barista_id: UUID
    status: str
    message: Optional[str] = None
    applied_at: datetime
    barista_first_name: Optional[str] = None
    barista_last_name: Optional[str] = None
    barista_years_exp: int = 0
    barista_avg_rating: float = 0.0
    barista_skills: Optional[list[str]] = None
    barista_phone: Optional[str] = None

    model_config = {"from_attributes": True}


# ── Ratings ───────────────────────────────────────────────────────────────────

class RatingCreate(BaseModel):
    score: int
    comment: Optional[str] = None


class RatingOut(BaseModel):
    id: UUID
    shift_id: UUID
    barista_id: UUID
    score: int
    comment: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}
