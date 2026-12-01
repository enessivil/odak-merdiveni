import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import { savePreferences } from "../services/repository";

describe("Odak Merdiveni App Flow", () => {
  beforeEach(() => {
    localStorage.clear();
    // Explicitly start in Turkish so tests are deterministic regardless of OS locale
    savePreferences({
      theme: "obsidian",
      lang: "tr",
      reduced_motion: false,
      ambient_sound: "silent",
      ambient_volume: 0.35,
      font_scale: "normal",
      preview_mode: false,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("enforces calm reading threshold, supports live mid-stage TR/EN toggle, and records honest first-try recall", async () => {
    render(<App />);

    // Initial Turkish AMOLED homepage
    expect(await screen.findByRole("heading", { name: "Bir Cümle" })).toBeInTheDocument();
    expect(document.documentElement.getAttribute("data-theme")).toBe("obsidian");

    // Toggle theme to Warm Archival Paper
    fireEvent.click(screen.getByRole("button", { name: "Gündüz Kâğıdı" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("paper");

    // Enter Step 01 Reading Sanctuary
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole("button", { name: /Seansı Başlat/i }));
    expect(screen.getByText(/Dikkat bir kas gibidir/i)).toBeInTheDocument();

    // Button is initially guarded by calm pace threshold (3s for 16 words)
    const proceedBtn = screen.getByRole("button", { name: /Sakin okuma eşiği/i });
    expect(proceedBtn).toBeDisabled();

    // Toggle language LIVE mid-reading -> passage immediately updates to English!
    fireEvent.click(screen.getByRole("button", { name: /Switch to English/i }));
    vi.useRealTimers();
    expect(await screen.findByText(/Attention behaves like a muscle/i)).toBeInTheDocument();

    // Toggle back to Turkish and unlock Preview Mode to proceed immediately
    fireEvent.click(screen.getByRole("button", { name: /Türkçeye geç/i }));
    expect(await screen.findByText(/Dikkat bir kas gibidir/i)).toBeInTheDocument();

    // Wait 3.2s or enable Preview Mode to test recall wrong -> reread -> correct flow
    fireEvent.click(screen.getByRole("button", { name: "Ayarlar" }));
    fireEvent.click(screen.getByLabelText(/Önizleme Modu/i));
    fireEvent.click(screen.getByRole("button", { name: /Kapat/i }));

    fireEvent.click(screen.getByRole("button", { name: /Okudum, Hatırlama Sorusuna Geç/i }));
    expect(
      await screen.findByRole("heading", { name: /dikkat temel olarak neye benzetiliyor/i })
    ).toBeInTheDocument();

    // Pick WRONG option [1] first -> non-punitive feedback -> reread -> pick RIGHT option [2]
    fireEvent.click(screen.getByRole("radio", { name: /Bir ışığa/i }));
    expect(await screen.findByText(/Metne sakin bir gözle geri dönüp/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Metni Tekrar Oku/i }));

    fireEvent.click(screen.getByRole("button", { name: /Okudum, Hatırlama Sorusuna Geç/i }));
    fireEvent.click(screen.getByRole("radio", { name: /güçlenen bir kasa/i }));
    expect(await screen.findByText(/Doğru kavrama/i)).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Sonraki Basamağa Geç/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Bir Paragraf" })).toBeInTheDocument();
    });

    // Verify first-try recall accuracy recorded 0% (honest, not fake 100%)
    fireEvent.click(screen.getByRole("button", { name: "Ayarlar" }));
    expect(await screen.findByText("0%")).toBeInTheDocument();
  });
});
