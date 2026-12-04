import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, FileCheck2, X } from 'lucide-react';
import { RejectionAlternative, ServiceOptionItem, ServiceSession } from '../../types';
import { evaluasiPersetujuanServis, formatRupiah } from '../../utils/algorithms';
import { ConditionIndicator } from '../shared/ConditionIndicator';
import { StatusLabel } from '../shared/StatusLabel';
import { WorkshopImage } from '../shared/WorkshopImage';
import { SignaturePad } from './SignaturePad';
import { ThreeStepRejectProtocol } from './ThreeStepRejectProtocol';

interface CustomerApprovalViewProps {
  sessions: ServiceSession[];
  onConfirmApproval: (payload: {
    sessionId: string;
    updatedItems: ServiceOptionItem[];
    status: 'Disetujui' | 'Disetujui Sebagian' | 'Ditolak';
    totalDisetujui: number;
    tandaTanganDataUrl: string;
  }) => void;
}

export const CustomerApprovalView: React.FC<CustomerApprovalViewProps> = ({
  sessions,
  onConfirmApproval,
}) => {
  const actionableSessions = useMemo(() => {
    const waiting = sessions.filter((s) => s.pilihanServis.length > 0);
    return waiting;
  }, [sessions]);

  const defaultSessionId = useMemo(() => {
    const pending = actionableSessions.find((s) => s.status === 'Menunggu Persetujuan');
    return pending?.id || actionableSessions[0]?.id || '';
  }, [actionableSessions]);

  const [selectedSessionId, setSelectedSessionId] = useState<string>(defaultSessionId);

  const activeSession = useMemo(() => {
    return (
      actionableSessions.find((s) => s.id === selectedSessionId) ||
      actionableSessions[0] ||
      null
    );
  }, [actionableSessions, selectedSessionId]);

  // Local working copy of decisions & signature per active session
  const [localItemsMap, setLocalItemsMap] = useState<Record<string, ServiceOptionItem[]>>({});
  const [signatureValid, setSignatureValid] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState('');
  const [rejectingItemId, setRejectingItemId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState('');
  const [successInfo, setSuccessInfo] = useState<{
    sessionId: string;
    status: string;
    total: number;
  } | null>(null);

  const workingItems = useMemo(() => {
    if (!activeSession) return [];
    return localItemsMap[activeSession.id] || activeSession.pilihanServis;
  }, [activeSession, localItemsMap]);

  const updateWorkingItems = (updater: (items: ServiceOptionItem[]) => ServiceOptionItem[]) => {
    if (!activeSession) return;
    setErrorBanner('');
    setSuccessInfo(null);
    setLocalItemsMap((prev) => {
      const base = prev[activeSession.id] || activeSession.pilihanServis;
      return {
        ...prev,
        [activeSession.id]: updater(base),
      };
    });
  };

  const totalDisetujui = useMemo(() => {
    return workingItems.reduce((sum, item) => {
      if (item.keputusanPelanggan === 'setuju') {
        return sum + item.subtotal;
      }
      return sum;
    }, 0);
  }, [workingItems]);

  const handleApproveItem = (itemId: string) => {
    updateWorkingItems((items) =>
      items.map((it) =>
        it.id === itemId
          ? {
              ...it,
              keputusanPelanggan: 'setuju',
              alasanPenolakan: undefined,
            }
          : it
      )
    );
  };

  const handleRejectComplete = (
    itemId: string,
    result: {
      action: 'ekonomis' | 'tolak';
      opsiAlternatif: RejectionAlternative;
      alasanPenolakan?: string;
      newBiayaPart?: number;
      newTindakan?: 'Penggantian' | 'Perbaikan';
    }
  ) => {
    updateWorkingItems((items) =>
      items.map((it) => {
        if (it.id !== itemId) return it;
        if (result.action === 'ekonomis') {
          const jasa = it.biayaJasa ?? 0;
          const part = result.newBiayaPart ?? it.biayaPart ?? 0;
          return {
            ...it,
            tindakan: result.newTindakan || 'Perbaikan',
            biayaPart: part,
            subtotal: jasa + part,
            keputusanPelanggan: 'setuju',
            opsiAlternatif: 'ekonomis',
            isEkonomis: true,
            alasanPenolakan: undefined,
          };
        }

        return {
          ...it,
          keputusanPelanggan: 'tolak',
          opsiAlternatif: result.opsiAlternatif,
          alasanPenolakan: result.alasanPenolakan,
        };
      })
    );
    setRejectingItemId(null);
  };

  const handleConfirmSubmit = () => {
    if (!activeSession) return;
    setErrorBanner('');

    const evaluation = evaluasiPersetujuanServis(workingItems, signatureValid);
    if (!evaluation.ok || !evaluation.status) {
      setErrorBanner(evaluation.error || 'Terjadi kesalahan validasi persetujuan.');
      return;
    }

    onConfirmApproval({
      sessionId: activeSession.id,
      updatedItems: workingItems,
      status: evaluation.status,
      totalDisetujui: evaluation.totalDisetujui,
      tandaTanganDataUrl: signatureDataUrl,
    });

    setSuccessInfo({
      sessionId: activeSession.id,
      status: evaluation.status,
      total: evaluation.totalDisetujui,
    });
  };

  if (!activeSession) {
    return (
      <div className="max-w-3xl mx-auto bg-white border border-[#CBD5E1] rounded-lg p-8 text-center">
        <FileCheck2 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
        <h1 className="text-lg font-bold text-slate-900">
          Belum Ada Lembar Rekomendasi Servis
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Mekanik belum mengirimkan rincian rekomendasi dan estimasi biaya untuk ditinjau.
        </p>
      </div>
    );
  }

  const rejectingItem = workingItems.find((it) => it.id === rejectingItemId);
  if (rejectingItem) {
    return (
      <ThreeStepRejectProtocol
        item={rejectingItem}
        onCancel={() => setRejectingItemId(null)}
        onComplete={(res) => handleRejectComplete(rejectingItem.id, res)}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header & Session Picker */}
      <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Lembar Rekomendasi &amp; Persetujuan Servis
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Periksa bukti foto tiap komponen, pilih Setuju atau Tolak, lalu bubuhkan tanda tangan
              digital Anda.
            </p>
          </div>
          <StatusLabel status={activeSession.status} />
        </div>

        {/* Session Selector if multiple */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm">
            <span className="font-bold text-slate-900">{activeSession.namaPelanggan}</span>
            <span className="text-slate-500 mx-2">·</span>
            <span className="text-slate-800">{activeSession.jenisKendaraan}</span>
            <span className="text-slate-500 mx-2">·</span>
            <span className="font-mono text-slate-800">{activeSession.platNomor}</span>
          </div>

          {actionableSessions.length > 1 && (
            <select
              aria-label="Pilih Sesi Servis"
              value={activeSession.id}
              onChange={(e) => {
                setSelectedSessionId(e.target.value);
                setSignatureValid(false);
                setSignatureDataUrl('');
                setErrorBanner('');
                setSuccessInfo(null);
              }}
              className="min-h-[40px] px-3 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-xs sm:text-sm font-medium text-slate-800"
            >
              {actionableSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} · {s.namaPelanggan} ({s.status})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Recommendation Items */}
      <div className="space-y-3">
        {workingItems.map((item) => {
          const isApproved = item.keputusanPelanggan === 'setuju';
          const isRejected = item.keputusanPelanggan === 'tolak';

          return (
            <article
              key={item.id}
              className={`bg-white border rounded-lg p-4 sm:p-5 transition-colors ${
                isApproved
                  ? 'border-[#22C55E]'
                  : isRejected
                  ? 'border-[#EF4444]'
                  : 'border-[#CBD5E1]'
              }`}
            >
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-full sm:w-40 h-40 sm:h-28 rounded-lg overflow-hidden border border-[#CBD5E1] shrink-0 bg-slate-100">
                  <WorkshopImage
                    src={item.fotoUrl}
                    alt={`Foto ${item.namaKomponen}`}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-slate-900">
                          {item.namaKomponen}
                          {item.isEkonomis && (
                            <span className="ml-2 text-xs font-semibold text-[#2563EB]">
                              (Opsi Ekonomis)
                            </span>
                          )}
                        </h2>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {item.tindakan} · Prioritas {item.prioritas}
                        </p>
                      </div>
                      <span className="text-base sm:text-lg font-bold text-slate-900 tabular-nums">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>

                    <div className="mt-2">
                      <ConditionIndicator kondisi={item.kondisi} variant="compact" />
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 mt-2">{item.catatanMekanik}</p>

                    {isRejected && item.alasanPenolakan && (
                      <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-2.5 py-1.5 mt-2">
                        Alasan penolakan: {item.alasanPenolakan}
                      </p>
                    )}
                  </div>

                  {/* Two Side-by-Side Decision Buttons: Setuju & Tolak */}
                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleApproveItem(item.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                        isApproved
                          ? 'bg-[#22C55E] text-white border-[#22C55E]'
                          : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50'
                      }`}
                    >
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Setuju</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRejectingItemId(item.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                        isRejected
                          ? 'bg-[#EF4444] text-white border-[#EF4444]'
                          : 'bg-white text-red-700 border-red-300 hover:bg-red-50'
                      }`}
                    >
                      <X className="w-4 h-4 shrink-0" />
                      <span>Tolak</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Summary + Digital Signature + Confirmation */}
      <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <p className="text-sm font-semibold text-slate-800">Total disetujui</p>
            <p className="text-xs text-slate-500">
              Dihitung otomatis dari item servis yang Anda pilih Setuju
            </p>
          </div>
          <span className="text-2xl font-bold text-[#2563EB] tabular-nums">
            {formatRupiah(totalDisetujui)}
          </span>
        </div>

        <SignaturePad
          key={activeSession.id}
          hasSignature={signatureValid}
          onSignatureChange={(isValid, dataUrl) => {
            setSignatureValid(isValid);
            setSignatureDataUrl(dataUrl);
            if (isValid) setErrorBanner('');
          }}
        />

        {errorBanner && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 font-semibold"
          >
            {errorBanner}
          </div>
        )}

        {successInfo && (
          <div
            role="status"
            className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1"
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-[#22C55E] shrink-0" />
              <span>Persetujuan Servis Berhasil Dicatat</span>
            </div>
            <p className="text-xs sm:text-sm">
              Sesi <strong className="font-mono">{successInfo.sessionId}</strong> berstatus{' '}
              <strong>{successInfo.status}</strong> dengan total disetujui{' '}
              <strong className="tabular-nums">{formatRupiah(successInfo.total)}</strong> dan telah
              masuk ke Riwayat Kesepakatan.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleConfirmSubmit}
          className="w-full min-h-[48px] px-5 py-3 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          Konfirmasi
        </button>
      </div>
    </div>
  );
};
