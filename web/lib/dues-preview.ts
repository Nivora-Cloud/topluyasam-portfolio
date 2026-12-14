// faz-mac-mini-188 (rank 20): dekont onay anında FIFO TAHSİS ÖNİZLEMESİ. Operatöre, dekont tutarının hangi açık
// borçları (eski→yeni) kapatacağını GÖSTERİR — "ödedim ama borçlu görünüyorum" acısını onay öncesi şeffaflaştırır.
// TAHMİNİDİR: gerçek tahsis recordPayment'ta (faiz-önce TBK m.100, FIFO) kesinleşir; bu önizleme charge bazında
// eski→yeni yaklaşımıdır (unitOpenDues zaten due_date ASC → FIFO sırası). Kuruş-integer; salt hesap, yazma yok.

export interface OpenDue { charge_type: string; remaining: number; due_date: string }
export interface DueCoverage extends OpenDue { covered: number; state: "full" | "partial" | "none" }

/** Açık borçları (eski→yeni sıralı) ödeme tutarına göre kümülatif kapat; her satırı full/partial/none işaretle.
 *  leftover = borçları aşan fazla (alacak/kredi). amount kuruş-integer; negatif/NaN → 0. */
export function previewFifoCoverage(dues: OpenDue[], amount: number): { rows: DueCoverage[]; leftover: number } {
  let rem = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const rows: DueCoverage[] = dues.map((d) => {
    const need = Math.max(0, Math.round(d.remaining));
    const covered = Math.min(rem, need);
    rem -= covered;
    const state: DueCoverage["state"] = need > 0 && covered >= need ? "full" : covered > 0 ? "partial" : "none";
    return { ...d, covered, state };
  });
  return { rows, leftover: rem };
}
