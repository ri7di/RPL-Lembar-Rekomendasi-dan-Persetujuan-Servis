import React from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { DealHistoryRecord } from '../../types';
import { formatRupiah } from '../../utils/algorithms';
import { StatusLabel } from '../shared/StatusLabel';
import { WorkshopImage } from '../shared/WorkshopImage';

interface DealDetailViewProps {
  record: DealHistoryRecord;
  onBack: () => void;
}

export const DealDetailView: React.FC<DealDetailViewProps> = ({ record, onBack }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-5 print-container">
      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-700 shrink-0"
            aria-label="Kembali ke riwayat kesepakatan"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
              Detail Kesepakatan {record.sessionId}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Dokumen resmi bukti persetujuan servis kendaraan bermotor
            </p>
          </div>
        </div>
      </div>

      {/* Formal Printable Sheet */}
      <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-8 space-y-6">
        {/* Print Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider">
              Lembar Kesepakatan Servis Digital
            </p>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Kesepakatan <span className="font-mono">{record.sessionId}</span>
            </h2>
          </div>
          <StatusLabel status={record.status} />
        </div>

        {/* Customer & Vehicle Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-[#F8FAFC] border border-slate-200 rounded-lg p-4 text-sm">
          <div>
            <p className="text-xs text-slate-500 font-medium">Pelanggan</p>
            <p className="font-bold text-slate-900 mt-0.5">{record.namaPelanggan}</p>
            <p className="text-xs text-slate-600 mt-0.5">{record.nomorHp}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Plat Nomor</p>
            <p className="font-bold font-mono text-slate-900 mt-0.5">{record.platNomor}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Kendaraan</p>
            <p className="font-bold text-slate-900 mt-0.5">{record.jenisKendaraan}</p>
            <p className="text-xs text-slate-600 tabular-nums mt-0.5">
              {record.kilometer.toLocaleString('id-ID')} km
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Status Akhir</p>
            <p className="font-bold text-slate-900 mt-0.5">{record.status}</p>
            <p className="text-xs text-slate-600 mt-0.5">{record.tanggalDisplay}</p>
          </div>
        </div>

        {/* Service Items List with Proof Thumbnail & Item Decision */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3">
            Rincian Item &amp; Bukti Visual
          </h3>
          <div className="border border-[#CBD5E1] rounded-lg divide-y divide-slate-200 overflow-hidden">
            {record.items.map((item) => {
              const approved = item.keputusan === 'setuju';
              return (
                <div
                  key={item.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-20 h-16 rounded-lg overflow-hidden border border-[#CBD5E1] shrink-0 bg-slate-100">
                      <WorkshopImage
                        src={item.fotoUrl}
                        alt={`Bukti ${item.namaKomponen}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-bold text-slate-900">
                        {item.namaKomponen}
                        {item.isEkonomis && (
                          <span className="ml-2 text-xs font-semibold text-[#2563EB]">
                            (Opsi Ekonomis)
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {item.tindakan} · Jasa {formatRupiah(item.biayaJasa)} · Part{' '}
                        {formatRupiah(item.biayaPart)}
                      </p>
                      {!approved && item.alasanPenolakan && (
                        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-2.5 py-1 mt-1.5">
                          Alasan penolakan: {item.alasanPenolakan}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <span className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                      {formatRupiah(item.subtotal)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold ${
                        approved
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-800'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: approved ? '#22C55E' : '#EF4444' }}
                      />
                      <span>{approved ? 'Disetujui' : 'Ditolak'}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Totals + Signature + Recorded Time */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 items-start">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Total Estimasi Awal</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                {formatRupiah(record.totalEstimasi)}
              </span>
            </div>
            <div className="flex items-center justify-between text-base sm:text-lg pt-2 border-t border-slate-200">
              <span className="font-bold text-slate-900">Total disetujui</span>
              <span className="font-bold text-[#2563EB] tabular-nums">
                {formatRupiah(record.totalDisetujui)}
              </span>
            </div>
            <div className="pt-2 text-xs sm:text-sm text-slate-600">
              <span className="font-semibold text-slate-800">Waktu catat: </span>
              <span className="font-mono">{record.waktuCatat}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
              Tanda Tangan Pelanggan
            </p>
            <div className="rounded-lg border border-[#CBD5E1] bg-white p-3 flex items-center justify-center min-h-[120px]">
              {record.tandaTanganDataUrl ? (
                <img
                  src={record.tandaTanganDataUrl}
                  alt={`Tanda tangan ${record.namaPelanggan}`}
                  className="max-h-28 w-auto object-contain"
                />
              ) : (
                <span className="text-xs text-slate-400">Tidak ada tanda tangan</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Royal Blue PDF Print Button */}
      <div className="no-print">
        <button
          type="button"
          onClick={() => window.print()}
          className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Printer className="w-4 h-4 shrink-0" />
          <span>Unduh / Cetak (PDF)</span>
        </button>
      </div>
    </div>
  );
};
