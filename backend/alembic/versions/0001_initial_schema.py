"""Initial Odak Merdiveni schema (5 core tables).

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-01 00:00:00.000000
"""

from alembic import op
import sqlalchemy as sa

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=True),
        sa.Column("password_hash", sa.String(length=255), nullable=True),
        sa.Column("device_fingerprint_hash", sa.String(length=64), nullable=True),
        sa.Column("is_anonymous", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("timezone_name", sa.String(length=64), nullable=False, server_default="Europe/Istanbul"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_index("ix_users_device_fingerprint_hash", "users", ["device_fingerprint_hash"], unique=False)

    op.create_table(
        "contents",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("slug", sa.String(length=80), nullable=False),
        sa.Column("step_level", sa.Integer(), nullable=False),
        sa.Column("difficulty_tier", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("lang", sa.String(length=5), nullable=False, server_default="tr"),
        sa.Column("title", sa.String(length=160), nullable=False),
        sa.Column("subtitle", sa.String(length=200), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("word_count", sa.Integer(), nullable=False),
        sa.Column("readability_score", sa.Float(), nullable=False),
        sa.Column("question", sa.Text(), nullable=False),
        sa.Column("options_json", sa.JSON(), nullable=False),
        sa.Column("correct_index", sa.Integer(), nullable=False),
        sa.Column("source_citation", sa.String(length=240), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug", "lang", name="uq_content_slug_lang"),
    )
    op.create_index("ix_contents_slug", "contents", ["slug"], unique=False)
    op.create_index("ix_contents_step_level", "contents", ["step_level"], unique=False)
    op.create_index("ix_contents_lang", "contents", ["lang"], unique=False)

    op.create_table(
        "adaptive_profiles",
        sa.Column("user_id", sa.String(length=36), nullable=False),
        sa.Column("current_level", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("recommended_read_sec", sa.Integer(), nullable=False, server_default="60"),
        sa.Column("streak_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("streak_freeze_left", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("last_active_date", sa.Date(), nullable=True),
        sa.Column("total_focus_sec", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("user_id"),
    )

    op.create_table(
        "user_settings",
        sa.Column("user_id", sa.String(length=36), nullable=False),
        sa.Column("theme", sa.String(length=16), nullable=False, server_default="obsidian"),
        sa.Column("lang", sa.String(length=5), nullable=False, server_default="tr"),
        sa.Column("reduced_motion", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("ambient_sound", sa.String(length=16), nullable=False, server_default="silent"),
        sa.Column("font_scale", sa.String(length=16), nullable=False, server_default="normal"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("user_id"),
    )

    op.create_table(
        "focus_sessions",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=False),
        sa.Column("step_index", sa.Integer(), nullable=False),
        sa.Column("step_type", sa.String(length=16), nullable=False),
        sa.Column("content_id", sa.Integer(), nullable=True),
        sa.Column("duration_sec", sa.Integer(), nullable=False),
        sa.Column("wpm", sa.Integer(), nullable=True),
        sa.Column("recall_correct", sa.Boolean(), nullable=True),
        sa.Column("completed", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("session_date", sa.Date(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["content_id"], ["contents.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_focus_sessions_user_id", "focus_sessions", ["user_id"], unique=False)
    op.create_index("ix_focus_sessions_session_date", "focus_sessions", ["session_date"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_focus_sessions_session_date", table_name="focus_sessions")
    op.drop_index("ix_focus_sessions_user_id", table_name="focus_sessions")
    op.drop_table("focus_sessions")
    op.drop_table("user_settings")
    op.drop_table("adaptive_profiles")
    op.drop_index("ix_contents_lang", table_name="contents")
    op.drop_index("ix_contents_step_level", table_name="contents")
    op.drop_index("ix_contents_slug", table_name="contents")
    op.drop_table("contents")
    op.drop_index("ix_users_device_fingerprint_hash", table_name="users")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
