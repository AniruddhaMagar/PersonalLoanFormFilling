import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router-dom";
import { EnquiryForm } from "./index";

describe("EnquiryForm with Cloudflare Turnstile", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
    window.turnstile = {
      render: (_el, opts) => {
        setTimeout(() => opts.callback?.("mock-turnstile-token"), 0);
        return "widget-1";
      },
      reset: vi.fn(),
      remove: vi.fn(),
    };
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    delete window.turnstile;
  });

  it("renders without SMS OTP UI and submits valid enquiry with Turnstile token", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        leadId: "PL-12345",
        confirmationToken: "conf-token-123",
        redirectUrl: "/thank-you",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const onSuccess = vi.fn();
    render(
      <MemoryRouter>
        <EnquiryForm onSubmitSuccess={onSuccess} />
      </MemoryRouter>
    );

    expect(screen.queryByText(/Send OTP/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full name/i), {
      target: { value: "Anita Rao" },
    });
    fireEvent.change(screen.getByLabelText(/Mobile number/i), {
      target: { value: "9876543210" },
    });
    fireEvent.click(screen.getByRole("radio", { name: /Salaried/i }));
    fireEvent.change(screen.getByLabelText(/Net monthly income/i), {
      target: { value: "45000" },
    });
    fireEvent.change(screen.getByLabelText(/City/i), {
      target: { value: "Pune" },
    });
    fireEvent.click(screen.getByRole("checkbox"));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Check Now/i })).toBeEnabled();
    });

    fireEvent.click(screen.getByRole("button", { name: /Check Now/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(onSuccess).toHaveBeenCalledWith("Anita", "conf-token-123");
    });
  });

  it("preserves entered form data and resets Turnstile on submission error", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: "Verification expired." }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <EnquiryForm onSubmitSuccess={vi.fn()} />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Full name/i), {
      target: { value: "Anita Rao" },
    });
    fireEvent.change(screen.getByLabelText(/Mobile number/i), {
      target: { value: "9876543210" },
    });
    fireEvent.click(screen.getByRole("radio", { name: /Salaried/i }));
    fireEvent.change(screen.getByLabelText(/Net monthly income/i), {
      target: { value: "45000" },
    });
    fireEvent.change(screen.getByLabelText(/City/i), {
      target: { value: "Pune" },
    });
    fireEvent.click(screen.getByRole("checkbox"));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Check Now/i })).toBeEnabled();
    });

    fireEvent.click(screen.getByRole("button", { name: /Check Now/i }));

    await waitFor(() => {
      expect(screen.getByText(/We couldn’t submit your enquiry/i)).toBeInTheDocument();
      expect(window.turnstile?.reset).toHaveBeenCalled();
    });
    expect(screen.getByLabelText(/Full name/i)).toHaveValue("Anita Rao");
  });
});
