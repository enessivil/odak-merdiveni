from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.entities import AdaptiveProfile, Content, FocusSession, User, UserSettings
from app.schemas.schemas import (
    AnalyticsSummaryResponse,
    LadderStepOut,
    ReadingContentOut,
    SessionCreateRequest,
    SessionOut,
    SessionSubmitResponse,
    TodayLadderResponse,
    UserSettingsSchema,
)
from app.services.adaptive import compute_wpm, update_profile_after_session

router = APIRouter(tags=["Ladder & Sessions"])

NON_READ_STEPS = {
    "tr": {
        5: ("Nefes Meditasyonu", "4-4-6 diyafram dengesi", 180, "med"),
        6: ("Derin Meditasyon", "Uzun zihinsel durulma", 360, "med"),
        7: ("Göz Odağı", "Görsel takip ve 20-20-20", 120, "eye"),
    },
    "en": {
        5: ("Breath Meditation", "4-4-6 diaphragmatic cadence", 180, "med"),
        6: ("Deep Meditation", "Extended mental stillness", 360, "med"),
        7: ("Gaze Focus", "Smooth pursuit & 20-20-20", 120, "eye"),
    },
}

READ_DURATIONS = {1: 15, 2: 60, 3: 180, 4: 300}


async def _get_or_create_profile(db: AsyncSession, user_id: str) -> AdaptiveProfile:
    profile = (
        await db.execute(select(AdaptiveProfile).where(AdaptiveProfile.user_id == user_id))
    ).scalar_one_or_none()
    if not profile:
        profile = AdaptiveProfile(user_id=user_id)
        db.add(profile)
        await db.flush()
    return profile


async def _get_or_create_settings(db: AsyncSession, user_id: str) -> UserSettings:
    st = (
        await db.execute(select(UserSettings).where(UserSettings.user_id == user_id))
    ).scalar_one_or_none()
    if not st:
        st = UserSettings(user_id=user_id)
        db.add(st)
        await db.flush()
    return st


@router.get("/ladder/today", response_model=TodayLadderResponse)
async def get_today_ladder(
    lang: str = Query(default="tr", pattern="^(tr|en)$"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> TodayLadderResponse:
    today = datetime.now(timezone.utc).date()
    profile = await _get_or_create_profile(db, current_user.id)

    today_sessions = (
        await db.execute(
            select(FocusSession).where(
                FocusSession.user_id == current_user.id,
                FocusSession.session_date == today,
                FocusSession.completed.is_(True),
            )
        )
    ).scalars().all()
    done_indices = {s.step_index for s in today_sessions}

    # Trailing WPM average
    wpm_rows = (
        await db.execute(
            select(FocusSession.wpm).where(
                FocusSession.user_id == current_user.id,
                FocusSession.wpm.is_not(None),
            )
        )
    ).scalars().all()
    avg_wpm = round(sum(wpm_rows) / len(wpm_rows)) if wpm_rows else None

    # Fetch reading contents matching user's adaptive level (prefer highest eligible tier <= current_level)
    contents = (
        await db.execute(
            select(Content)
            .where(
                Content.lang == lang,
                Content.is_active.is_(True),
                Content.difficulty_tier <= profile.current_level,
            )
            .order_by(Content.step_level, Content.difficulty_tier.desc(), Content.id)
        )
    ).scalars().all()
    by_level: dict[int, Content] = {}
    for c in contents:
        by_level.setdefault(c.step_level, c)

    # First incomplete step is active
    first_open = next((idx for idx in range(1, 8) if idx not in done_indices), 8)
    steps: list[LadderStepOut] = []

    for idx in range(1, 8):
        if idx in done_indices:
            step_status = "completed"
        elif idx == first_open:
            step_status = "active"
        else:
            step_status = "locked"

        if idx <= 4:
            content = by_level.get(idx)
            steps.append(
                LadderStepOut(
                    step_index=idx,
                    step_type="read",
                    title=content.title if content else f"Step {idx}",
                    subtitle=content.subtitle if content else "",
                    duration_sec=READ_DURATIONS[idx],
                    status=step_status,  # type: ignore[arg-type]
                    content=ReadingContentOut.model_validate(content) if content else None,
                )
            )
        else:
            title, subtitle, dur, stype = NON_READ_STEPS[lang][idx]
            steps.append(
                LadderStepOut(
                    step_index=idx,
                    step_type=stype,  # type: ignore[arg-type]
                    title=title,
                    subtitle=subtitle,
                    duration_sec=dur,
                    status=step_status,  # type: ignore[arg-type]
                    content=None,
                )
            )

    return TodayLadderResponse(
        today=today,
        streak_count=profile.streak_count,
        streak_freeze_left=profile.streak_freeze_left,
        current_level=profile.current_level,
        completed_count=len(done_indices),
        total_steps=7,
        avg_wpm=avg_wpm,
        steps=steps,
    )


@router.post("/sessions", response_model=SessionSubmitResponse)
async def submit_session(
    payload: SessionCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> SessionSubmitResponse:
    today = datetime.now(timezone.utc).date()
    profile = await _get_or_create_profile(db, current_user.id)
    wpm = (
        compute_wpm(payload.word_count, payload.duration_sec)
        if payload.step_type == "read"
        else None
    )

    rec = FocusSession(
        user_id=current_user.id,
        step_index=payload.step_index,
        step_type=payload.step_type,
        content_id=payload.content_id,
        duration_sec=payload.duration_sec,
        wpm=wpm,
        recall_correct=payload.recall_correct,
        completed=payload.completed,
        session_date=today,
    )
    db.add(rec)
    await db.flush()

    await update_profile_after_session(
        db=db,
        profile=profile,
        session_date=today,
        duration_sec=payload.duration_sec,
        completed=payload.completed,
    )
    await db.commit()
    await db.refresh(rec)

    today_done = (
        await db.execute(
            select(FocusSession.step_index).where(
                FocusSession.user_id == current_user.id,
                FocusSession.session_date == today,
                FocusSession.completed.is_(True),
            )
        )
    ).scalars().all()

    return SessionSubmitResponse(
        session=SessionOut.model_validate(rec),
        streak_count=profile.streak_count,
        current_level=profile.current_level,
        completed_today=sorted(set(today_done)),
    )


@router.get("/analytics/summary", response_model=AnalyticsSummaryResponse)
async def get_analytics_summary(
    days: int = Query(default=7, ge=1, le=90),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> AnalyticsSummaryResponse:
    since = datetime.now(timezone.utc).date() - timedelta(days=days)
    profile = await _get_or_create_profile(db, current_user.id)
    sessions = (
        await db.execute(
            select(FocusSession).where(
                FocusSession.user_id == current_user.id,
                FocusSession.session_date >= since,
            )
        )
    ).scalars().all()

    total_sec = sum(s.duration_sec for s in sessions)
    wpms = [s.wpm for s in sessions if s.wpm is not None]
    recalls = [s.recall_correct for s in sessions if s.recall_correct is not None]

    return AnalyticsSummaryResponse(
        days_analyzed=days,
        total_sessions=len(sessions),
        total_focus_minutes=round(total_sec / 60, 1),
        avg_wpm=round(sum(wpms) / len(wpms)) if wpms else None,
        recall_accuracy_pct=(
            round((sum(1 for r in recalls if r) / len(recalls)) * 100, 1) if recalls else None
        ),
        streak_count=profile.streak_count,
        current_level=profile.current_level,
    )


@router.get("/settings", response_model=UserSettingsSchema)
async def get_settings(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> UserSettingsSchema:
    st = await _get_or_create_settings(db, current_user.id)
    await db.commit()
    return UserSettingsSchema.model_validate(st)


@router.put("/settings", response_model=UserSettingsSchema)
async def update_settings(
    payload: UserSettingsSchema,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> UserSettingsSchema:
    st = await _get_or_create_settings(db, current_user.id)
    st.theme = payload.theme
    st.lang = payload.lang
    st.reduced_motion = payload.reduced_motion
    st.ambient_sound = payload.ambient_sound
    st.font_scale = payload.font_scale
    await db.commit()
    return UserSettingsSchema.model_validate(st)
