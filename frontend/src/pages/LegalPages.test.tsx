import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Footer } from "@/components/Footer";
import { ConsentCheckbox } from "@/components/EnquiryForm/ConsentCheckbox";
import { PrivacyPolicy } from "./PrivacyPolicy";
import { Terms } from "./Terms";

const PRIVACY_URL = "https://dynamicfs.co.in/privacy-policy";
const TERMS_URL = "https://dynamicfs.co.in/terms-and-conditions";

describe("Legal policy links and local route redirects", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("links footer Privacy Policy and Terms to the main DFS website", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const privacyLink = screen.getByRole("link", { name: "Privacy Policy" });
    const termsLink = screen.getByRole("link", { name: "Terms" });

    expect(privacyLink).toHaveAttribute("href", PRIVACY_URL);
    expect(privacyLink).toHaveAttribute("target", "_blank");
    expect(privacyLink).toHaveAttribute("rel", "noopener noreferrer");

    expect(termsLink).toHaveAttribute("href", TERMS_URL);
    expect(termsLink).toHaveAttribute("target", "_blank");
    expect(termsLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("links consent checkbox Privacy Policy and Terms to the main DFS website without changing wording", () => {
    render(<ConsentCheckbox checked={false} onChange={() => {}} />);

    expect(
      screen.getByText(/I agree to be contacted by Dynamic Financial Services by call, SMS, WhatsApp and email, and accept the/i)
    ).toBeInTheDocument();

    const privacyLink = screen.getByRole("link", { name: "Privacy Policy" });
    const termsLink = screen.getByRole("link", { name: "Terms" });

    expect(privacyLink).toHaveAttribute("href", PRIVACY_URL);
    expect(privacyLink).toHaveAttribute("target", "_blank");
    expect(privacyLink).toHaveAttribute("rel", "noopener noreferrer");

    expect(termsLink).toHaveAttribute("href", TERMS_URL);
    expect(termsLink).toHaveAttribute("target", "_blank");
    expect(termsLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("redirects /privacy-policy to the main DFS Privacy Policy URL", () => {
    const replaceSpy = vi.fn();
    vi.stubGlobal("location", { ...window.location, replace: replaceSpy });

    render(
      <MemoryRouter initialEntries={["/privacy-policy"]}>
        <Routes>
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        </Routes>
      </MemoryRouter>
    );

    expect(replaceSpy).toHaveBeenCalledWith(PRIVACY_URL);
    expect(
      screen.getByRole("link", { name: /click here if you are not redirected/i })
    ).toHaveAttribute("href", PRIVACY_URL);

    vi.unstubAllGlobals();
  });

  it("redirects /terms and /terms-and-conditions to the main DFS Terms & Conditions URL", () => {
    const replaceSpy = vi.fn();
    vi.stubGlobal("location", { ...window.location, replace: replaceSpy });

    for (const path of ["/terms", "/terms-and-conditions"]) {
      replaceSpy.mockClear();
      const { unmount } = render(
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/terms" element={<Terms />} />
            <Route path="/terms-and-conditions" element={<Terms />} />
          </Routes>
        </MemoryRouter>
      );

      expect(replaceSpy).toHaveBeenCalledWith(TERMS_URL);
      expect(
        screen.getByRole("link", { name: /click here if you are not redirected/i })
      ).toHaveAttribute("href", TERMS_URL);
      unmount();
    }

    vi.unstubAllGlobals();
  });
});
