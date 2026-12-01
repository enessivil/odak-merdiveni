from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.entities import AdaptiveProfile, FocusSession, User, UserSettings
from app.schemas.schemas import PrivacyExportResponse, SessionOut, UserSettingsSchema

router = APIRouter(prefix="/privacy", tags=["KVKK & Privacy"])


@router.get("/export", response_model=PrivacyExportResponse)
async def export_user_data(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PrivacyExportResponse:
    profile = (
        await db.execute(select(AdaptiveProfile).where(AdaptiveProfile.user_id == current_user.id))
    ).scalar_one_or_none()
    st = (
        await db.execute(select(UserSettings).where(UserSettings.user_id == current_user.id))
    ).scalar_one_or_none()
    sessions = (
        await db.execute(
            select(FocusSession)
            .where(FocusSession.user_id == current_user.id)
            .order_by(FocusSession.created_at.desc())
        )
    ).scalars().all()

    return PrivacyExportResponse(
        exported_at=datetime.now(timezone.utc),
        user_id=current_user.id,
        email=current_user.email,
        is_anonymous=current_user.is_anonymous,
        settings=UserSettingsSchema.model_validate(st) if st else UserSettingsSchema(),
        profile={
            "current_level": profile.current_level if profile else 1,
            "streak_count": profile.streak_count if profile else 0,
            "total_focus_sec": profile.total_focus_sec if profile else 0,
        },
        sessions=[SessionOut.model_validate(s) for s in sessions],
    )


@router.delete("/account", status_code=status.HTTP_204_NO_CONTENT)
async def delete_account(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Response:
    await db.delete(current_user)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
