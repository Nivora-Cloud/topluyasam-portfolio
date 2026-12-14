// TopluYaşam — para ayrıştırma. Para her zaman integer KURUŞ (TL×100) saklanır.
//
// Faz win-32 (review fix): TL string girişini doğru kuruşa çevir. Hem TR ("1.234,56")
// hem uluslararası ("1234.56") biçimleri destekler — önceki "noktayı koşulsuz sil" mantığı
// "1234.56"yı 100× şişiriyordu (12.345.600 kuruş). Negatif/NaN → 0.

import { CURRENCY_SYMBOL, numberLocale, normCurrency, normNumberFormat, type NumberFormatId } from "./format-config";

// faz-msi-windows-344: site-seviyesi para biçimi seçenekleri (formatKurus). Hepsi opsiyonel → opts'suz çağrı
// mevcut TR/₺ çıktısını korur. symbol/showSymbol açık override; minFrac/maxFrac min:0 varyantları içindir.
export type MoneyFormatOpts = {
  currency?: string;
  numberFormat?: NumberFormatId;
  symbol?: string;
  showSymbol?: boolean;
  minFrac?: number;
  maxFrac?: number;
};

/** "1.234,56" | "1234,56" | "1234.56" | "1.500" | "1234" → kuruş (integer). */
export function parseTlToKurus(raw: unknown): number {
  let s = String(raw ?? "").trim().replace(/[^\d.,-]/g, ""); // yalnız rakam . , -
  if (!s) return 0;
  if (s.includes(",")) {
    // Virgül = ondalık ayıracı; noktalar binlik → sil, virgülü noktaya çevir.
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (s.includes(".")) {
    // Yalnız nokta(lar): tek nokta + 1-2 ondalık → ondalık (koru); aksi halde binlik → sil.
    if (!/^-?\d+\.\d{1,2}$/.test(s)) s = s.replace(/\./g, "");
  }
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100);
}

/** faz-mac-mini-186: "1.234,5" | "1234,5" | "1234.5" | "1234" → ondalık SAYI (tr-TR + uluslararası).
 *  parseTlToKurus'un normalizasyonu ama ×100 YAPMAZ — sayaç endeksi (×1000) gibi ölçekler için. Sayaç ham
 *  hanesinde binlik-grouping olmaz → virgül varsa noktalar binlik (sil) + virgül ondalık; YALNIZ nokta ise
 *  ondalık olarak KORU (OCR "1234.5" / fmtR virgül kullandığından ambiguity yok). Negatif/NaN → 0. */
export function parseTrDecimal(raw: unknown): number {
  let s = String(raw ?? "").trim().replace(/[^\d.,-]/g, "");
  if (!s) return 0;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); // virgül=ondalık; noktalar binlik → sil
  // yalnız nokta → ondalık nokta olarak korunur (binlik varsayımı YOK)
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/** faz-mac-mini-117: KURUŞ (integer) → biçimli para string. Server-safe (Node full-ICU).
 *  faz-msi-windows-344: site-seviyesi ayarlanabilir para birimi + sayı biçimi (SUNUM-ONLY; kuruş hesabı
 *  DEĞİŞMEZ). OPTS'SUZ çağrı = mevcut çıktı BİREBİR ("1.500,00 ₺": TRY/tr/2-ondalık/suffix ₺) → tüm mevcut
 *  çağıranlar (statement/PDF/e-posta) kırılmadan çalışır. currency sembol+konumu format-config'ten. */
export function formatKurus(kurus: number, opts?: MoneyFormatOpts): string {
  const k = Number.isFinite(kurus) ? kurus : 0;
  const currency = normCurrency(opts?.currency ?? "TRY");
  const nf = normNumberFormat(opts?.numberFormat ?? "tr");
  const minFrac = Math.max(0, Math.min(4, opts?.minFrac ?? 2));
  const maxFrac = Math.max(minFrac, Math.min(4, opts?.maxFrac ?? 2));
  const num = (k / 100).toLocaleString(numberLocale(nf), { minimumFractionDigits: minFrac, maximumFractionDigits: maxFrac });
  if (opts?.showSymbol === false) return num;
  const meta = CURRENCY_SYMBOL[currency] ?? { symbol: "₺", position: "suffix" as const };
  const sym = opts?.symbol ?? meta.symbol;
  return meta.position === "prefix" ? `${sym}${num}` : `${num} ${sym}`;
}

/**
 * Faz win-35: bir toplam KURUŞ tutarını ağırlıklara göre dağıt. Dönen integer kuruş dizisinin
 * TOPLAMI TAM olarak `total`'a eşittir (kuruş kaybı/fazlası YOK — largest-remainder yöntemi:
 * kalan kuruşlar en büyük kesirli paya sahip birimlere birer birer eklenir). Tüm ağırlıklar 0
 * (veya negatif) ise EŞİT dağıtır. Sayaç/gider dağıtımının mali doğruluğunun çekirdeği.
 */
export function distributeKurus(total: number, weights: number[]): number[] {
  const n = weights.length;
  if (n === 0) return [];
  const T = Math.max(0, Math.round(Number(total) || 0));
  const w = weights.map((x) => (Number.isFinite(x) && x > 0 ? x : 0));
  let sumW = w.reduce((a, b) => a + b, 0);
  const eff = sumW > 0 ? w : w.map(() => 1); // tüm ağırlık 0 → eşit
  sumW = eff.reduce((a, b) => a + b, 0);
  const raw = eff.map((x) => (T * x) / sumW);
  const floors = raw.map((r) => Math.floor(r));
  const rem = T - floors.reduce((a, b) => a + b, 0); // 0 ≤ rem < n (integer)
  const order = raw
    .map((r, i) => ({ i, frac: r - Math.floor(r) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  const out = floors.slice();
  for (let k = 0; k < rem && k < order.length; k++) out[order[k].i]++;
  return out;
}
