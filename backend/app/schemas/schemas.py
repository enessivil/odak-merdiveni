from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class AnonymousAuthRequest(BaseModel):
    device_id: str = Field(min_length=8, max_length=128)
    timezone_name: str = Field(default="Europe/Istanbul", max_length=64)


class UpgradeAccountRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    is_anonymous: bool


class ReadingContentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    step_level: int
    lang: str
    title: str
    subtitle: str
    body: str
    word_count: int
    readability_score: float
    question: str
    options_json: list[str]
    correct_index: int
    source_citation: str


class LadderStepOut(BaseModel):
    step_index: int
    step_type: Literal["read", "med", "eye"]
    title: str
    subtitle: str
    duration_sec: int
    status: Literal["completed", "active", "locked"]
    content: ReadingContentOut | None = None


class TodayLadderResponse(BaseModel):
    today: date
    streak_count: int
    streak_freeze_left: int
    current_level: int
    completed_count: int
    total_steps: int
    avg_wpm: int | None
    steps: list[LadderStepOut]


class SessionCreateRequest(BaseModel):
    step_index: int = Field(ge=1, le=7)
    step_type: Literal["read", "med", "eye"]
    content_id: int | None = None
    duration_sec: int = Field(ge=1, le=7200)
    word_count: int | None = Field(default=None, ge=1, le=10000)
    recall_correct: bool | None = None
    completed: bool = True


class SessionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    step_index: int
    step_type: str
    duration_sec: int
    wpm: int | None
    recall_correct: bool | None
    completed: bool
    session_date: date
    created_at: datetime


class SessionSubmitResponse(BaseModel):
    session: SessionOut
    streak_count: int
    current_level: int
    completed_today: list[int]


class AnalyticsSummaryResponse(BaseModel):
    days_analyzed: int
    total_sessions: int
    total_focus_minutes: float
    avg_wpm: int | None
    recall_accuracy_pct: float | None
    streak_count: int
    current_level: int


class UserSettingsSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    theme: Literal["obsidian", "paper"] = "obsidian"
    lang: Literal["tr", "en"] = "tr"
    reduced_motion: bool = False
    ambient_sound: Literal["silent", "pink", "brown"] = "silent"
    font_scale: Literal["normal", "large"] = "normal"


class PrivacyExportResponse(BaseModel):
    exported_at: datetime
    user_id: str
    email: str | None
    is_anonymous: bool
    settings: UserSettingsSchema
    profile: dict
    sessions: list[SessionOut]
