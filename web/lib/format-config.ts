// TopluYaşam faz-msi-windows-344 — site-seviyesi para/sayı/tarih biçimi: İZOMORFİK tek kaynak.
// Enum'lar + sembol haritası + validator/norm fonksiyonları. money.ts, format-date.ts, SiteFormatProvider,
// site-format.ts ve settings route (mass-assignment guard'ı buradaki norm'lardan) hepsi buradan okur.
// SUNUM-ONLY: para=integer kuruş/cent, tarih=ham ISO — hesaplama/saklama ETKİLENMEZ.

export type NumberFormatId = "tr" | "intl";
export type DateFormatId = "dmy_dot" | "iso" | "dmy_slash" | "long";

export const CURRENCIES = ["TRY", "USD", "EUR", "GBP"] as const;
export type CurrencyId = (typeof CURRENCIES)[number];

// Sembol + konum (prefix: $1,234.56 · suffix: 1.234,56 ₺). USD/EUR/GBP prefix, TRY suffix (TR konvansiyonu).
export const CURRENCY_SYMBOL: Record<string, { symbol: string; position: "prefix" | "suffix" }> = {
  TRY: { symbol: "₺", position: "suffix" },
  USD: { symbol: "$", position: "prefix" },
  EUR: { symbol: "€", position: "prefix" },
  GBP: { symbol: "£", position: "prefix" },
};

export const DATE_FORMATS = ["dmy_dot", "iso", "dmy_slash", "long"] as const;

export function isCurrency(v: unknown): v is CurrencyId {
  return typeof v === "string" && (CURRENCIES as readonly string[]).includes(v);
}
export function isNumberFormat(v: unknown): v is NumberFormatId {
  return v === "tr" || v === "intl";
}
export function isDateFormat(v: unknown): v is DateFormatId {
  return typeof v === "string" && (DATE_FORMATS as readonly string[]).includes(v);
}

// Norm: geçersiz/boş → güvenli varsayılan (boş kolon '' → mevcut çıktıyı birebir korur).
export function normCurrency(v: unknown): CurrencyId {
  return isCurrency(v) ? v : "TRY";
}
export function normNumberFormat(v: unknown): NumberFormatId {
  return isNumberFormat(v) ? v : "tr";
}
export function normDateFormat(v: unknown): DateFormatId {
  return isDateFormat(v) ? v : "dmy_dot";
}

/** Sayı grouping/decimal locale (Intl.toLocaleString için) — sayı biçimine göre. */
export function numberLocale(nf: NumberFormatId): string {
  return nf === "intl" ? "en-US" : "tr-TR";
}
