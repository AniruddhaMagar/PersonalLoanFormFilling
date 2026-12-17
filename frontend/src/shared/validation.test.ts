import { describe, it, expect } from "vitest";
import {
  formatCurrency,
  formatIndianDigits,
  loanFormSchema,
  maskMobile,
  parseIndianDigits,
} from "./validation";

describe("shared/validation", () => {
  it("formats and parses Indian digit grouping", () => {
    expect(formatIndianDigits(125000)).toBe("1,25,000");
    expect(formatIndianDigits(5000000)).toBe("50,00,000");
    expect(formatCurrency(50000)).toBe("₹50,000");
    expect(parseIndianDigits("1,25,000")).toBe(125000);
    expect(parseIndianDigits("abc")).toBeNull();
  });

  it("masks +91 mobile numbers", () => {
    expect(maskMobile("+919876543210")).toBe("+91 98765*****");
  });

  it("validates a complete loan form payload", () => {
    const result = loanFormSchema.safeParse({
      fullName: "Anita Rao",
      mobile: "+919876543210",
      employmentType: "salaried",
      netMonthlyIncome: "1,25,000",
      city: "Pune",
      consent: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid form fields", () => {
    const result = loanFormSchema.safeParse({
      fullName: "A",
      mobile: "12345",
      employmentType: "salaried",
      netMonthlyIncome: "0",
      city: "",
      consent: false,
    });
    expect(result.success).toBe(false);
  });
});
