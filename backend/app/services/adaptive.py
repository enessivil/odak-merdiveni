from datetime import date, timedelta
import re

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import AdaptiveProfile, FocusSession

TURKISH_VOWELS = set("aeıioöuüAEIİOÖUÜ")


def compute_atesman_readability(text: str) -> float:
    """Ateşman (1997) Turkish readability index (0-100, higher = easier)."""
    words = [w for w in re.findall(r"[A-Za-zÇĞİÖŞÜçğıöşü]+", text) if w]
    sentences = [s for s in re.split(r"[.!?]+", text) if s.strip()]
    if not words or not sentences:
        return 75.0
    syllables = sum(max(1, sum(1 for ch in w if ch in TURKISH_VOWELS)) for w in words)
    avg_word_len = syllables / len(words)
    avg_sent_len = len(words) / len(sentences)
    score = 198.825 - 40.175 * avg_word_len - 2.610 * avg_sent_len
    return round(max(0.0, min(100.0, score)), 1)


def compute_wpm(word_count: int | None, duration_sec: int) -> int | None:
    if not word_count or duration_sec < 3:
        return None
    wpm = round((word_count / duration_sec) * 60)
    return max(30, min(600, wpm))


async def update_profile_after_session(
    db: AsyncSession,
    profile: AdaptiveProfile,
    session_date: date,
    duration_sec: int,
    completed: bool,
) -> AdaptiveProfile:
    """Updates streak (with gentle freeze protection) and adaptive difficulty tier."""
    profile.total_focus_sec += max(0, duration_sec)

    if completed:
        if profile.last_active_date is None:
            profile.streak_count = 1
            profile.last_active_date = session_date
        elif profile.last_active_date == session_date:
            pass
        elif profile.last_active_date == session_date - timedelta(days=1):
            profile.streak_count += 1
            profile.last_active_date = session_date
        elif (
            profile.last_active_date == session_date - timedelta(days=2)
            and profile.streak_freeze_left > 0
        ):
            profile.streak_freeze_left -= 1
            profile.streak_count += 1
            profile.last_active_date = session_date
        else:
            profile.streak_count = 1
            profile.last_active_date = session_date

    # Evaluate trailing 7-day recall accuracy to gently adapt difficulty tier (1..3)
    since = session_date - timedelta(days=7)
    stmt = select(FocusSession).where(
        FocusSession.user_id == profile.user_id,
        FocusSession.session_date >= since,
        FocusSession.step_type == "read",
        FocusSession.recall_correct.is_not(None),
    )
    recent_reads = (await db.execute(stmt)).scalars().all()

    if len(recent_reads) >= 4:
        accuracy = sum(1 for r in recent_reads if r.recall_correct) / len(recent_reads)
        if accuracy >= 0.85 and profile.current_level < 3:
            profile.current_level += 1
        elif accuracy < 0.50 and profile.current_level > 1:
            profile.current_level -= 1

    return profile
