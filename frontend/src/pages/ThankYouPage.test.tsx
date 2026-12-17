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
});
