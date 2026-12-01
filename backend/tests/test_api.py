from datetime import date, timedelta
import os

os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./test_odak.db"

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.db.seed import seed_initial_contents
from app.db.session import AsyncSessionLocal, Base, engine
from app.main import app
from app.models.entities import AdaptiveProfile, User
from app.services.adaptive import (
    compute_atesman_readability,
    compute_wpm,
    update_profile_after_session,
)


@pytest_asyncio.fixture(autouse=True)
async def setup_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as db:
        await seed_initial_contents(db)
    yield
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()
    if os.path.exists("test_odak.db"):
        os.remove("test_odak.db")


def test_atesman_and_wpm_helpers():
    score = compute_atesman_readability(
        "Dikkat bir kas gibidir. Her gün düzenli çalıştırıldığında güçlenir."
    )
    assert 0.0 <= score <= 100.0
    assert compute_atesman_readability("") == 75.0
    assert compute_wpm(60, 20) == 180
    assert compute_wpm(60, 2) is None
    assert compute_wpm(10000, 10) == 600
    assert compute_wpm(1, 100) == 30


@pytest.mark.asyncio
async def test_health_readiness_and_security_headers():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        root = await client.get("/")
        assert root.status_code == 200
        assert root.json()["docs"] == "/docs"
        assert "x-request-id" in root.headers
        assert "x-process-time-ms" in root.headers

        h = await client.get("/health")
        assert h.status_code == 200
        assert h.json()["status"] == "ok"
        assert h.headers["x-content-type-options"] == "nosniff"
        assert h.headers["x-frame-options"] == "DENY"

        ready = await client.get("/health/ready")
        assert ready.status_code == 200
        assert ready.json()["database"] == "connected"


@pytest.mark.asyncio
async def test_full_anonymous_flow_and_kvkk_delete():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Anonymous auth
        auth_res = await client.post("/api/v1/auth/anonymous", json={"device_id": "device-test-123456"})
        assert auth_res.status_code == 200
        token = auth_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Get today's ladder (TR & EN)
        ladder_res = await client.get("/api/v1/ladder/today?lang=tr", headers=headers)
        assert ladder_res.status_code == 200
        data = ladder_res.json()
        assert data["total_steps"] == 7
        assert data["steps"][0]["status"] == "active"
        assert data["steps"][1]["status"] == "locked"
        first_content_id = data["steps"][0]["content"]["id"]

        en_res = await client.get("/api/v1/ladder/today?lang=en", headers=headers)
        assert en_res.status_code == 200
        assert en_res.json()["steps"][0]["title"] == "One Sentence"

        # 3. Submit completed reading session
        sub_res = await client.post(
            "/api/v1/sessions",
            headers=headers,
            json={
                "step_index": 1,
                "step_type": "read",
                "content_id": first_content_id,
                "duration_sec": 18,
                "word_count": 20,
                "recall_correct": True,
                "completed": True,
            },
        )
        assert sub_res.status_code == 200
        assert sub_res.json()["streak_count"] == 1
        assert 1 in sub_res.json()["completed_today"]

        # 4. Analytics summary
        ana_res = await client.get("/api/v1/analytics/summary", headers=headers)
        assert ana_res.status_code == 200
        assert ana_res.json()["total_sessions"] == 1
        assert ana_res.json()["recall_accuracy_pct"] == 100.0

        # 5. Settings sync
        put_st = await client.put(
            "/api/v1/settings",
            headers=headers,
            json={
                "theme": "paper",
                "lang": "en",
                "reduced_motion": True,
                "ambient_sound": "pink",
                "font_scale": "large",
            },
        )
        assert put_st.status_code == 200
        assert put_st.json()["theme"] == "paper"
        get_st = await client.get("/api/v1/settings", headers=headers)
        assert get_st.status_code == 200
        assert get_st.json()["ambient_sound"] == "pink"

        # 6. Upgrade anonymous account & login
        up_res = await client.post(
            "/api/v1/auth/upgrade",
            headers=headers,
            json={"email": "odak@example.com", "password": "strong-password-123"},
        )
        assert up_res.status_code == 200
        assert up_res.json()["is_anonymous"] is False

        login_res = await client.post(
            "/api/v1/auth/login",
            json={"email": "odak@example.com", "password": "strong-password-123"},
        )
        assert login_res.status_code == 200
        headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

        # 7. KVKK Export & Permanent Delete
        exp_res = await client.get("/api/v1/privacy/export", headers=headers)
        assert exp_res.status_code == 200
        assert len(exp_res.json()["sessions"]) == 1
        assert exp_res.json()["email"] == "odak@example.com"

        del_res = await client.delete("/api/v1/privacy/account", headers=headers)
        assert del_res.status_code == 204

        # Token must no longer work after permanent account deletion
        after_del = await client.get("/api/v1/ladder/today", headers=headers)
        assert after_del.status_code == 401


@pytest.mark.asyncio
async def test_auth_error_cases_and_validation():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        assert (await client.get("/api/v1/ladder/today")).status_code == 401
        assert (
            await client.get(
                "/api/v1/ladder/today", headers={"Authorization": "Bearer invalid.jwt.token"}
            )
        ).status_code == 401

        # Create user A and upgrade
        u1 = await client.post("/api/v1/auth/anonymous", json={"device_id": "device-alpha-1111"})
        h1 = {"Authorization": f"Bearer {u1.json()['access_token']}"}
        assert (
            await client.post(
                "/api/v1/auth/upgrade",
                headers=h1,
                json={"email": "dup@example.com", "password": "password-1234"},
            )
        ).status_code == 200

        # Wrong password login -> 401
        bad_login = await client.post(
            "/api/v1/auth/login",
            json={"email": "dup@example.com", "password": "wrong-password"},
        )
        assert bad_login.status_code == 401

        # User B trying duplicate email -> 409
        u2 = await client.post("/api/v1/auth/anonymous", json={"device_id": "device-beta-2222"})
        h2 = {"Authorization": f"Bearer {u2.json()['access_token']}"}
        dup_res = await client.post(
            "/api/v1/auth/upgrade",
            headers=h2,
            json={"email": "dup@example.com", "password": "password-5678"},
        )
        assert dup_res.status_code == 409

        # Invalid lang query -> 422
        assert (await client.get("/api/v1/ladder/today?lang=de", headers=h1)).status_code == 422


@pytest.mark.asyncio
async def test_adaptive_level_progression_and_tier2_content():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        auth_res = await client.post("/api/v1/auth/anonymous", json={"device_id": "device-adaptive-999"})
        headers = {"Authorization": f"Bearer {auth_res.json()['access_token']}"}

        ladder1 = (await client.get("/api/v1/ladder/today?lang=tr", headers=headers)).json()
        assert ladder1["current_level"] == 1
        assert ladder1["steps"][0]["content"]["slug"] == "attention-muscle-01"

        # Complete 4 reading sessions with 100% recall accuracy -> level upgrades to 2
        for step_idx in range(1, 5):
            res = await client.post(
                "/api/v1/sessions",
                headers=headers,
                json={
                    "step_index": step_idx,
                    "step_type": "read",
                    "duration_sec": 30,
                    "word_count": 60,
                    "recall_correct": True,
                    "completed": True,
                },
            )
            assert res.status_code == 200

        ladder2 = (await client.get("/api/v1/ladder/today?lang=tr", headers=headers)).json()
        assert ladder2["current_level"] == 2
        assert ladder2["steps"][0]["content"]["slug"] == "cognitive-fluency-01-t2"


@pytest.mark.asyncio
async def test_streak_freeze_protection():
    async with AsyncSessionLocal() as db:
        user = User(device_fingerprint_hash="freeze-test-hash", is_anonymous=True)
        db.add(user)
        await db.flush()
        profile = AdaptiveProfile(
            user_id=user.id,
            streak_count=5,
            streak_freeze_left=1,
            last_active_date=date(2026, 11, 29),
        )
        db.add(profile)
        await db.flush()

        # 2-day gap consumes freeze and preserves streak
        await update_profile_after_session(
            db=db,
            profile=profile,
            session_date=date(2026, 12, 1),
            duration_sec=60,
            completed=True,
        )
        assert profile.streak_count == 6
        assert profile.streak_freeze_left == 0

        # Another 2-day gap with 0 freeze resets streak to 1
        await update_profile_after_session(
            db=db,
            profile=profile,
            session_date=date(2026, 12, 1) + timedelta(days=2),
            duration_sec=60,
            completed=True,
        )
        assert profile.streak_count == 1
