import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Calculator, Play, Plus, Search, Wrench } from 'lucide-react';
import { ServiceSession, SessionStatus } from '../../types';
import { formatRupiah } from '../../utils/algorithms';
import { StatusLabel } from '../shared/StatusLabel';

interface MechanicHomeProps {
  sessions: ServiceSession[];
  onCreateNew: () => void;
  onOpenInspection: (sessionId: string) => void;
  onOpenTour: (sessionId: string) => void;
  onOpenCostBuilder: (sessionId: string) => void;
}

const FILTER_OPTIONS: { label: string; value: 'semua' | SessionStatus }[] = [
  { label: 'Semua Sesi', value: 'semua' },
  { label: 'Dalam Inspeksi', value: 'Dalam Inspeksi' },
  { label: 'Menunggu Rekomendasi', value: 'Menunggu Rekomendasi' },
  { label: 'Menunggu Persetujuan', value: 'Menunggu Persetujuan' },
  { label: 'Selesai', value: 'Disetujui' },
];

export const MechanicHome: React.FC<MechanicHomeProps> = ({
  sessions,
  onCreateNew,
  onOpenInspection,
  onOpenTour,
  onOpenCostBuilder,
}) => {
  const [statusFilter, setStatusFilter] = useState<'semua' | SessionStatus>('semua');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      const matchesStatus =
        statusFilter === 'semua'
          ? true
          : statusFilter === 'Disetujui'
          ? s.status === 'Disetujui' || s.status === 'Disetujui Sebagian' || s.status === 'Ditolak'
          : s.status === statusFilter;

      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.namaPelanggan.toLowerCase().includes(q) ||
        s.platNomor.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.jenisKendaraan.toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  }, [sessions, statusFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-[#CBD5E1] rounded-lg p-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Beranda Mekanik &amp; Daftar Sesi Servis
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Kelola inspeksi komponen, jalankan tur visual 1 menit, dan susun estimasi biaya servis.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="min-h-[44px] px-4 py-2.5 bg-[#2563EB] hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>+ Buat Sesi Servis Baru</span>
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {FILTER_OPTIONS.map((opt) => {
            const active = statusFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-white text-slate-700 border-[#CBD5E1] hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari pelanggan, plat, atau ID..."
            aria-label="Cari sesi servis"
            className="w-full min-h-[44px] pl-9 pr-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
      </div>

      {/* Session List */}
      {filteredSessions.length === 0 ? (
        <div className="bg-white border border-[#CBD5E1] rounded-lg p-8 text-center">
          <Wrench className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-base font-semibold text-slate-900">Tidak ada sesi servis ditemukan</p>
          <p className="text-sm text-slate-600 mt-1 mb-4">
            Ubah filter pencarian atau buat sesi servis baru untuk memulai inspeksi kendaraan.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="min-h-[44px] px-4 py-2 bg-[#2563EB] text-white text-sm font-semibold rounded-lg hover:bg-blue-700"
          >
            + Buat Sesi Servis Baru
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSessions.map((session) => {
            const totalComp = session.komponen.length;
            const documentedComp = session.komponen.filter(
              (c) => c.statusDokumentasi === 'Terdokumentasi'
            ).length;
            const merahCount = session.komponen.filter((c) => c.kondisi === 'merah').length;
            const kuningCount = session.komponen.filter((c) => c.kondisi === 'kuning').length;

            return (
              <article
                key={session.id}
                className="bg-white border border-[#CBD5E1] rounded-lg p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono mb-1">
                        <span className="font-semibold text-slate-700">{session.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{session.tanggalMasuk}</span>
                      </div>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                        {session.namaPelanggan}
                      </h2>
                    </div>
                    <StatusLabel status={session.status} />
                  </div>

                  <p className="text-sm font-medium text-slate-800">
                    {session.jenisKendaraan} ·{' '}
                    <span className="font-mono">{session.platNomor}</span> ·{' '}
                    <span className="tabular-nums">
                      {session.kilometer.toLocaleString('id-ID')} km
                    </span>
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 line-clamp-2">
                    Keluhan: {session.keluhan}
                  </p>

                  {/* Progress Metadata */}
                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
                    <span>
                      Komponen: <strong className="text-slate-900">{documentedComp}/{totalComp}</strong> terdokumentasi
                    </span>
                    {(merahCount > 0 || kuningCount > 0) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          Temuan:{' '}
                          {merahCount > 0 && (
                            <span className="font-semibold text-red-700">{merahCount} Merah</span>
                          )}
                          {merahCount > 0 && kuningCount > 0 && ', '}
                          {kuningCount > 0 && (
                            <span className="font-semibold text-amber-800">{kuningCount} Kuning</span>
                          )}
                        </span>
                      </>
                    )}
                    {session.totalEstimasi > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#2563EB]">
                          Estimasi {formatRupiah(session.totalEstimasi)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => onOpenInspection(session.id)}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <ClipboardCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <span>Dokumentasi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenTour(session.id)}
                    disabled={documentedComp === 0}
                    className="min-h-[44px] px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <span>Tur Visual</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCostBuilder(session.id)}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Calculator className="w-4 h-4 shrink-0" />
                    <span>Susun Biaya</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
