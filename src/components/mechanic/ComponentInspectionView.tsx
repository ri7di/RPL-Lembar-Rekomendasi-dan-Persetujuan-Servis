import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronRight,
  ImagePlus,
  Play,
  Plus,
  Upload,
} from 'lucide-react';
import { PRESET_WORKSHOP_PHOTOS } from '../../data/initialData';
import { ComponentInspection, ConditionLevel, ServiceSession } from '../../types';
import { ConditionIndicator } from '../shared/ConditionIndicator';
import { StatusLabel } from '../shared/StatusLabel';
import { WorkshopImage } from '../shared/WorkshopImage';

interface ComponentInspectionViewProps {
  session: ServiceSession;
  onBack: () => void;
  onSaveComponent: (sessionId: string, updatedComponent: ComponentInspection) => void;
  onAddCustomComponent: (sessionId: string, namaKomponen: string) => void;
  onCompleteInspection: (sessionId: string) => void;
  onStartVisualTour: (sessionId: string) => void;
}

const CONDITION_OPTIONS: {
  value: ConditionLevel;
  title: string;
  desc: string;
  dotColor: string;
  activeBorder: string;
  activeBg: string;
}[] = [
  {
    value: 'hijau',
    title: 'Hijau (Normal / Baik)',
    desc: 'Komponen layak pakai dan tidak butuh tindakan segera.',
    dotColor: '#22C55E',
    activeBorder: 'border-[#22C55E]',
    activeBg: 'bg-emerald-50',
  },
  {
    value: 'kuning',
    title: 'Kuning (Perlu Perhatian / Segera Ganti)',
    desc: 'Mulai aus atau kotor, disarankan masuk rekomendasi servis.',
    dotColor: '#EAB308',
    activeBorder: 'border-[#EAB308]',
    activeBg: 'bg-amber-50',
  },
  {
    value: 'merah',
    title: 'Merah (Kritis / Wajib Ganti)',
    desc: 'Kondisi kritis, membahayakan keselamatan dan wajib diganti.',
    dotColor: '#EF4444',
    activeBorder: 'border-[#EF4444]',
    activeBg: 'bg-red-50',
  },
];

export const ComponentInspectionView: React.FC<ComponentInspectionViewProps> = ({
  session,
  onBack,
  onSaveComponent,
  onAddCustomComponent,
  onCompleteInspection,
  onStartVisualTour,
}) => {
  const [selectedCompId, setSelectedCompId] = useState<string | null>(null);
  const [draftFotoUrl, setDraftFotoUrl] = useState('');
  const [draftKondisi, setDraftKondisi] = useState<ConditionLevel | null>(null);
  const [draftCatatan, setDraftCatatan] = useState('');
  const [formError, setFormError] = useState('');
  const [saveFeedback, setSaveFeedback] = useState('');
  const [showCameraGallery, setShowCameraGallery] = useState(false);
  const [newCompName, setNewCompName] = useState('');
  const [showAddComp, setShowAddComp] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const selectedComp = session.komponen.find((c) => c.id === selectedCompId) || null;
  const documentedCount = session.komponen.filter(
    (c) => c.statusDokumentasi === 'Terdokumentasi'
  ).length;

  const openComponentEditor = (comp: ComponentInspection) => {
    setSelectedCompId(comp.id);
    setDraftFotoUrl(comp.fotoUrl || '');
    setDraftKondisi(comp.kondisi);
    setDraftCatatan(comp.catatan || '');
    setFormError('');
    setSaveFeedback('');
    setShowCameraGallery(false);
  };

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftFotoUrl(reader.result);
        setFormError('');
        setShowCameraGallery(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComp) return;

    if (!draftFotoUrl.trim()) {
      setFormError('Foto komponen wajib diambil atau diunggah sebelum menyimpan dokumentasi.');
      return;
    }

    if (!draftKondisi) {
      setFormError('Indikator Kondisi (Hijau, Kuning, atau Merah) wajib dipilih.');
      return;
    }

    const updated: ComponentInspection = {
      ...selectedComp,
      fotoUrl: draftFotoUrl,
      kondisi: draftKondisi,
      catatan: draftCatatan.trim() || 'Kondisi telah diperiksa secara visual oleh mekanik.',
      statusDokumentasi: 'Terdokumentasi',
    };

    onSaveComponent(session.id, updated);
    setFormError('');
    setSaveFeedback('Dokumentasi komponen berhasil disimpan.');
    setTimeout(() => {
      setSaveFeedback('');
      setSelectedCompId(null);
    }, 550);
  };

  const handleAddComponentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompName.trim()) return;
    onAddCustomComponent(session.id, newCompName.trim());
    setNewCompName('');
    setShowAddComp(false);
  };

  // Sub-view: Dokumentasi Komponen Detail
  if (selectedComp) {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedCompId(null)}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-700"
            aria-label="Kembali ke daftar komponen"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-xs font-mono text-slate-500">
              {session.id} · {session.namaPelanggan} ({session.platNomor})
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
              Dokumentasi: {selectedComp.nama}
            </h1>
          </div>
        </div>

        <form
          onSubmit={handleSaveDoc}
          className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-5"
        >
          {/* Photo Preview + Capture / Upload */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Foto Bukti Komponen <span className="text-red-600">*</span>
            </label>
            <div className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] overflow-hidden">
              {draftFotoUrl ? (
                <WorkshopImage
                  src={draftFotoUrl}
                  alt={`Foto komponen ${selectedComp.nama}`}
                  className="w-full h-56 sm:h-72 object-cover"
                />
              ) : (
                <div className="h-52 sm:h-64 flex flex-col items-center justify-center p-6 text-center text-slate-500">
                  <ImagePlus className="w-10 h-10 text-slate-400 mb-2" />
                  <p className="text-sm font-medium text-slate-700">Belum ada foto komponen</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Gunakan tombol Ambil Foto atau Unggah Foto di bawah ini.
                  </p>
                </div>
              )}
            </div>

            {/* Hidden Native File Inputs */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFileSelected(e.target.files?.[0])}
            />
            <input
              ref={uploadInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileSelected(e.target.files?.[0])}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
              <button
                type="button"
                onClick={() => setShowCameraGallery((prev) => !prev)}
                className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#2563EB] bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>Ambil Foto</span>
              </button>
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>Unggah Foto</span>
              </button>
            </div>

            {/* Camera / Workshop Snapshot Drawer */}
            {showCameraGallery && (
              <div className="mt-3 p-4 rounded-lg border border-blue-200 bg-blue-50/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-800">
                    Pilih simulasi hasil foto kamera bengkel atau buka kamera perangkat:
                  </p>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Buka Kamera Perangkat →
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PRESET_WORKSHOP_PHOTOS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setDraftFotoUrl(preset.url);
                        setFormError('');
                        setShowCameraGallery(false);
                      }}
                      className={`text-left rounded-lg border overflow-hidden bg-white hover:border-[#2563EB] transition-colors ${
                        draftFotoUrl === preset.url
                          ? 'border-[#2563EB] ring-2 ring-blue-200'
                          : 'border-[#CBD5E1]'
                      }`}
                    >
                      <WorkshopImage
                        src={preset.url}
                        alt={preset.label}
                        className="w-full h-20 object-cover"
                      />
                      <span className="block px-2 py-1.5 text-xs font-medium text-slate-800 truncate">
                        {preset.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Indikator Kondisi Radio Visual */}
          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-2">
              Indikator Kondisi <span className="text-red-600">*</span>
            </span>
            <div className="grid grid-cols-1 gap-2.5" role="radiogroup" aria-label="Indikator Kondisi">
              {CONDITION_OPTIONS.map((opt) => {
                const selected = draftKondisi === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors min-h-[56px] ${
                      selected
                        ? `${opt.activeBorder} ${opt.activeBg}`
                        : 'border-[#CBD5E1] bg-white hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="kondisi-komponen"
                      value={opt.value}
                      checked={selected}
                      onChange={() => {
                        setDraftKondisi(opt.value);
                        setFormError('');
                      }}
                      className="mt-1 w-4 h-4 accent-[#2563EB]"
                    />
                    <span
                      aria-hidden="true"
                      className="w-4 h-4 rounded-full mt-0.5 shrink-0 border border-black/15"
                      style={{ backgroundColor: opt.dotColor }}
                    />
                    <div className="min-w-0">
                      <span className="block text-sm font-bold text-slate-900">{opt.title}</span>
                      <span className="block text-xs text-slate-600 mt-0.5">{opt.desc}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Catatan */}
          <div>
            <label
              htmlFor="catatan-komponen"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Catatan Mekanik
            </label>
            <textarea
              id="catatan-komponen"
              rows={3}
              value={draftCatatan}
              onChange={(e) => setDraftCatatan(e.target.value)}
              placeholder="Ketebalan kampas tinggal ±1 mm"
              className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 font-medium"
            >
              {formError}
            </div>
          )}

          {saveFeedback && (
            <div
              role="status"
              className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 font-medium flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{saveFeedback}</span>
            </div>
          )}

          <div className="space-y-3 pt-1">
            <button
              type="submit"
              className="w-full min-h-[48px] px-4 py-3 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Simpan Dokumentasi
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => onStartVisualTour(session.id)}
                disabled={documentedCount === 0}
                className="text-sm font-semibold text-[#2563EB] hover:underline disabled:text-slate-400 disabled:no-underline"
              >
                Perlu dijelaskan? Mulai Tur Visual
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // Main Component Checklist View
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-700"
            aria-label="Kembali ke beranda mekanik"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-semibold text-slate-600">{session.id}</span>
              <StatusLabel status={session.status} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
              Dokumentasi Komponen — {session.namaPelanggan}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              {session.jenisKendaraan} · <span className="font-mono">{session.platNomor}</span> ·{' '}
              <span className="tabular-nums">{session.kilometer.toLocaleString('id-ID')} km</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onStartVisualTour(session.id)}
          disabled={documentedCount === 0}
          className="min-h-[44px] px-4 py-2 rounded-lg border border-[#2563EB] bg-white hover:bg-blue-50 disabled:opacity-45 disabled:cursor-not-allowed text-[#2563EB] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <Play className="w-4 h-4 shrink-0" />
          <span>Mulai Tur Visual</span>
        </button>
      </div>

      {/* Complaint Summary */}
      <div className="bg-white border border-[#CBD5E1] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-sm">
          <span className="font-semibold text-slate-800">Keluhan Pelanggan: </span>
          <span className="text-slate-600">{session.keluhan}</span>
        </div>
        <span className="text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap">
          Progres: {documentedCount} / {session.komponen.length} Komponen
        </span>
      </div>

      {/* Component Rows */}
      <div className="bg-white border border-[#CBD5E1] rounded-lg divide-y divide-slate-200 overflow-hidden">
        {session.komponen.map((comp) => {
          const isDoc = comp.statusDokumentasi === 'Terdokumentasi';
          return (
            <button
              key={comp.id}
              type="button"
              onClick={() => openComponentEditor(comp)}
              className="w-full text-left p-4 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 min-h-[72px]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-12 rounded-lg overflow-hidden border border-[#CBD5E1] shrink-0 bg-slate-100">
                  <WorkshopImage
                    src={comp.fotoUrl}
                    alt={comp.nama}
                    className="w-full h-full object-cover"
                    fallbackLabel="Foto"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-bold text-slate-900 truncate">
                    {comp.nama}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                        isDoc
                          ? 'bg-blue-50 text-[#2563EB] border-blue-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {comp.statusDokumentasi}
                    </span>
                    {comp.kondisi && <ConditionIndicator kondisi={comp.kondisi} variant="compact" />}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Add Custom Component */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {!showAddComp ? (
          <button
            type="button"
            onClick={() => setShowAddComp(true)}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Komponen Lain</span>
          </button>
        ) : (
          <form onSubmit={handleAddComponentSubmit} className="flex items-center gap-2 flex-1">
            <input
              type="text"
              value={newCompName}
              onChange={(e) => setNewCompName(e.target.value)}
              placeholder="Nama komponen tambahan (misal: V-Belt CVT)"
              className="flex-1 min-h-[44px] px-3.5 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 bg-[#2563EB] text-white text-sm font-semibold rounded-lg"
            >
              Tambah
            </button>
            <button
              type="button"
              onClick={() => setShowAddComp(false)}
              className="min-h-[44px] px-3 py-2 border border-[#CBD5E1] bg-white text-slate-700 text-sm font-semibold rounded-lg"
            >
              Batal
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={() => onCompleteInspection(session.id)}
          disabled={documentedCount === 0}
          className="min-h-[48px] px-6 py-2.5 bg-[#2563EB] hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          Selesaikan Inspeksi
        </button>
      </div>
    </div>
  );
};
