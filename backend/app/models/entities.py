from datetime import date, datetime, timezone
import uuid

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email: Mapped[str | None] = mapped_column(String(255), unique=True, index=True, nullable=True)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    device_fingerprint_hash: Mapped[str | None] = mapped_column(String(64), index=True, nullable=True)
    is_anonymous: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    timezone_name: Mapped[str] = mapped_column(String(64), default="Europe/Istanbul", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    adaptive_profile: Mapped["AdaptiveProfile"] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    settings: Mapped["UserSettings"] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    sessions: Mapped[list["FocusSession"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )


class Content(Base):
    __tablename__ = "contents"
    __table_args__ = (UniqueConstraint("slug", "lang", name="uq_content_slug_lang"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    step_level: Mapped[int] = mapped_column(Integer, nullable=False, index=True)  # 1..4
    difficulty_tier: Mapped[int] = mapped_column(Integer, default=1, nullable=False)  # 1..3
    lang: Mapped[str] = mapped_column(String(5), default="tr", nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    subtitle: Mapped[str] = mapped_column(String(200), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    word_count: Mapped[int] = mapped_column(Integer, nullable=False)
    readability_score: Mapped[float] = mapped_column(Float, nullable=False)
    question: Mapped[str] = mapped_column(Text, nullable=False)
    options_json: Mapped[list[str]] = mapped_column(JSON, nullable=False)
    correct_index: Mapped[int] = mapped_column(Integer, nullable=False)
    source_citation: Mapped[str] = mapped_column(String(240), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class FocusSession(Base):
    __tablename__ = "focus_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    step_index: Mapped[int] = mapped_column(Integer, nullable=False)  # 1..7
    step_type: Mapped[str] = mapped_column(String(16), nullable=False)  # read | med | eye
    content_id: Mapped[int | None] = mapped_column(ForeignKey("contents.id", ondelete="SET NULL"), nullable=True)
    duration_sec: Mapped[int] = mapped_column(Integer, nullable=False)
    wpm: Mapped[int | None] = mapped_column(Integer, nullable=True)
    recall_correct: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    completed: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    session_date: Mapped[date] = mapped_column(Date, default=lambda: utcnow().date(), index=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    user: Mapped["User"] = relationship(back_populates="sessions")


class AdaptiveProfile(Base):
    __tablename__ = "adaptive_profiles"

    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    current_level: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    recommended_read_sec: Mapped[int] = mapped_column(Integer, default=60, nullable=False)
    streak_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    streak_freeze_left: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    last_active_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    total_focus_sec: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    user: Mapped["User"] = relationship(back_populates="adaptive_profile")


class UserSettings(Base):
    __tablename__ = "user_settings"

    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    theme: Mapped[str] = mapped_column(String(16), default="obsidian", nullable=False)  # obsidian | paper
    lang: Mapped[str] = mapped_column(String(5), default="tr", nullable=False)
    reduced_motion: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    ambient_sound: Mapped[str] = mapped_column(String(16), default="silent", nullable=False)  # silent | pink | brown
    font_scale: Mapped[str] = mapped_column(String(16), default="normal", nullable=False)  # normal | large

    user: Mapped["User"] = relationship(back_populates="settings")
