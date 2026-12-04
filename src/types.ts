export type UserRole = 'mekanik' | 'pelanggan' | 'pemilik';

export type ConditionLevel = 'hijau' | 'kuning' | 'merah';

export type SessionStatus =
  | 'Dalam Inspeksi'
  | 'Menunggu Rekomendasi'
  | 'Menunggu Persetujuan'
  | 'Disetujui'
  | 'Disetujui Sebagian'
  | 'Ditolak';

export type DocumentationStatus = 'Belum Diperiksa' | 'Terdokumentasi';

export type ServiceAction = 'Penggantian' | 'Perbaikan';

export type ServicePriority = 'Tinggi' | 'Sedang' | 'Rendah';

export type CustomerDecision = 'setuju' | 'tolak' | null;

export type RejectionAlternative = 'ekonomis' | 'jadwalkan_ulang' | 'tetap_tolak';

export interface ComponentInspection {
  id: string;
  nama: string;
  statusDokumentasi: DocumentationStatus;
  fotoUrl: string;
  kondisi: ConditionLevel | null;
  catatan: string;
  risikoPenundaan: string;
}

export interface ServiceOptionItem {
  id: string;
  komponenId: string;
  namaKomponen: string;
  kondisi: ConditionLevel;
  fotoUrl: string;
  catatanMekanik: string;
  risikoPenundaan: string;
  tindakan: ServiceAction;
  prioritas: ServicePriority;
  biayaJasa: number | null;
  biayaPart: number | null;
  subtotal: number;
  keputusanPelanggan: CustomerDecision;
  opsiAlternatif?: RejectionAlternative | null;
  alasanPenolakan?: string;
  isEkonomis?: boolean;
}

export interface ServiceSession {
  id: string;
  namaPelanggan: string;
  nomorHp: string;
  platNomor: string;
  jenisKendaraan: string;
  kilometer: number;
  keluhan: string;
  status: SessionStatus;
  tanggalMasuk: string;
  komponen: ComponentInspection[];
  pilihanServis: ServiceOptionItem[];
  totalEstimasi: number;
  totalDisetujui?: number;
  tandaTanganDataUrl?: string;
  waktuCatat?: string;
}

export interface DealHistoryItemSnapshot {
  id: string;
  namaKomponen: string;
  kondisi: ConditionLevel;
  fotoUrl: string;
  tindakan: ServiceAction;
  prioritas: ServicePriority;
  biayaJasa: number;
  biayaPart: number;
  subtotal: number;
  keputusan: 'setuju' | 'tolak';
  alasanPenolakan?: string;
  isEkonomis?: boolean;
}

export interface DealHistoryRecord {
  id: string;
  sessionId: string;
  namaPelanggan: string;
  nomorHp: string;
  platNomor: string;
  jenisKendaraan: string;
  kilometer: number;
  tanggalDisplay: string;
  tanggalIso: string;
  waktuCatat: string;
  status: 'Disetujui' | 'Disetujui Sebagian' | 'Ditolak';
  totalDisetujui: number;
  totalEstimasi: number;
  tandaTanganDataUrl: string;
  items: DealHistoryItemSnapshot[];
}

export interface CustomerVehicleProfile {
  namaPelanggan: string;
  nomorHp: string;
  platNomor: string;
  jenisKendaraan: string;
}
