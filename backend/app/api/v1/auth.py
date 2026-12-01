from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.security import create_access_token, hash_device_id, hash_password, verify_password
from app.db.session import get_db
from app.models.entities import AdaptiveProfile, User, UserSettings
from app.schemas.schemas import (
    AnonymousAuthRequest,
    AuthTokenResponse,
    LoginRequest,
    UpgradeAccountRequest,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/anonymous", response_model=AuthTokenResponse)
async def anonymous_auth(
    payload: AnonymousAuthRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    device_hash = hash_device_id(payload.device_id)
    stmt = select(User).where(User.device_fingerprint_hash == device_hash)
    user = (await db.execute(stmt)).scalar_one_or_none()

    if not user:
        user = User(
            device_fingerprint_hash=device_hash,
            is_anonymous=True,
            timezone_name=payload.timezone_name,
        )
        db.add(user)
        await db.flush()
        db.add(AdaptiveProfile(user_id=user.id))
        db.add(UserSettings(user_id=user.id))
        await db.commit()
        await db.refresh(user)

    token = create_access_token(subject=user.id, extra={"anon": user.is_anonymous})
    return AuthTokenResponse(access_token=token, user_id=user.id, is_anonymous=user.is_anonymous)


@router.post("/upgrade", response_model=AuthTokenResponse)
async def upgrade_account(
    payload: UpgradeAccountRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    existing = (
        await db.execute(select(User).where(User.email == payload.email))
    ).scalar_one_or_none()
    if existing and existing.id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered.",
        )

    current_user.email = payload.email
    current_user.password_hash = hash_password(payload.password)
    current_user.is_anonymous = False
    await db.commit()

    token = create_access_token(subject=current_user.id, extra={"anon": False})
    return AuthTokenResponse(access_token=token, user_id=current_user.id, is_anonymous=False)


@router.post("/login", response_model=AuthTokenResponse)
async def login(
    payload: LoginRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthTokenResponse:
    user = (
        await db.execute(select(User).where(User.email == payload.email))
    ).scalar_one_or_none()
    if not user or not user.password_hash or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials.",
        )

    token = create_access_token(subject=user.id, extra={"anon": False})
    return AuthTokenResponse(access_token=token, user_id=user.id, is_anonymous=False)
