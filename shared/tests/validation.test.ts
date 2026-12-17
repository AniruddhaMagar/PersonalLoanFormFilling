import { describe, it, expect } from "vitest";
import {
  DEFAULT_CLIENT_CONFIG,
  createClientConfig,
  deriveFirstName,
  formatIndianRupees,
  leadSubmissionSchema,
  normalizeIndianMobile,
  parseIndianRupees,
} from "../src/index";

describe("@pl/shared config & validation", () => {
  it("validates DEFAULT_CLIENT_CONFIG with zero [VERIFY] placeholders", () => {
    const serialized = JSON.stringify(DEFAULT_CLIENT_CONFIG);
    expect(serialized).not.toContain("[VERIFY");
    expect(createClientConfig().brand.companyName).toBe("Dynamic Financial Services");
  });

  it("normalizes Indian mobile numbers and derives first names", () => {
    expect(normalizeIndianMobile("9876543210")).toBe("+919876543210");
    expect(normalizeIndianMobile("+91 98765-43210")).toBe("+919876543210");
    expect(normalizeIndianMobile("09876543210")).toBe("+919876543210");
    expect(normalizeIndianMobile("5876543210")).toBeNull();
    expect(deriveFirstName("  anita rao ")).toBe("Anita");
  });

  it("formats and parses Indian rupees deterministically", () => {
    expect(formatIndianRupees(125000)).toBe("1,25,000");
    expect(formatIndianRupees(10000000)).toBe("1,00,00,000");
    expect(parseIndianRupees("1,25,000")).toBe(125000);
    expect(parseIndianRupees("45000")).toBe(45000);
    expect(parseIndianRupees("45,000")).toBe(45000);
    expect(parseIndianRupees("-45000")).toBeNull();
    expect(parseIndianRupees("+45000")).toBeNull();
    expect(parseIndianRupees("45000.50")).toBeNull();
    expect(parseIndianRupees("45000abc")).toBeNull();
  });

  it("accepts Unicode combining marks in fullName and city (Devanagari)", () => {
    const ok = leadSubmissionSchema.safeParse({
      fullName: "अनिता राव",
      mobile: "+919876543210",
      employmentType: "salaried",
      netMonthlyIncome: "45,000",
      city: "पुणे",
      consent: true,
      consentVersion: "v1.0",
      turnstileToken: "token-123",
      idempotencyKey: "11111111-1111-4111-8111-111111111111",
    });
    expect(ok.success).toBe(true);
  });

  it("validates composite leadSubmissionSchema", () => {
    const ok = leadSubmissionSchema.safeParse({
      fullName: "Anita Rao",
      mobile: "+919876543210",
      employmentType: "salaried",
      netMonthlyIncome: "45,000",
      city: "Pune",
      consent: true,
      consentVersion: "v1.0",
      turnstileToken: "token-123",
      idempotencyKey: "11111111-1111-4111-8111-111111111111",
    });
    expect(ok.success).toBe(true);
  });
});
