import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router-dom";
import { ThankYouPage } from "./ThankYouPage";

describe("ThankYouPage", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it("shows fallback when visited without a confirmation token", async () => {
    render(
      <MemoryRouter>
        <ThankYouPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Enquiry not confirmed/i)).toBeInTheDocument();
    });
  });

  it("fetches confirmation details and displays firstName and transactionId", async () => {
    sessionStorage.setItem("pl_confirmation_token", "valid-conf-token");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ firstName: "Anita", transactionId: "PL-ABC123" }),
      })
    );

    render(
      <MemoryRouter>
        <ThankYouPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Thank You, Anita!/i)).toBeInTheDocument();
      expect(screen.getByText(/Reference: PL-ABC123/i)).toBeInTheDocument();
    });
  });

  it("prefers location.state.confirmationToken over sessionStorage and supports retry on temporary error", async () => {
    sessionStorage.setItem("pl_confirmation_token", "stale-storage-token");
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ firstName: "Anita", transactionId: "PL-FRESH" }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter
        initialEntries={[{ pathname: "/thank-you", state: { confirmationToken: "fresh-route-token" } }]}
      >
        <ThankYouPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Unable to load confirmation/i)).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/leads/confirmation"),
      expect.objectContaining({
        headers: { "X-Confirmation-Token": "fresh-route-token" },
      })
    );

    screen.getByRole("button", { name: /Try again/i }).click();

    await waitFor(() => {
      expect(screen.getByText(/Thank You, Anita!/i)).toBeInTheDocument();
      expect(screen.getByText(/Reference: PL-FRESH/i)).toBeInTheDocument();
    });
  });
});
