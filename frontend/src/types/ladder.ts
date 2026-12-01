export type ThemeMode = "obsidian" | "paper";
export type LangCode = "tr" | "en";
export type AmbientMode = "silent" | "pink" | "brown";
export type FontScale = "normal" | "large";
export type StepType = "read" | "med" | "eye";
export type StepStatus = "completed" | "active" | "locked";

export interface ReadingContent {
  id: number;
  slug: string;
  step_level: number;
  difficulty_tier?: number;
  lang: LangCode;
  title: string;
  subtitle: string;
  body: string;
  word_count: number;
  readability_score: number;
  question: string;
  options_json: string[];
  correct_index: number;
  source_citation: string;
}

export interface LadderStep {
  step_index: number;
  step_type: StepType;
  title: string;
  subtitle: string;
  duration_sec: number;
  status: StepStatus;
  content: ReadingContent | null;
}

export interface TodayLadder {
  today: string;
  streak_count: number;
  streak_freeze_left: number;
  current_level: number;
  completed_count: number;
  total_steps: number;
  avg_wpm: number | null;
  steps: LadderStep[];
}

export interface SessionSubmission {
  step_index: number;
  step_type: StepType;
  content_id: number | null;
  duration_sec: number;
  word_count?: number;
  recall_correct?: boolean;
  completed: boolean;
}

export interface AnalyticsSummary {
  days_analyzed: number;
  total_sessions: number;
  total_focus_minutes: number;
  avg_wpm: number | null;
  recall_accuracy_pct: number | null;
  streak_count: number;
  current_level: number;
  recent_days?: Array<{ date: string; label: string; done_count: number }>;
}

export interface UserPreferences {
  theme: ThemeMode;
  lang: LangCode;
  reduced_motion: boolean;
  ambient_sound: AmbientMode;
  ambient_volume: number;
  font_scale: FontScale;
  preview_mode: boolean;
}
