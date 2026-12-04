import { ConditionLevel, ServiceOptionItem, SessionStatus } from '../types';

export interface CostCalculationResult {
  ok: boolean;
  total: number;
  subtotals: Record<string, number>;
  error?: string;
}

/**
 * Algoritma 1: Perhitungan Estimasi Biaya
 * - Inisialisasi total = 0
 * - Iterasi setiap item pilihanServis:
 *   - Validasi: Jika biayaJasa atau biayaPart kosong (null/undefined/NaN), hentikan & kembalikan error "Nilai biaya tidak valid"
 *   - Validasi: Jika biayaJasa < 0 atau biayaPart < 0, hentikan & kembalikan error "Nilai biaya tidak valid"
 *   - Hitung subtotal[i] = biayaJasa[i] + biayaPart[i]
 *   - Tambahkan total = total + subtotal[i]
 * - Kembalikan nilai total
 */
export function hitungTotalEstimasiBiaya(
  pilihanServis: Pick<ServiceOptionItem, 'id' | 'biayaJasa' | 'biayaPart'>[]
): CostCalculationResult {
  let total = 0;
  const subtotals: Record<string, number> = {};

  for (let i = 0; i < pilihanServis.length; i += 1) {
    const item = pilihanServis[i];
    const biayaJasa = item.biayaJasa;
    const biayaPart = item.biayaPart;

    if (
      biayaJasa === null ||
      biayaJasa === undefined ||
      typeof biayaJasa !== 'number' ||
      Number.isNaN(biayaJasa) ||
      biayaPart === null ||
      biayaPart === undefined ||
      typeof biayaPart !== 'number' ||
      Number.isNaN(biayaPart)
    ) {
      return {
        ok: false,
        total: 0,
        subtotals,
        error: 'Nilai biaya tidak valid',
      };
    }

    if (biayaJasa < 0 || biayaPart < 0) {
      return {
        ok: false,
        total: 0,
        subtotals,
        error: 'Nilai biaya tidak valid',
      };
    }

    const subtotal = biayaJasa + biayaPart;
    subtotals[item.id] = subtotal;
    total = total + subtotal;
  }

  return {
    ok: true,
    total,
    subtotals,
  };
}

export interface ApprovalEvaluationResult {
  ok: boolean;
  status?: Extract<SessionStatus, 'Disetujui' | 'Disetujui Sebagian' | 'Ditolak'>;
  jumlahSetuju: number;
  jumlahTolak: number;
  totalDisetujui: number;
  error?: string;
}

/**
 * Algoritma 2: Penentuan Status Persetujuan Servis
 * - Evaluasi jumlahSetuju, jumlahTolak, dan tandaTanganValid
 * - Jika tandaTanganValid == false: hentikan & kembalikan "Tanda tangan tidak valid"
 * - Jika jumlahSetuju + jumlahTolak == 0: hentikan & kembalikan "Belum ada keputusan"
 * - Jika jumlahTolak == 0: status = "Disetujui"
 * - Else jika jumlahSetuju == 0: status = "Ditolak"
 * - Else: status = "Disetujui Sebagian"
 */
export function evaluasiPersetujuanServis(
  pilihanServis: Pick<ServiceOptionItem, 'keputusanPelanggan' | 'subtotal' | 'biayaJasa' | 'biayaPart'>[],
  tandaTanganValid: boolean
): ApprovalEvaluationResult {
  let jumlahSetuju = 0;
  let jumlahTolak = 0;
  let totalDisetujui = 0;

  for (const item of pilihanServis) {
    if (item.keputusanPelanggan === 'setuju') {
      jumlahSetuju += 1;
      const itemSubtotal =
        typeof item.biayaJasa === 'number' && typeof item.biayaPart === 'number'
          ? item.biayaJasa + item.biayaPart
          : item.subtotal;
      totalDisetujui += itemSubtotal;
    } else if (item.keputusanPelanggan === 'tolak') {
      jumlahTolak += 1;
    }
  }

  if (!tandaTanganValid) {
    return {
      ok: false,
      jumlahSetuju,
      jumlahTolak,
      totalDisetujui,
      error: 'Tanda tangan tidak valid',
    };
  }

  if (jumlahSetuju + jumlahTolak === 0) {
    return {
      ok: false,
      jumlahSetuju,
      jumlahTolak,
      totalDisetujui,
      error: 'Belum ada keputusan',
    };
  }

  let status: Extract<SessionStatus, 'Disetujui' | 'Disetujui Sebagian' | 'Ditolak'>;
  if (jumlahTolak === 0) {
    status = 'Disetujui';
  } else if (jumlahSetuju === 0) {
    status = 'Ditolak';
  } else {
    status = 'Disetujui Sebagian';
  }

  return {
    ok: true,
    status,
    jumlahSetuju,
    jumlahTolak,
    totalDisetujui,
  };
}

export function getConditionOrder(kondisi: ConditionLevel | null): number {
  if (kondisi === 'merah') return 0;
  if (kondisi === 'kuning') return 1;
  if (kondisi === 'hijau') return 2;
  return 3;
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safe.toLocaleString('id-ID')}`;
}
