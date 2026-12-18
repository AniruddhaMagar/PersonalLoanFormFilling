import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { PrivacyPolicy } from "./PrivacyPolicy";
import { Terms } from "./Terms";

describe("Official Legal Pages", () => {
  it("renders complete official Privacy Policy at /privacy-policy", () => {
    render(
      <MemoryRouter initialEntries={["/privacy-policy"]}>
        <Routes>
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Privacy Policy", level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Effective & Last Updated: December 4, 2026/i)).toBeInTheDocument();
    expect(screen.getByText(/1\. Scope & Commitment/i)).toBeInTheDocument();
    expect(screen.getByText(/8\. Cookies & Tracking/i)).toBeInTheDocument();
    expect(screen.getByText(/Contact Information/i)).toBeInTheDocument();
  });

  it("renders complete official Terms & Conditions at both /terms and /terms-and-conditions", () => {
    for (const path of ["/terms", "/terms-and-conditions"]) {
      const { unmount } = render(
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/terms" element={<Terms />} />
            <Route path="/terms-and-conditions" element={<Terms />} />
          </Routes>
        </MemoryRouter>
      );

      expect(
        screen.getByRole("heading", { name: "Terms & Conditions", level: 1 })
      ).toBeInTheDocument();
      expect(screen.getByText(/Effective & Last Updated: December 4, 2026/i)).toBeInTheDocument();
      expect(screen.getByText(/1\. Acceptance of Terms/i)).toBeInTheDocument();
      expect(screen.getByText(/10\. Governing Law & Jurisdiction/i)).toBeInTheDocument();
      expect(screen.getByText(/Pune, Maharashtra, India/i)).toBeInTheDocument();
      unmount();
    }
  });
});
