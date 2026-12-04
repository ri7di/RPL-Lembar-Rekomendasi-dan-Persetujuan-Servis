import React, { useMemo, useState } from 'react';
import { Calendar, ChevronRight, Filter, Printer, Search, Users } from 'lucide-react';
import { DealHistoryRecord } from '../../types';
import { formatRupiah } from '../../utils/algorithms';
import { StatusLabel } from '../shared/StatusLabel';

interface OwnerDashboardViewProps {
  history: DealHistoryRecord[];
  onSelectDeal: (recordId: string) => void;
}

type ActiveFilterPanel = 'tanggal' | 'pelanggan' | 'status' | null;

export const OwnerDashboardView: React.FC<OwnerDashboardViewProps> = ({
  history,
  onSelectDeal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activePanel, setActivePanel] = useState<ActiveFilterPanel>('status');
  const [statusFilter, setStatusFilter] = useState<
    'semua' | 'Disetujui' | 'Disetujui Sebagian' | 'Ditolak'
  >('semua');
  const [dateOrder, setDateOrder] = useState<'terbaru' | 'terlama'>('terbaru');
  const [selectedCustomer, setSelectedCustomer] = useState<string>('semua');

  const uniqueCustomers = useMemo(() => {
    return Array.from(new Set(history.map((h) => h.namaPelanggan))).sort();
  }, [history]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history
      .filter((rec) => {
        const matchesSearch =
          !q ||
          rec.namaPelanggan.toLowerCase().includes(q) ||
          rec.sessionId.toLowerCase().includes(q) ||
          rec.platNomor.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'semua' ? true : rec.status === statusFilter;
        const matchesCustomer =
          selectedCustomer === 'semua' ? true : rec.namaPelanggan === selectedCustomer;
        return matchesSearch && matchesStatus && matchesCustomer;
      })
      .slice()
      .sort((a, b) => {
        if (dateOrder === 'terbaru') {
          return b.tanggalIso.localeCompare(a.tanggalIso) || b.sessionId.localeCompare(a.sessionId);
        }
        return a.tanggalIso.localeCompare(b.tanggalIso) || a.sessionId.localeCompare(b.sessionId);
      });
  }, [history, searchQuery, statusFilter, selectedCustomer, dateOrder]);

  const summaryStats = useMemo(() => {
    const totalCount = filteredHistory.length;
    const totalApprovedValue = filteredHistory.reduce((acc, r) => acc + r.totalDisetujui, 0);
    const fullApprovedCount = filteredHistory.filter((r) => r.status === 'Disetujui').length;
    return { totalCount, totalApprovedValue, fullApprovedCount };
  }, [filteredHistory]);

  return (
    <div className="space-y-5 print-container">
      {/* Header */}
      <div className="bg-white border border-[#CBD5E1] rounded-lg p-5">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Dasbor Pemilik Bengkel &amp; Riwayat Kesepakatan
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Arsip persetujuan servis pelanggan lengkap dengan bukti foto, rincian biaya, dan tanda
          tangan digital.
        </p>

        {/* Clean 3-column Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-200">
          <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200">
            <p className="text-xs font-medium text-slate-600">Total Kesepakatan</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
              {summaryStats.totalCount} Sesi
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200">
            <p className="text-xs font-medium text-slate-600">Disetujui Penuh</p>
            <p className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5">
              {summaryStats.fullApprovedCount} Sesi
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200">
            <p className="text-xs font-medium text-slate-600">Total Nilai Disetujui</p>
            <p className="text-xl font-bold text-[#2563EB] tabular-nums mt-0.5">
              {formatRupiah(summaryStats.totalApprovedValue)}
            </p>
          </div>
        </div>
      </div>

      {/* Search & 3 Filter Buttons */}
      <div className="bg-white border border-[#CBD5E1] rounded-lg p-4 space-y-3 no-print">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pelanggan / ID sesi"
              aria-label="Cari pelanggan atau ID sesi"
              className="w-full min-h-[44px] pl-10 pr-3.5 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setActivePanel((p) => (p === 'tanggal' ? null : 'tanggal'))}
              className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activePanel === 'tanggal'
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-slate-700 border-[#CBD5E1] hover:bg-slate-50'
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Tanggal</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePanel((p) => (p === 'pelanggan' ? null : 'pelanggan'))}
              className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activePanel === 'pelanggan'
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-slate-700 border-[#CBD5E1] hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Pelanggan</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePanel((p) => (p === 'status' ? null : 'status'))}
              className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activePanel === 'status'
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-slate-700 border-[#CBD5E1] hover:bg-slate-50'
              }`}
            >
              <Filter className="w-4 h-4 shrink-0" />
              <span>Status</span>
            </button>
          </div>
        </div>

        {/* Contextual Filter Bar */}
        {activePanel === 'tanggal' && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-600 mr-1">Urutkan Tanggal:</span>
            <button
              type="button"
              onClick={() => setDateOrder('terbaru')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                dateOrder === 'terbaru'
                  ? 'bg-blue-50 text-[#2563EB] border-[#2563EB]'
                  : 'bg-white text-slate-700 border-[#CBD5E1]'
              }`}
            >
              Terbaru
            </button>
            <button
              type="button"
              onClick={() => setDateOrder('terlama')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                dateOrder === 'terlama'
                  ? 'bg-blue-50 text-[#2563EB] border-[#2563EB]'
                  : 'bg-white text-slate-700 border-[#CBD5E1]'
              }`}
            >
              Terlama
            </button>
          </div>
        )}

        {activePanel === 'pelanggan' && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-600 mr-1">Filter Pelanggan:</span>
            <button
              type="button"
              onClick={() => setSelectedCustomer('semua')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                selectedCustomer === 'semua'
                  ? 'bg-blue-50 text-[#2563EB] border-[#2563EB]'
                  : 'bg-white text-slate-700 border-[#CBD5E1]'
              }`}
            >
              Semua Pelanggan
            </button>
            {uniqueCustomers.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setSelectedCustomer(name)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                  selectedCustomer === name
                    ? 'bg-blue-50 text-[#2563EB] border-[#2563EB]'
                    : 'bg-white text-slate-700 border-[#CBD5E1]'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        )}

        {activePanel === 'status' && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-600 mr-1">Filter Status:</span>
            {(['semua', 'Disetujui', 'Disetujui Sebagian', 'Ditolak'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                  statusFilter === st
                    ? 'bg-blue-50 text-[#2563EB] border-[#2563EB]'
                    : 'bg-white text-slate-700 border-[#CBD5E1]'
                }`}
              >
                {st === 'semua' ? 'Semua Status' : st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Deal History Cards */}
      {filteredHistory.length === 0 ? (
        <div className="bg-white border border-[#CBD5E1] rounded-lg p-8 text-center">
          <p className="text-base font-semibold text-slate-900">
            Tidak ada riwayat kesepakatan yang cocok
          </p>
          <p className="text-sm text-slate-600 mt-1">
            Coba bersihkan kata kunci pencarian atau pilih filter status lainnya.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((rec) => (
            <button
              key={rec.id}
              type="button"
              onClick={() => onSelectDeal(rec.id)}
              className="w-full text-left bg-white border border-[#CBD5E1] hover:border-[#2563EB] rounded-lg p-4 sm:p-5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm sm:text-base font-bold text-slate-900">
                    <span className="font-mono">{rec.sessionId}</span> • {rec.namaPelanggan} •{' '}
                    {rec.tanggalDisplay}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600">
                  {rec.jenisKendaraan} · <span className="font-mono">{rec.platNomor}</span> ·{' '}
                  <span className="tabular-nums">{rec.items.length} item servis</span>
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <div className="text-left sm:text-right">
                  <StatusLabel status={rec.status} />
                  <p className="text-sm font-bold text-slate-900 tabular-nums mt-1.5">
                    {formatRupiah(rec.totalDisetujui)}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 shrink-0 no-print" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Bottom Print / PDF Action */}
      <div className="pt-2 no-print">
        <button
          type="button"
          onClick={() => window.print()}
          className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Printer className="w-4 h-4 shrink-0" />
          <span>Unduh / Cetak (PDF)</span>
        </button>
      </div>
    </div>
  );
};
