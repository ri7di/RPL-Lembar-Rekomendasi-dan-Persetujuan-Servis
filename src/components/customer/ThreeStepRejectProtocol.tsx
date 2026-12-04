import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, Check, ChevronRight } from 'lucide-react';
import { RejectionAlternative, ServiceOptionItem } from '../../types';
import { formatRupiah } from '../../utils/algorithms';
import { ConditionIndicator } from '../shared/ConditionIndicator';
import { WorkshopImage } from '../shared/WorkshopImage';

interface ThreeStepRejectProtocolProps {
  item: ServiceOptionItem;
  onCancel: () => void;
  onComplete: (result: {
    action: 'ekonomis' | 'tolak';
    opsiAlternatif: RejectionAlternative;
    alasanPenolakan?: string;
    newBiayaPart?: number;
    newTindakan?: 'Penggantian' | 'Perbaikan';
  }) => void;
}

export const ThreeStepRejectProtocol: React.FC<ThreeStepRejectProtocolProps> = ({
  item,
  onCancel,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedOption, setSelectedOption] = useState<RejectionAlternative>('ekonomis');
  const [reasonText, setReasonText] = useState('');
  const [stepError, setStepError] = useState('');

  // Economical option calculation: reduce sparepart cost by 40% (rounded to nearest 1,000)
  const economicalPricing = useMemo(() => {
    const jasa = item.biayaJasa ?? 0;
    const originalPart = item.biayaPart ?? 0;
    const reducedPart =
      originalPart > 0 ? Math.max(10000, Math.round((originalPart * 0.6) / 1000) * 1000) : 0;
    const newSubtotal = jasa + reducedPart;
    return {
      jasa,
      reducedPart,
      newSubtotal,
      savings: Math.max(0, item.subtotal - newSubtotal),
    };
  }, [item]);

  const handleNextFromStep2 = () => {
    setStepError('');
    if (selectedOption === 'tetap_tolak' && !reasonText.trim()) {
      setStepError('Mohon isi alasan penolakan agar bengkel dapat mencatat keputusan Anda.');
      return;
    }
    setStep(3);
  };

  const handleFinalConfirm = () => {
    if (selectedOption === 'ekonomis') {
      onComplete({
        action: 'ekonomis',
        opsiAlternatif: 'ekonomis',
        newBiayaPart: economicalPricing.reducedPart,
        newTindakan: 'Perbaikan',
      });
      return;
    }

    const finalReason =
      selectedOption === 'jadwalkan_ulang'
        ? 'Dijadwalkan ulang pada kunjungan servis berikutnya.'
        : reasonText.trim();

    onComplete({
      action: 'tolak',
      opsiAlternatif: selectedOption,
      alasanPenolakan: finalReason,
    });
  };

  const stepsMeta = [
    { num: 1, label: 'Tinjau Bukti' },
    { num: 2, label: 'Alternatif' },
    { num: 3, label: 'Konfirmasi' },
  ] as const;

  return (
    <div className="max-w-3xl mx-auto bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
      {/* Header & Horizontal Stepper */}
      <div className="bg-[#2563EB] text-white px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="min-w-0">
            <p className="text-xs text-blue-100">Protokol Penolakan Item Servis</p>
            <h1 className="text-base sm:text-lg font-bold truncate">{item.namaKomponen}</h1>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[36px] px-3 py-1 rounded-lg bg-blue-700/70 hover:bg-blue-800 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            Batal
          </button>
        </div>

        {/* Horizontal 3-Step Stepper */}
        <div className="grid grid-cols-3 gap-2" aria-label="Tahapan protokol 3 langkah">
          {stepsMeta.map((s) => {
            const active = step === s.num;
            const passed = step > s.num;
            return (
              <div
                key={s.num}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold border ${
                  active
                    ? 'bg-white text-[#2563EB] border-white'
                    : passed
                    ? 'bg-blue-700 text-white border-blue-400'
                    : 'bg-blue-800/40 text-blue-100 border-blue-500/40'
                }`}
              >
                <span className="shrink-0">({s.num})</span>
                <span className="truncate">{s.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="p-4 sm:p-6 space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                1. Tinjau Bukti Visual Komponen
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Periksa kembali kondisi aktual komponen dari hasil dokumentasi mekanik sebelum
                memutuskan penolakan.
              </p>
            </div>

            <div className="rounded-lg border border-[#CBD5E1] overflow-hidden bg-slate-100">
              <WorkshopImage
                src={item.fotoUrl}
                alt={`Bukti visual ${item.namaKomponen}`}
                className="w-full h-56 sm:h-80 object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <ConditionIndicator kondisi={item.kondisi} />
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                Estimasi: {formatRupiah(item.subtotal)}
              </span>
            </div>

            <div className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                Catatan Mekanik
              </p>
              <p className="text-sm text-slate-900 leading-relaxed">{item.catatanMekanik}</p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[44px] px-5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                <span>Lanjut ke Alternatif</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                2. Pertimbangkan Risiko &amp; Pilihan Alternatif
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Pilih opsi yang paling sesuai dengan kebutuhan dan anggaran Anda saat ini.
              </p>
            </div>

            {/* Pink Warning Box */}
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-red-900">Risiko jika ditunda:</p>
                <p className="text-xs sm:text-sm text-red-800 mt-0.5 leading-relaxed">
                  {item.risikoPenundaan}
                </p>
              </div>
            </div>

            {/* 3 Radio Cards */}
            <div className="space-y-2.5" role="radiogroup" aria-label="Alternatif penolakan">
              <label
                className={`block p-4 rounded-lg border cursor-pointer transition-colors ${
                  selectedOption === 'ekonomis'
                    ? 'border-[#2563EB] bg-blue-50/70'
                    : 'border-[#CBD5E1] bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="opsi-alternatif"
                    value="ekonomis"
                    checked={selectedOption === 'ekonomis'}
                    onChange={() => {
                      setSelectedOption('ekonomis');
                      setStepError('');
                    }}
                    className="mt-1 w-4 h-4 accent-[#2563EB]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        Opsi lebih ekonomis
                      </span>
                      <span className="text-xs font-bold text-[#2563EB] tabular-nums">
                        Hemat {formatRupiah(economicalPricing.savings)} →{' '}
                        {formatRupiah(economicalPricing.newSubtotal)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Gunakan paket perbaikan / suku cadang ekonomis berkualitas standar agar tetap
                      aman dengan biaya lebih hemat.
                    </p>
                  </div>
                </div>
              </label>

              <label
                className={`block p-4 rounded-lg border cursor-pointer transition-colors ${
                  selectedOption === 'jadwalkan_ulang'
                    ? 'border-[#2563EB] bg-blue-50/70'
                    : 'border-[#CBD5E1] bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="opsi-alternatif"
                    value="jadwalkan_ulang"
                    checked={selectedOption === 'jadwalkan_ulang'}
                    onChange={() => {
                      setSelectedOption('jadwalkan_ulang');
                      setStepError('');
                    }}
                    className="mt-1 w-4 h-4 accent-[#2563EB]"
                  />
                  <div>
                    <span className="text-sm font-bold text-slate-900">
                      Jadwalkan ulang servis
                    </span>
                    <p className="text-xs text-slate-600 mt-1">
                      Tunda pengerjaan kali ini dan catat untuk dikerjakan pada jadwal servis
                      berikutnya.
                    </p>
                  </div>
                </div>
              </label>

              <label
                className={`block p-4 rounded-lg border cursor-pointer transition-colors ${
                  selectedOption === 'tetap_tolak'
                    ? 'border-[#2563EB] bg-blue-50/70'
                    : 'border-[#CBD5E1] bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="opsi-alternatif"
                    value="tetap_tolak"
                    checked={selectedOption === 'tetap_tolak'}
                    onChange={() => {
                      setSelectedOption('tetap_tolak');
                      setStepError('');
                    }}
                    className="mt-1 w-4 h-4 accent-[#2563EB]"
                  />
                  <div className="flex-1">
                    <span className="text-sm font-bold text-slate-900">
                      Tetap tolak (isi alasan)
                    </span>
                    <p className="text-xs text-slate-600 mt-1">
                      Tolak rekomendasi komponen ini dan tuliskan alasan untuk arsip kesepakatan.
                    </p>
                  </div>
                </div>
              </label>
            </div>

            {selectedOption === 'tetap_tolak' && (
              <div>
                <label
                  htmlFor="alasan-penolakan"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Alasan Penolakan <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="alasan-penolakan"
                  rows={2}
                  value={reasonText}
                  onChange={(e) => {
                    setReasonText(e.target.value);
                    setStepError('');
                  }}
                  placeholder="Contoh: Akan diganti sendiri atau masih cukup untuk pemakaian jarak dekat"
                  className="w-full px-3.5 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            )}

            {stepError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 font-medium"
              >
                {stepError}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>
              <button
                type="button"
                onClick={handleNextFromStep2}
                className="min-h-[44px] px-5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                <span>Lanjut</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                3. Konfirmasi Keputusan Item Servis
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Tinjau ringkasan keputusan Anda sebelum kembali ke Lembar Persetujuan Servis.
              </p>
            </div>

            <div className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-slate-600">Komponen</span>
                <span className="font-bold text-slate-900">{item.namaKomponen}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-600">Pilihan Anda</span>
                <span className="font-bold text-slate-900">
                  {selectedOption === 'ekonomis'
                    ? 'Opsi lebih ekonomis (Disetujui dengan biaya hemat)'
                    : selectedOption === 'jadwalkan_ulang'
                    ? 'Tolak — Jadwalkan ulang servis'
                    : 'Tetap tolak'}
                </span>
              </div>
              {selectedOption === 'ekonomis' ? (
                <div className="flex justify-between gap-3 pt-2 border-t border-slate-200">
                  <span className="text-slate-600">Biaya Baru</span>
                  <span className="font-bold text-[#2563EB] tabular-nums">
                    {formatRupiah(economicalPricing.newSubtotal)}
                  </span>
                </div>
              ) : (
                <div className="pt-2 border-t border-slate-200">
                  <span className="block text-xs font-semibold text-slate-500 mb-0.5">
                    Alasan Tercatat:
                  </span>
                  <p className="text-slate-800">
                    {selectedOption === 'jadwalkan_ulang'
                      ? 'Dijadwalkan ulang pada kunjungan servis berikutnya.'
                      : reasonText.trim()}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>
              <button
                type="button"
                onClick={handleFinalConfirm}
                className={`min-h-[46px] px-5 py-2.5 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-1.5 ${
                  selectedOption === 'ekonomis'
                    ? 'bg-[#2563EB] hover:bg-blue-700'
                    : 'bg-[#EF4444] hover:bg-red-600'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>
                  {selectedOption === 'ekonomis'
                    ? 'Terapkan Opsi Ekonomis'
                    : 'Konfirmasi Penolakan'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
