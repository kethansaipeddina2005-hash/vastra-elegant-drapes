import { describe, expect, it } from "vitest";
import { isValidCheckoutPhone } from "./checkoutPhone";

describe("checkout phone validation", () => {
  it("keeps a ten-digit Indian mobile beginning with 91 intact", () => {
    expect(isValidCheckoutPhone("9123456789", false)).toBe(true);
  });
  it.each(["+91 9123456789", "919123456789", "+91 79979 09061", "7997909061"])("accepts a full Indian mobile: %s", phone => {
    expect(isValidCheckoutPhone(phone, false)).toBe(true);
  });
  it.each(["91234567", "5123456789", "91912345678", "9191234567890", ""])("rejects invalid Indian mobile: %s", phone => {
    expect(isValidCheckoutPhone(phone, false)).toBe(false);
  });
  it("preserves international phone length requirements", () => {
    expect(isValidCheckoutPhone("+44 7700 900123", true)).toBe(true);
    expect(isValidCheckoutPhone("1234567", true)).toBe(false);
    expect(isValidCheckoutPhone("1234567890123456", true)).toBe(false);
  });
});