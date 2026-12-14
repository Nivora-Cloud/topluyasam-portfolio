// faz-mac-mini-188 (rank 20): dekont FIFO tahsis önizlemesi — previewFifoCoverage (pure).
// Doğrular: eski→yeni kümülatif kapama; full/partial/none işaretleme; artan (leftover); kuruş-integer/negatif guard.
import { describe, expect, it } from "vitest";
import { previewFifoCoverage } from "@/lib/dues-preview";

const dues = [
  { charge_type: "aidat", remaining: 10000, due_date: "2026-01-10" }, // eski
  { charge_type: "aidat", remaining: 10000, due_date: "2026-02-10" },
  { charge_type: "aidat", remaining: 10000, due_date: "2026-03-10" }, // yeni
];

describe("previewFifoCoverage (faz-188)", () => {
  it("kısmi tutar: eski borç tam, sonraki kısmi, kalan none", () => {
    const { rows, leftover } = previewFifoCoverage(dues, 15000); // 150₺
    expect(rows[0].state).toBe("full");    expect(rows[0].covered).toBe(10000);
    expect(rows[1].state).toBe("partial"); expect(rows[1].covered).toBe(5000);
    expect(rows[2].state).toBe("none");    expect(rows[2].covered).toBe(0);
    expect(leftover).toBe(0);
  });
  it("tam kapama + artan: tüm borçlar full, leftover pozitif", () => {
    const { rows, leftover } = previewFifoCoverage(dues, 35000); // 30000 borç + 5000 fazla
    expect(rows.every((r) => r.state === "full")).toBe(true);
    expect(leftover).toBe(5000);
  });
  it("sıfır/negatif tutar → hepsi none, leftover 0", () => {
    expect(previewFifoCoverage(dues, 0).rows.every((r) => r.state === "none")).toBe(true);
    expect(previewFifoCoverage(dues, -100).leftover).toBe(0);
    expect(previewFifoCoverage(dues, NaN).leftover).toBe(0);
  });
  it("boş borç listesi → boş rows + tüm tutar leftover", () => {
    const { rows, leftover } = previewFifoCoverage([], 5000);
    expect(rows.length).toBe(0);
    expect(leftover).toBe(5000);
  });
});
