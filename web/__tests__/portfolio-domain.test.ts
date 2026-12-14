import { describe, expect, it } from "vitest";
import { distributeKurus, parseTlToKurus } from "@/lib/money";
import { consumptionAnomaly } from "@/lib/meter-analytics";
import { chargeResponsibleRole } from "@/lib/dues-responsibility";

describe("property management domain", () => {
  it("preserves the exact total when distributing minor units", () => {
    expect(distributeKurus(100, [1,1,1])).toEqual([34,33,33]);
    expect(distributeKurus(101, [2,3,5]).reduce((a,b)=>a+b,0)).toBe(101);
  });
  it("parses Turkish and international decimal inputs", () => {
    expect(parseTlToKurus("1.234,56")).toBe(123456);
    expect(parseTlToKurus("1234.56")).toBe(123456);
  });
  it("requires a consumption history before flagging a spike", () => {
    expect(consumptionAnomaly([100,500]).flagged).toBe(false);
    expect(consumptionAnomaly([100,100,500]).flagged).toBe(true);
  });
  it("keeps built-in classifications stable", () => {
    expect(chargeResponsibleRole("duzenli_aidat")).toBe("kiraci");
    expect(chargeResponsibleRole("demirbas","isletme")).toBe("malik");
    expect(chargeResponsibleRole("custom","isletme")).toBe("kiraci");
  });
});
