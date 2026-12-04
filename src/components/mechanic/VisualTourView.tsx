import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, ShieldCheck } from 'lucide-react';
import { ServiceSession } from '../../types';
import { getConditionOrder } from '../../utils/algorithms';
import { ConditionIndicator } from '../shared/ConditionIndicator';
import { WorkshopImage } from '../shared/WorkshopImage';

interface VisualTourViewProps {
  session: ServiceSession;
  onFinishTour: () => void;
  onProceedToCostBuilder: () => void;
}

export const VisualTourView: React.FC<VisualTourViewProps> = ({
  session,
  onFinishTour,
  onProceedToCostBuilder,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Automatic sorting rule: Merah -> Kuning -> Hijau
  const sortedComponents = useMemo(() => {
    return session.komponen
      .filter((c) => c.statusDokumentasi === 'Terdokumentasi' && c.kondisi !== null)
      .slice()
      .sort((a, b) => getConditionOrder(a.kondisi) - getConditionOrder(b.kondisi));
  }, [session.komponen]);

  const allGreen = useMemo(() => {
    return (
      sortedComponents.length > 0 &&
      sortedComponents.every((comp) => comp.kondisi === 'hijau')
    );
  }, [sortedComponents]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formatTimer = (totalSec: number) => {
    const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const currentComp = sortedComponents[currentIndex];
  const totalItems = sortedComponents.length;

  return (
    <div className="max-w-3xl mx-auto bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
      {/* Royal Blue Tour Header */}
      <div className="bg-[#2563EB] text-white px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-blue-100 truncate">
            {session.namaPelanggan} · {session.jenisKendaraan} ({session.platNomor})
          </p>
          <h1 className="text-base sm:text-lg font-bold tracking-tight">
            Tur Visual • Komponen {totalItems > 0 ? `${currentIndex + 1}/${totalItems}` : '0/0'}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700/70 border border-blue-400/40 font-mono text-sm font-semibold tabular-nums shrink-0">
          <Clock className="w-4 h-4" />
          <span>{formatTimer(elapsedSeconds)}</span>
        </div>
      </div>

      {/* Tour Body */}
      <div className="p-4 sm:p-6 space-y-5">
        {totalItems === 0 ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900">
              Belum ada komponen yang terdokumentasi untuk Tur Visual.
            </p>
            <button
              type="button"
              onClick={onFinishTour}
              className="min-h-[44px] px-5 py-2.5 bg-[#2563EB] text-white text-sm font-semibold rounded-lg"
            >
              Kembali ke Dokumentasi
            </button>
          </div>
        ) : (
          <>
            {allGreen && (
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#22C55E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-emerald-900">
                    Semua Komponen dalam Kondisi Baik (Hijau)
                  </p>
                  <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
                    Tidak ditemukan komponen berkondisi Kuning maupun Merah. Kendaraan aman digunakan
                    dan hanya memerlukan perawatan rutin berkala.
                  </p>
                </div>
              </div>
            )}

            {/* Ordering Note */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Urutan otomatis: Merah → Kuning → Hijau</span>
              <span className="font-mono tabular-nums">Target penjelasan: 1 menit</span>
            </div>

            {/* Full-Width Photo */}
            <div className="rounded-lg border border-[#CBD5E1] overflow-hidden bg-slate-100">
              <WorkshopImage
                src={currentComp.fotoUrl}
                alt={`Foto bukti ${currentComp.nama}`}
                className="w-full h-64 sm:h-96 object-cover"
              />
            </div>

            {/* Condition Indicator + Component Title */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {currentComp.nama}
              </h2>
              {currentComp.kondisi && <ConditionIndicator kondisi={currentComp.kondisi} />}
            </div>

            {/* Mechanic Notes Box */}
            <div className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                Catatan Mekanik
              </p>
              <p className="text-sm sm:text-base text-slate-900 leading-relaxed">
                {currentComp.catatan || 'Tidak ada catatan tambahan.'}
              </p>
            </div>

            {/* 3 Parallel Navigation Buttons */}
            <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="min-h-[46px] px-3 py-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Sebelumnya</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) => Math.min(totalItems - 1, prev + 1))
                }
                disabled={currentIndex >= totalItems - 1}
                className="min-h-[46px] px-3 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onProceedToCostBuilder}
                className="min-h-[46px] px-3 py-2.5 rounded-lg bg-[#22C55E] hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Selesai</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
