import { beforeEach, describe, expect, it } from "vitest";
import { LadderAdapter, loadPreferences, savePreferences } from "../services/repository";

describe("LadderAdapter (Offline-First Mode)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("builds a 7-step ladder with step 1 active and steps 2..7 locked", async () => {
    const adapter = new LadderAdapter("");
    const ladder = await adapter.getTodayLadder("tr", false);

    expect(adapter.isOnlineBackend).toBe(false);
    expect(ladder.total_steps).toBe(7);
    expect(ladder.completed_count).toBe(0);
    expect(ladder.steps[0].status).toBe("active");
    expect(ladder.steps[1].status).toBe("locked");
    expect(ladder.steps[0].content?.slug).toBe("attention-muscle-01");
  });

  it("unlocks all steps when previewMode is enabled", async () => {
    const adapter = new LadderAdapter("");
    const ladder = await adapter.getTodayLadder("en", true);

    expect(ladder.steps.every((s) => s.status === "active")).toBe(true);
    expect(ladder.steps[0].title).toBe("One Sentence");
  });

  it("persists completed sessions, computes WPM, updates streak and analytics, and exports JSON", async () => {
    const adapter = new LadderAdapter("");
    await adapter.submitSession({
      step_index: 1,
      step_type: "read",
      content_id: 1,
      duration_sec: 16,
      word_count: 16,
      recall_correct: true,
      completed: true,
    });

    const ladder = await adapter.getTodayLadder("tr", false);
    expect(ladder.completed_count).toBe(1);
    expect(ladder.streak_count).toBe(1);
    expect(ladder.avg_wpm).toBe(60);
    expect(ladder.steps[0].status).toBe("completed");
    expect(ladder.steps[1].status).toBe("active");

    const analytics = await adapter.getAnalyticsSummary(7);
    expect(analytics.total_sessions).toBe(1);
    expect(analytics.recall_accuracy_pct).toBe(100);

    const exported = JSON.parse(await adapter.exportAllData());
    expect(exported.mode).toBe("offline-local");
    expect(exported.state.sessions).toHaveLength(1);

    adapter.resetTodayLocal();
    const afterReset = await adapter.getTodayLadder("tr", false);
    expect(afterReset.completed_count).toBe(0);

    await adapter.clearAllData();
    const afterClear = await adapter.getAnalyticsSummary(7);
    expect(afterClear.total_sessions).toBe(0);
  });

  it("loads and saves user preferences cleanly", () => {
    const defaults = loadPreferences();
    expect(defaults.theme).toBe("obsidian");
    savePreferences({ ...defaults, theme: "paper", lang: "en" });
    const reloaded = loadPreferences();
    expect(reloaded.theme).toBe("paper");
    expect(reloaded.lang).toBe("en");
  });
});
