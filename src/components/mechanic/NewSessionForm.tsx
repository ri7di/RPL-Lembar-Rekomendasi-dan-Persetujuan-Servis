import React, { useMemo, useState } from 'react';
import { ArrowLeft, UserCheck } from 'lucide-react';
import { CustomerVehicleProfile, ServiceSession } from '../../types';
import { createDefaultChecklistTemplate } from '../../data/initialData';

interface NewSessionFormProps {
  existingProfiles: CustomerVehicleProfile[];
  nextSessionNumber: number;
  onCancel: () => void;
  onSave: (newSession: ServiceSession) => void;
}

export const NewSessionForm: React.FC<NewSessionFormProps> = ({
  existingProfiles,
  nextSessionNumber,
  onCancel,
  onSave,
}) => {
  const [namaPelanggan, setNamaPelanggan] = useState('');
  const [nomorHp, setNomorHp] = useState('');
  const [platNomor, setPlatNomor] = useState('');
  const [jenisKendaraan, setJenisKendaraan] = useState('');
  const [kilometer, setKilometer] = useState('');
  const [keluhan, setKeluhan] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [dismissedDuplicateKey, setDismissedDuplicateKey] = useState<string>('');

  const matchedProfile = useMemo(() => {
    const qNama = namaPelanggan.trim().toLowerCase();
    const qPlat = platNomor.trim().toUpperCase();

    if (qNama.length < 3 && qPlat.length < 3) return null;

    const match = existingProfiles.find((p) => {
      const pNama = p.namaPelanggan.toLowerCase();
      const pPlat = p.platNomor.toUpperCase();
      const nameHit = qNama.length >= 3 && pNama.includes(qNama);
      const plateHit = qPlat.length >= 3 && pPlat.includes(qPlat);
      return nameHit || plateHit;
    });

    if (!match) return null;
    const key = `${match.platNomor}|${match.namaPelanggan}`;
    if (key === dismissedDuplicateKey) return null;
    // Do not show banner if all fields already match the selected profile
    if (
      namaPelanggan.trim() === match.namaPelanggan &&
      platNomor.trim().toUpperCase() === match.platNomor.toUpperCase() &&
      nomorHp.trim() === match.nomorHp &&
      jenisKendaraan.trim() === match.jenisKendaraan
    ) {
      return null;
    }

    return match;
  }, [namaPelanggan, platNomor, nomorHp, jenisKendaraan, existingProfiles, dismissedDuplicateKey]);

  const handleApplyOldProfile = (profile: CustomerVehicleProfile) => {
    setNamaPelanggan(profile.namaPelanggan);
    setNomorHp(profile.nomorHp);
    setPlatNomor(profile.platNomor);
    setJenisKendaraan(profile.jenisKendaraan);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const kmNum = Number(kilometer.replace(/\./g, '').trim());
    if (
      !namaPelanggan.trim() ||
      !nomorHp.trim() ||
      !platNomor.trim() ||
      !jenisKendaraan.trim() ||
      !keluhan.trim() ||
      !kilometer.trim() ||
      Number.isNaN(kmNum) ||
      kmNum < 0
    ) {
      setErrorMsg('Semua kolom wajib diisi dan Kilometer harus berupa angka yang valid.');
      return;
    }

    const formattedId = `SS-${String(nextSessionNumber).padStart(4, '0')}`;
    const todayIso = new Date().toISOString().slice(0, 10);

    const newSession: ServiceSession = {
      id: formattedId,
      namaPelanggan: namaPelanggan.trim(),
      nomorHp: nomorHp.trim(),
      platNomor: platNomor.trim().toUpperCase(),
      jenisKendaraan: jenisKendaraan.trim(),
      kilometer: kmNum,
      keluhan: keluhan.trim(),
      status: 'Dalam Inspeksi',
      tanggalMasuk: todayIso,
      komponen: createDefaultChecklistTemplate(),
      pilihanServis: [],
      totalEstimasi: 0,
    };

    onSave(newSession);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-700"
          aria-label="Kembali ke beranda mekanik"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Buat Sesi Servis Baru</h1>
          <p className="text-sm text-slate-600">
            Catat data pelanggan, identitas kendaraan, dan keluhan awal sebelum inspeksi.
          </p>
        </div>
      </div>

      {/* Duplicate Detection Banner */}
      {matchedProfile && (
        <div
          role="region"
          aria-label="Deteksi duplikasi pelanggan"
          className="bg-blue-50 border border-blue-300 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <UserCheck className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-slate-900">
                Data pelanggan / plat nomor pernah terdaftar
              </p>
              <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
                {matchedProfile.namaPelanggan} · {matchedProfile.jenisKendaraan} (
                <span className="font-mono">{matchedProfile.platNomor}</span>) · {matchedProfile.nomorHp}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleApplyOldProfile(matchedProfile)}
              className="min-h-[40px] px-3.5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold rounded-lg whitespace-nowrap"
            >
              Pilih Data Lama
            </button>
            <button
              type="button"
              onClick={() =>
                setDismissedDuplicateKey(`${matchedProfile.platNomor}|${matchedProfile.namaPelanggan}`)
              }
              className="min-h-[40px] px-3 py-2 bg-white border border-[#CBD5E1] text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              Abaikan
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="input-nama-pelanggan"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Nama Pelanggan
            </label>
            <input
              id="input-nama-pelanggan"
              type="text"
              value={namaPelanggan}
              onChange={(e) => setNamaPelanggan(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label
              htmlFor="input-nomor-hp"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Nomor HP
            </label>
            <input
              id="input-nomor-hp"
              type="tel"
              value={nomorHp}
              onChange={(e) => setNomorHp(e.target.value)}
              placeholder="Contoh: 0812-3456-7890"
              className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label
              htmlFor="input-plat-nomor"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Plat Nomor
            </label>
            <input
              id="input-plat-nomor"
              type="text"
              value={platNomor}
              onChange={(e) => setPlatNomor(e.target.value)}
              placeholder="Contoh: D 1234 ABC"
              className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm font-mono uppercase text-slate-900 placeholder:text-slate-400 placeholder:normal-case placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label
              htmlFor="input-jenis-kendaraan"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Jenis Kendaraan
            </label>
            <input
              id="input-jenis-kendaraan"
              type="text"
              value={jenisKendaraan}
              onChange={(e) => setJenisKendaraan(e.target.value)}
              placeholder="Contoh: Honda Beat 2021"
              className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="input-kilometer"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Kilometer (km)
            </label>
            <input
              id="input-kilometer"
              type="number"
              min={0}
              value={kilometer}
              onChange={(e) => setKilometer(e.target.value)}
              placeholder="Contoh: 24500"
              className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#CBD5E1] rounded-lg text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="input-keluhan"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Keluhan
            </label>
            <textarea
              id="input-keluhan"
              rows={3}
              value={keluhan}
              onChange={(e) => setKeluhan(e.target.value)}
              placeholder="Mesin kasar saat distarter..."
              className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 font-medium"
          >
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold"
          >
            Batal
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
};
