import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, UserCheck, Wrench } from 'lucide-react';
import { UserRole } from '../types';

interface LoginViewProps {
  onLogin: (role: UserRole, usernameDisplay: string) => void;
}

const DEMO_ACCOUNTS: {
  role: UserRole;
  label: string;
  username: string;
  password: string;
  personName: string;
  description: string;
}[] = [
  {
    role: 'mekanik',
    label: 'Mekanik',
    username: 'mekanik',
    password: '123',
    personName: 'Rizky (Kepala Mekanik)',
    description: 'Buat sesi, dokumentasi foto komponen, tur visual 1 menit, dan susun biaya.',
  },
  {
    role: 'pelanggan',
    label: 'Pelanggan',
    username: 'pelanggan',
    password: '123',
    personName: 'Budi Santoso',
    description: 'Tinjau bukti foto, putuskan setuju/tolak, protokol 3 langkah, dan tanda tangan.',
  },
  {
    role: 'pemilik',
    label: 'Pemilik Bengkel',
    username: 'pemilik',
    password: '123',
    personName: 'Hendra Wijaya',
    description: 'Pantau riwayat kesepakatan, filter transaksi, detail bukti, dan cetak PDF.',
  },
];

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const normalizedUser = username.trim().toLowerCase();
    const trimmedPass = password.trim();

    if (!normalizedUser || !trimmedPass) {
      setErrorMessage('Mohon isi Username dan Password terlebih dahulu.');
      return;
    }

    const matched = DEMO_ACCOUNTS.find(
      (acc) => acc.username === normalizedUser && acc.password === trimmedPass
    );

    if (matched) {
      onLogin(matched.role, matched.personName);
      return;
    }

    // Fallback role inference for convenience if user enters role name with any non-empty password
    if (normalizedUser === 'mekanik' || normalizedUser === 'pelanggan' || normalizedUser === 'pemilik') {
      const account = DEMO_ACCOUNTS.find((a) => a.role === normalizedUser)!;
      onLogin(account.role, account.personName);
      return;
    }

    setErrorMessage(
      'Username atau Password tidak dikenali. Gunakan akun demo: mekanik / pelanggan / pemilik (password: 123) atau klik pintasan peran di bawah.'
    );
  };

  const handleQuickDemo = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setUsername(account.username);
    setPassword(account.password);
    setErrorMessage('');
    onLogin(account.role, account.personName);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Royal Blue Bar */}
      <header className="bg-[#2563EB] text-white border-b border-blue-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Wrench className="w-5 h-5 shrink-0" />
            <span className="font-semibold text-sm sm:text-base tracking-tight truncate">
              Lembar Rekomendasi Visual &amp; Persetujuan Servis
            </span>
          </div>
          <span className="text-xs text-blue-100 hidden sm:inline whitespace-nowrap shrink-0">
            Sistem Bengkel Kendaraan Bermotor
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Context Panel (Desktop + Informative Mobile Header) */}
          <section className="lg:col-span-6 bg-white border border-[#CBD5E1] rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider mb-2">
                Transparansi Servis Bengkel
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight mb-3 [text-wrap:balance]">
                Aplikasi Lembar Rekomendasi Visual dan Persetujuan Servis
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                Standar komunikasi bengkel modern antara mekanik, pelanggan, dan pemilik usaha.
                Setiap kondisi komponen didokumentasikan secara visual dan disetujui secara digital.
              </p>

              <div className="space-y-4 border-t border-slate-200 pt-5">
                <div className="flex items-start gap-3">
                  <span
                    className="w-3.5 h-3.5 rounded-full mt-1 shrink-0"
                    style={{ backgroundColor: '#22C55E' }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Hijau (Normal / Baik)</p>
                    <p className="text-xs text-slate-600">
                      Komponen masih layak pakai dan tidak memerlukan penggantian segera.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span
                    className="w-3.5 h-3.5 rounded-full mt-1 shrink-0"
                    style={{ backgroundColor: '#EAB308' }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Kuning (Perlu Perhatian / Segera Ganti)
                    </p>
                    <p className="text-xs text-slate-600">
                      Mulai mengalami keausan dan direkomendasikan untuk servis atau penggantian.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span
                    className="w-3.5 h-3.5 rounded-full mt-1 shrink-0"
                    style={{ backgroundColor: '#EF4444' }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Merah (Kritis / Wajib Ganti)
                    </p>
                    <p className="text-xs text-slate-600">
                      Berisiko mengganggu keselamatan berkendara dan wajib segera ditangani.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500 flex flex-wrap items-center gap-2">
              <span>Data awal aktif:</span>
              <span className="font-medium text-slate-700">Budi Santoso</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-700">Honda Beat 2021 - D 1234 ABC</span>
            </div>
          </section>

          {/* Right Login Card */}
          <section className="lg:col-span-6 bg-white border border-[#CBD5E1] rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <KeyRound className="w-5 h-5 text-[#2563EB]" />
                <h2 className="text-xl font-bold text-slate-900">Masuk ke Sistem</h2>
              </div>
              <p className="text-sm text-slate-600 mb-6">
                Masukkan akun Anda atau pilih pintasan demo peran di bawah ini.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-username"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Username
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Contoh: mekanik, pelanggan, atau pemilik"
                    autoComplete="username"
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password (demo: 123)"
                      autoComplete="current-password"
                      className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 bg-white border border-[#CBD5E1] rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 rounded-md"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 font-medium"
                  >
                    {errorMessage}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[46px] px-4 py-2.5 bg-[#2563EB] hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm rounded-lg transition-colors"
                >
                  Login
                </button>
              </form>
            </div>

            {/* Quick Demo Login Shortcuts */}
            <div className="mt-7 pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                  Pintasan Cepat / Demo Login
                </span>
                <span className="text-xs text-slate-500 font-mono">Pass: 123</span>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleQuickDemo(acc)}
                    className="w-full min-h-[48px] text-left p-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-blue-50 hover:border-[#2563EB] transition-colors flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {acc.role === 'mekanik' && (
                          <Wrench className="w-4 h-4 text-[#2563EB] shrink-0" />
                        )}
                        {acc.role === 'pelanggan' && (
                          <UserCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                        )}
                        {acc.role === 'pemilik' && (
                          <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                        )}
                        <span className="text-sm font-semibold text-slate-900">
                          Masuk sebagai {acc.label}
                        </span>
                        <span className="text-xs text-slate-500 font-mono hidden sm:inline">
                          ({acc.username})
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{acc.description}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#2563EB] shrink-0 whitespace-nowrap group-hover:underline">
                      Pilih →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
