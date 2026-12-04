import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Send, ShieldCheck } from 'lucide-react';
import {
  ServiceAction,
  ServiceOptionItem,
  ServicePriority,
  ServiceSession,
} from '../../types';
import { formatRupiah, getConditionOrder, hitungTotalEstimasiBiaya } from '../../utils/algorithms';
import { ConditionIndicator } from '../shared/ConditionIndicator';
import { StatusLabel } from '../shared/StatusLabel';
import { WorkshopImage } from '../shared/WorkshopImage';

interface ServiceCostBuilderViewProps {
  session: ServiceSession;
  onBack: () => void;
  onSaveAndSend: (
    sessionId: string,
    pilihanServis: ServiceOptionItem[],
    totalEstimasi: number
  ) => void;
}

const DEFAULT_COST_BY_COMPONENT: Record<string, { jasa: number; part: number }> = {
  'Kampas Rem Depan': { jasa: 25000, part: 65000 },
  'Rantai & Gir': { jasa: 35000, part: 145000 },
  'Filter Udara': { jasa: 15000, part: 45000 },
  'Oli Mesin': { jasa: 15000, part: 60000 },
  'Ban Depan & Belakang': { jasa: 30000, part: 225000 },
  'Busi & Pengapian': { jasa: 15000, part: 35000 },
};

export const ServiceCostBuilderView: React.FC<ServiceCostBuilderViewProps> = ({
  session,
  onBack,
  onSaveAndSend,
}) => {
  // Initialize service options from Kuning & Merah components (or reuse existing pilihanServis)
  const initialItems = useMemo<ServiceOptionItem[]>(() => {
    const problematic = session.komponen
      .filter(
        (c) =>
          c.statusDokumentasi === 'Terdokumentasi' &&
          (c.kondisi === 'merah' || c.kondisi === 'kuning')
      )
      .slice()
      .sort((a, b) => getConditionOrder(a.kondisi) - getConditionOrder(b.kondisi));

    return problematic.map((comp, idx) => {
      const existing = session.pilihanServis.find((p) => p.komponenId === comp.id);
      if (existing) {
        return existing;
      }
      const preset = DEFAULT_COST_BY_COMPONENT[comp.nama] || { jasa: 25000, part: 75000 };
      const priority: ServicePriority = comp.kondisi === 'merah' ? 'Tinggi' : 'Sedang';
      return {
        id: `srv-${session.id}-${idx + 1}`,
        komponenId: comp.id,
        namaKomponen: comp.nama,
        kondisi: comp.kondisi!,
        fotoUrl: comp.fotoUrl,
        catatanMekanik: comp.catatan,
        risikoPenundaan: comp.risikoPenundaan,
        tindakan: 'Penggantian',
        prioritas: priority,
        biayaJasa: preset.jasa,
        biayaPart: preset.part,
        subtotal: preset.jasa + preset.part,
        keputusanPelanggan: null,
      };
    });
  }, [session]);

  const [items, setItems] = useState<ServiceOptionItem[]>(initialItems);
  const [errorMsg, setErrorMsg] = useState('');
  const [sentNotice, setSentNotice] = useState('');

  const costResult = useMemo(() => hitungTotalEstimasiBiaya(items), [items]);

  const updateItemField = <K extends keyof ServiceOptionItem>(
    id: string,
    field: K,
    value: ServiceOptionItem[K]
  ) => {
    setErrorMsg('');
    setSentNotice('');
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, [field]: value };
        const jasa = typeof next.biayaJasa === 'number' && !Number.isNaN(next.biayaJasa) ? next.biayaJasa : 0;
        const part = typeof next.biayaPart === 'number' && !Number.isNaN(next.biayaPart) ? next.biayaPart : 0;
        next.subtotal = Math.max(0, jasa) + Math.max(0, part);
        return next;
      })
    );
  };

  const handleNumberChange = (id: string, field: 'biayaJasa' | 'biayaPart', raw: string) => {
    if (raw.trim() === '') {
      updateItemField(id, field, null);
      return;
    }
    const parsed = Number(raw);
    updateItemField(id, field, Number.isNaN(parsed) ? Number.NaN : parsed);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSentNotice('');

    if (items.length === 0) {
      setErrorMsg('Tidak ada komponen bermasalah (Kuning/Merah) untuk dikirim.');
      return;
    }

    const result = hitungTotalEstimasiBiaya(items);
    if (!result.ok) {
      setErrorMsg(result.error || 'Nilai biaya tidak valid');
      return;
    }

    const finalizedItems = items.map((item) => ({
      ...item,
      subtotal: result.subtotals[item.id] ?? 0,
      keputusanPelanggan: null,
    }));

    onSaveAndSend(session.id, finalizedItems, result.total);
    setSentNotice('Lembar rekomendasi dan estimasi biaya berhasil dikirim ke Pelanggan.');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-700"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-600">{session.id}</span>
            <StatusLabel status={session.status} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
            Susun Pilihan Servis &amp; Biaya
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            {session.namaPelanggan} · {session.jenisKendaraan} ·{' '}
            <span className="font-mono">{session.platNomor}</span>
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#CBD5E1] rounded-lg p-6 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 text-[#22C55E] mx-auto" />
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Tidak Ada Komponen Kuning atau Merah
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Semua komponen yang terdokumentasi berada pada kondisi Hijau (Normal / Baik), atau
            dokumentasi komponen belum dilengkapi.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-5 py-2.5 bg-[#2563EB] text-white text-sm font-semibold rounded-lg"
          >
            Kembali ke Inspeksi Komponen
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {items.map((item) => {
            const jasaVal = item.biayaJasa === null || Number.isNaN(item.biayaJasa) ? '' : String(item.biayaJasa);
            const partVal = item.biayaPart === null || Number.isNaN(item.biayaPart) ? '' : String(item.biayaPart);
            const validRow =
              typeof item.biayaJasa === 'number' &&
              !Number.isNaN(item.biayaJasa) &&
              item.biayaJasa >= 0 &&
              typeof item.biayaPart === 'number' &&
              !Number.isNaN(item.biayaPart) &&
              item.biayaPart >= 0;
            const rowSubtotal = validRow ? item.biayaJasa! + item.biayaPart! : null;

            return (
              <div
                key={item.id}
                className="bg-white border border-[#CBD5E1] rounded-lg p-4 sm:p-5 space-y-4"
              >
                {/* Component Identity */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-16 h-12 rounded-lg overflow-hidden border border-[#CBD5E1] shrink-0">
                      <WorkshopImage
                        src={item.fotoUrl}
                        alt={item.namaKomponen}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900 truncate">
                        {item.namaKomponen}
                      </h2>
                      <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                        {item.catatanMekanik}
                      </p>
                    </div>
                  </div>
                  <ConditionIndicator kondisi={item.kondisi} variant="compact" />
                </div>

                {/* Form Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label
                      htmlFor={`tindakan-${item.id}`}
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Tindakan
                    </label>
                    <select
                      id={`tindakan-${item.id}`}
                      value={item.tindakan}
                      onChange={(e) =>
                        updateItemField(item.id, 'tindakan', e.target.value as ServiceAction)
                      }
                      className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    >
                      <option value="Penggantian">Penggantian</option>
                      <option value="Perbaikan">Perbaikan</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`prioritas-${item.id}`}
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Prioritas
                    </label>
                    <select
                      id={`prioritas-${item.id}`}
                      value={item.prioritas}
                      onChange={(e) =>
                        updateItemField(item.id, 'prioritas', e.target.value as ServicePriority)
                      }
                      className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    >
                      <option value="Tinggi">Tinggi</option>
                      <option value="Sedang">Sedang</option>
                      <option value="Rendah">Rendah</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`jasa-${item.id}`}
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Biaya Jasa (Rp)
                    </label>
                    <input
                      id={`jasa-${item.id}`}
                      type="number"
                      value={jasaVal}
                      onChange={(e) => handleNumberChange(item.id, 'biayaJasa', e.target.value)}
                      placeholder="0"
                      className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`part-${item.id}`}
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Biaya Sparepart (Rp)
                    </label>
                    <input
                      id={`part-${item.id}`}
                      type="number"
                      value={partVal}
                      onChange={(e) => handleNumberChange(item.id, 'biayaPart', e.target.value)}
                      placeholder="0"
                      className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                </div>

                {/* Subtotal */}
                <div className="text-right pt-2 border-t border-slate-100">
                  <span className="text-sm font-bold text-slate-900 tabular-nums">
                    Subtotal:{' '}
                    {rowSubtotal !== null ? formatRupiah(rowSubtotal) : 'Nilai biaya tidak valid'}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Total & Submit Footer */}
          <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-sm sm:text-base font-semibold text-slate-800">
                Total Estimasi Biaya
              </span>
              <span className="text-xl sm:text-2xl font-bold text-[#2563EB] tabular-nums">
                {costResult.ok ? formatRupiah(costResult.total) : 'Rp —'}
              </span>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 font-semibold"
              >
                {errorMsg}
              </div>
            )}

            {sentNotice && (
              <div
                role="status"
                className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 font-semibold flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{sentNotice}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] px-5 py-3 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>Simpan dan Kirim ke Pelanggan</span>
            </button>

            <p className="text-center text-xs sm:text-sm text-slate-600">
              Status sesi saat ini: <strong className="text-slate-900">{session.status}</strong>
            </p>
          </div>
        </form>
      )}
    </div>
  );
};
