// faz-mac-mini-13 (7b, KMK md.20): aidat charge_type'ının ÖNCELİKLİ SORUMLU tarafını (malik vs kiracı)
// belirleyen tek-kaynak domain kuralı.
//
// KMK (Kat Mülkiyeti Kanunu) md.20 özeti:
//   • İŞLETME giderleri (ortak kullanım/işletmeden doğan: düzenli aidat, yakıt, havuz gibi) → oturan/
//     kullanan taraf, yani KİRACI (varsa) sorumludur.
//   • SERMAYE/anapara giderleri (demirbaş, büyük onarım, olağanüstü katkı) → MALİK sorumludur.
//
// ÖNEMLİ sınır: Borç KMK md.22 gereği DAİREYE bağlıdır ve malik nihai (müteselsil) sorumludur. Bu kural
// yalnız "öncelikli sorumlu / İLETİŞİM tarafı"nı belirler → cari bakiye/tahakkuk TUTARINI DEĞİŞTİRMEZ.
// Kiracı yoksa her charge_type için malike düşülür (güvenli, geriye-uyumlu varsayılan).

/** faz-msi-windows-396 (UX8b): YERLEŞİK (varsayılan) aidat/gelir kalemleri — sınıfları SABİT, opClass ile EZİLMEZ.
 *  TEK KAYNAK: db.ts LOOKUP_DEFAULTS.charge_type bunu import eder (drift yok). */
// Object.freeze: `as const` yalnız DERLEME-zamanı readonly. Bu diziler paylaşılıyor (db.ts LOOKUP_DEFAULTS
// aynı runtime nesnesini alır) → ileride in-place push/sort KMK m.20 kuralını sessizce bozardı (review MINOR).
export const BUILTIN_CHARGE_TYPES = Object.freeze(["duzenli_aidat", "demirbas", "olaganustu", "yakit", "havuz_payi"] as const);

/** İşletme (kullanım kaynaklı) YERLEŞİK giderler → kiracı sorumluluğu. */
export const OPERATING_CHARGE_TYPES = Object.freeze(["duzenli_aidat", "yakit", "havuz_payi"] as const);

// faz-msi-windows-396 (UX8b): charge_type artık CSC lookup → firma CUSTOM kalem ekleyebiliyor. Yerleşik 5 kodun
// sınıfı yukarıdaki sabitle belirlidir; CUSTOM kalemin sınıfı company_lookups.op_class'ta saklanır ve ÇAĞIRAN
// tarafından `opClass` ile geçirilir (bu modül SAF kalır — client+server ortak, DB erişimi YOK).
// opClass verilmezse/boşsa davranış DEĞİŞMEZ: custom → 'malik' (güvenli varsayılan; KMK m.22 nihai sorumlu).

/** charge_type işletme gideri mi (ortak kullanım/işletme → kiracı)?
 *  Yerleşik kodlar OPERATING_CHARGE_TYPES'tan; custom kod için `opClass==='isletme'` şart.
 *  opClass yoksa bilinmeyen/custom tip işletme SAYILMAZ (geriye-uyumlu güvenli varsayılan). */
export function isOperatingExpense(chargeType: string, opClass?: string): boolean {
  const ct = String(chargeType);
  // YERLEŞİK kodun sınıfı SABİT — opClass ile EZİLMEZ (demirbas/olaganustu daima sermaye/malik kalır).
  if ((BUILTIN_CHARGE_TYPES as readonly string[]).includes(ct)) {
    return (OPERATING_CHARGE_TYPES as readonly string[]).includes(ct);
  }
  // CUSTOM kod: yalnız açıkça 'isletme' işaretliyse işletme; sermaye/boş/bilinmeyen → malik (güvenli).
  return String(opClass ?? "") === "isletme";
}

/** KMK md.20 öncelikli sorumlu rol: işletme gideri → 'kiraci'; sermaye/bilinmeyen → 'malik' (güvenli).
 *  Custom kalemde sınıf `opClass` ile geçirilir (company_lookups.op_class); yoksa 'malik'. */
export function chargeResponsibleRole(chargeType: string, opClass?: string): "malik" | "kiraci" {
  return isOperatingExpense(chargeType, opClass) ? "kiraci" : "malik";
}
