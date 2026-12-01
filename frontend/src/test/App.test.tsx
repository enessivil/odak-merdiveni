import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";

describe("Odak Merdiveni App Flow", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders homepage, toggles language & theme, and completes step 01 end-to-end", async () => {
    render(<App />);

    // Initial Turkish AMOLED homepage
    expect(await screen.findByRole("heading", { name: "Bir Cümle" })).toBeInTheDocument();
    expect(document.documentElement.getAttribute("data-theme")).toBe("obsidian");

    // Toggle theme to Warm Archival Paper
    fireEvent.click(screen.getByRole("button", { name: "Gündüz Kâğıdı" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("paper");

    // Toggle language to English and back to Turkish
    fireEvent.click(screen.getByRole("button", { name: "TR / en" }));
    expect(await screen.findByRole("heading", { name: "One Sentence" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "tr / EN" }));
    expect(await screen.findByRole("heading", { name: "Bir Cümle" })).toBeInTheDocument();

    // Start Step 01 reading sanctuary
    fireEvent.click(screen.getByRole("button", { name: /Seansı Başlat/i }));
    expect(await screen.findByText(/Dikkat bir kas gibidir/i)).toBeInTheDocument();

    // Proceed to recall check
    fireEvent.click(screen.getByRole("button", { name: /Okudum, Hatırlama Sorusuna Geç/i }));
    expect(
      await screen.findByRole("heading", { name: /dikkat temel olarak neye benzetiliyor/i })
    ).toBeInTheDocument();

    // Pick correct option [2]
    fireEvent.click(screen.getByRole("radio", { name: /güçlenen bir kasa/i }));
    expect(await screen.findByText(/Doğru kavrama/i)).toBeInTheDocument();

    // Advance to Step 02
    fireEvent.click(screen.getByRole("button", { name: /Sonraki Basamağa Geç/i }));
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Bir Paragraf" })).toBeInTheDocument();
    });
  });
});
