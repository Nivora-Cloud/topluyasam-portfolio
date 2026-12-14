// faz-msi-windows-325 — SAF sayaç tüketim analitiği (db YOK → izole birim-test edilebilir).
// consumed[] = dönemsel tüketim deltaları (×1000), eski→yeni; baz (ilk) endeks çağıran tarafta ATILMIŞ olmalı
// (baz okumanın consumed'i tanım gereği 0'dır ve gerçek bir dönem değildir). Bkz. CLAUDE.md §5.

export interface AnomalyStat {
  flagged: boolean;
  current: number; // son dönem tüketimi (×1000)
  avg: number;     // önceki dönemlerin yürüyen ortalaması (×1000)
  periods: number; // dikkate alınan tüketim dönemi sayısı
}

/** Sıçrama (anomali/kaçak) tespiti: son dönem tüketimi vs ÖNCEKİ dönemlerin yürüyen ortalaması.
 *  Guard'lar: en az `minPeriods` tüketim noktası VE pozitif önceki-ortalama gerekir (sıfıra bölme yok;
 *  <minPeriods dönemde asla bayrak yok). flagged = current > factor × avg. */
export function consumptionAnomaly(consumed: number[], factor = 2, minPeriods = 3): AnomalyStat {
  const n = consumed.length;
  const current = n > 0 ? consumed[n - 1] : 0;
  if (n < minPeriods) return { flagged: false, current, avg: 0, periods: n };
  const prior = consumed.slice(0, n - 1);
  const avg = prior.reduce((a, b) => a + b, 0) / prior.length;
  const flagged = avg > 0 && current > factor * avg;
  return { flagged, current, avg, periods: n };
}
