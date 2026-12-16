import { beforeEach, describe, expect, it, vi } from "vitest";
const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
import { validateCartCoupon } from "./couponValidation";

describe("secure coupon validation", () => {
  beforeEach(() => rpc.mockReset());
  it("allows guests without requiring an account or supplying a discount", async () => {
    rpc.mockResolvedValue({ data: { valid: true, code: "LUXE10", discount_percent: 10 }, error: null });
    expect((await validateCartCoupon(" luxe10 ", [{ id: 52, quantity: 1 }])).valid).toBe(true);
    expect(rpc).toHaveBeenCalledWith("validate_cart_coupon", {
      _code: "LUXE10", _items: [{ product_id: 52, quantity: 1 }], _customer_email: null,
    });
  });
  it("passes guest email only for configured server-side usage checks", async () => {
    rpc.mockResolvedValue({ data: { valid: true }, error: null });
    await validateCartCoupon("LUXE10", [{ id: 52, quantity: 1 }], " guest@example.invalid ");
    expect(rpc.mock.calls[0][1]._customer_email).toBe("guest@example.invalid");
  });
  it.each(["This coupon has expired", "Add at least 2 items to use this coupon", "You have reached the configured usage limit for this coupon", "This coupon does not apply to the products in your cart"])("preserves the configured rejection: %s", async (message) => {
    rpc.mockResolvedValue({ data: { valid: false, message }, error: null });
    expect(await validateCartCoupon("TEST", [{ id: 52, quantity: 1 }])).toEqual({ valid: false, message });
  });
  it("does not mislabel a service failure as an invalid coupon", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "unavailable" } });
    expect((await validateCartCoupon("LUXE10", [{ id: 52, quantity: 1 }])).message).toContain("Unable to check");
  });
});