import { useEffect, useMemo, useState } from 'react';
import { LogOut, RotateCcw, ShieldCheck, UserCheck, Wrench } from 'lucide-react';
import { LoginView } from './components/LoginView';
import { CustomerApprovalView } from './components/customer/CustomerApprovalView';
import { ComponentInspectionView } from './components/mechanic/ComponentInspectionView';
import { MechanicHome } from './components/mechanic/MechanicHome';
import { NewSessionForm } from './components/mechanic/NewSessionForm';
import { ServiceCostBuilderView } from './components/mechanic/ServiceCostBuilderView';
import { VisualTourView } from './components/mechanic/VisualTourView';
import { DealDetailView } from './components/owner/DealDetailView';
import { OwnerDashboardView } from './components/owner/OwnerDashboardView';
import {
  ComponentInspection,
  DealHistoryRecord,
  ServiceOptionItem,
  ServiceSession,
  UserRole,
} from './types';
import {
  collectKnownProfiles,
  formatIndonesianDate,
  loadDealHistory,
  loadSavedRole,
  loadSessions,
  resetAllDemoData,
  saveDealHistory,
  saveRole,
  saveSessions,
} from './utils/storage';

type MechanicScreen =
  | { type: 'home' }
  | { type: 'new-session' }
  | { type: 'inspection'; sessionId: string }
  | { type: 'tour'; sessionId: string }
  | { type: 'cost-builder'; sessionId: string };

const ROLE_LABELS: Record<UserRole, string> = {
  mekanik: 'Mekanik',
  pelanggan: 'Pelanggan',
  pemilik: 'Pemilik Bengkel',
};

export default function App() {
  const [activeRole, setActiveRole] = useState<UserRole | null>(() => loadSavedRole());
  const [sessions, setSessions] = useState<ServiceSession[]>(() => loadSessions());
  const [dealHistory, setDealHistory] = useState<DealHistoryRecord[]>(() => loadDealHistory());

  const [mechanicScreen, setMechanicScreen] = useState<MechanicScreen>({ type: 'home' });
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    saveDealHistory(dealHistory);
  }, [dealHistory]);

  useEffect(() => {
    saveRole(activeRole);
  }, [activeRole]);

  const knownProfiles = useMemo(
    () => collectKnownProfiles(sessions, dealHistory),
    [sessions, dealHistory]
  );

  const nextSessionNumber = useMemo(() => {
    let maxNum = 16;
    for (const s of sessions) {
      const m = s.id.match(/\d+/);
      if (m) maxNum = Math.max(maxNum, Number(m[0]));
    }
    for (const h of dealHistory) {
      const m = h.sessionId.match(/\d+/);
      if (m) maxNum = Math.max(maxNum, Number(m[0]));
    }
    return maxNum + 1;
  }, [sessions, dealHistory]);

  const handleLogin = (role: UserRole) => {
    setActiveRole(role);
    setMechanicScreen({ type: 'home' });
    setSelectedDealId(null);
  };

  const handleRoleSwitch = (role: UserRole) => {
    setActiveRole(role);
    setMechanicScreen({ type: 'home' });
    setSelectedDealId(null);
  };

  const handleLogout = () => {
    setActiveRole(null);
    setMechanicScreen({ type: 'home' });
    setSelectedDealId(null);
  };

  const handleResetDemo = () => {
    const reset = resetAllDemoData();
    setSessions(reset.sessions);
    setDealHistory(reset.history);
    setMechanicScreen({ type: 'home' });
    setSelectedDealId(null);
  };

  // Mechanic Handlers
  const handleCreateSession = (newSession: ServiceSession) => {
    setSessions((prev) => [newSession, ...prev]);
    setMechanicScreen({ type: 'inspection', sessionId: newSession.id });
  };

  const handleSaveComponentDoc = (sessionId: string, updatedComponent: ComponentInspection) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return {
          ...s,
          komponen: s.komponen.map((c) =>
            c.id === updatedComponent.id ? updatedComponent : c
          ),
        };
      })
    );
  };

  const handleAddCustomComponent = (sessionId: string, namaKomponen: string) => {
    const newComp: ComponentInspection = {
      id: `comp-custom-${Date.now()}`,
      nama: namaKomponen,
      statusDokumentasi: 'Belum Diperiksa',
      fotoUrl: '',
      kondisi: null,
      catatan: '',
      risikoPenundaan:
        'Komponen yang bermasalah dapat memengaruhi kenyamanan dan keamanan berkendara.',
    };
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, komponen: [...s.komponen, newComp] } : s))
    );
  };

  const handleCompleteInspection = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId ? { ...s, status: 'Menunggu Rekomendasi' } : s
      )
    );
    setMechanicScreen({ type: 'cost-builder', sessionId });
  };

  const handleSaveAndSendToCustomer = (
    sessionId: string,
    pilihanServis: ServiceOptionItem[],
    totalEstimasi: number
  ) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              pilihanServis,
              totalEstimasi,
              status: 'Menunggu Persetujuan',
            }
          : s
      )
    );
  };

  // Customer Approval Handler (Algoritma 2 persistence into Session + Riwayat Kesepakatan)
  const handleCustomerConfirmApproval = (payload: {
    sessionId: string;
    updatedItems: ServiceOptionItem[];
    status: 'Disetujui' | 'Disetujui Sebagian' | 'Ditolak';
    totalDisetujui: number;
    tandaTanganDataUrl: string;
  }) => {
    const { iso, display, waktuCatat } = formatIndonesianDate(new Date());
    const targetSession = sessions.find((s) => s.id === payload.sessionId);
    if (!targetSession) return;

    const totalEstimasiBaru = payload.updatedItems.reduce((acc, it) => acc + it.subtotal, 0);

    setSessions((prev) =>
      prev.map((s) =>
        s.id === payload.sessionId
          ? {
              ...s,
              status: payload.status,
              pilihanServis: payload.updatedItems,
              totalEstimasi: totalEstimasiBaru,
              totalDisetujui: payload.totalDisetujui,
              tandaTanganDataUrl: payload.tandaTanganDataUrl,
              waktuCatat,
            }
          : s
      )
    );

    const historyRecord: DealHistoryRecord = {
      id: `KES-${payload.sessionId.replace('SS-', '')}`,
      sessionId: targetSession.id,
      namaPelanggan: targetSession.namaPelanggan,
      nomorHp: targetSession.nomorHp,
      platNomor: targetSession.platNomor,
      jenisKendaraan: targetSession.jenisKendaraan,
      kilometer: targetSession.kilometer,
      tanggalDisplay: display,
      tanggalIso: iso,
      waktuCatat,
      status: payload.status,
      totalDisetujui: payload.totalDisetujui,
      totalEstimasi: totalEstimasiBaru,
      tandaTanganDataUrl: payload.tandaTanganDataUrl,
      items: payload.updatedItems
        .filter((it) => it.keputusanPelanggan === 'setuju' || it.keputusanPelanggan === 'tolak')
        .map((it) => ({
          id: it.id,
          namaKomponen: it.namaKomponen,
          kondisi: it.kondisi,
          fotoUrl: it.fotoUrl,
          tindakan: it.tindakan,
          prioritas: it.prioritas,
          biayaJasa: it.biayaJasa ?? 0,
          biayaPart: it.biayaPart ?? 0,
          subtotal: it.subtotal,
          keputusan: it.keputusanPelanggan === 'setuju' ? 'setuju' : 'tolak',
          alasanPenolakan: it.alasanPenolakan,
          isEkonomis: it.isEkonomis,
        })),
    };

    setDealHistory((prev) => {
      const filtered = prev.filter((r) => r.sessionId !== payload.sessionId);
      return [historyRecord, ...filtered];
    });
  };

  if (!activeRole) {
    return <LoginView onLogin={handleLogin} />;
  }

  const activeMechanicSession =
    mechanicScreen.type !== 'home' && mechanicScreen.type !== 'new-session'
      ? sessions.find((s) => s.id === mechanicScreen.sessionId) || null
      : null;

  const selectedDealRecord = selectedDealId
    ? dealHistory.find((r) => r.id === selectedDealId) || null
    : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Royal Blue Top Header Bar */}
      <header className="sticky top-0 z-30 bg-[#2563EB] text-white border-b border-blue-700 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-4">
          {/* Brand Title */}
          <button
            type="button"
            onClick={() => {
              setMechanicScreen({ type: 'home' });
              setSelectedDealId(null);
            }}
            className="flex items-center gap-2 text-left min-w-0 whitespace-nowrap shrink-0"
          >
            <Wrench className="w-5 h-5 shrink-0" />
            <span className="font-bold text-sm sm:text-base tracking-tight">
              ServisVisual Bengkel
            </span>
          </button>

          {/* Role Switcher Navigation Links (Desktop) */}
          <nav
            aria-label="Navigasi Peran"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {(['mekanik', 'pelanggan', 'pemilik'] as UserRole[]).map((role) => {
              const active = activeRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSwitch(role)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'border-white text-white font-semibold'
                      : 'border-transparent text-blue-100 hover:text-white'
                  }`}
                >
                  {ROLE_LABELS[role]}
                </button>
              );
            })}
          </nav>

          {/* Primary Action: Logout */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetDemo}
              title="Kembalikan data awal"
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-blue-700/60 hover:bg-blue-800 text-xs font-medium text-blue-50 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Reset Data</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white text-[#2563EB] hover:bg-blue-50 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Mobile Role Switcher Sub-bar (compact, fits within 15% mobile cap) */}
        <div className="md:hidden border-t border-blue-500/40 bg-blue-700/40 px-3 py-1.5">
          <div className="grid grid-cols-3 gap-1.5">
            {(['mekanik', 'pelanggan', 'pemilik'] as UserRole[]).map((role) => {
              const active = activeRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSwitch(role)}
                  className={`min-h-[34px] px-2 py-1 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap truncate ${
                    active ? 'bg-white text-[#2563EB]' : 'text-blue-50 hover:bg-blue-600/50'
                  }`}
                >
                  {role === 'mekanik' && <Wrench className="w-3 h-3 shrink-0" />}
                  {role === 'pelanggan' && <UserCheck className="w-3 h-3 shrink-0" />}
                  {role === 'pemilik' && <ShieldCheck className="w-3 h-3 shrink-0" />}
                  <span className="truncate">{ROLE_LABELS[role]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
        {activeRole === 'mekanik' && (
          <>
            {mechanicScreen.type === 'home' && (
              <MechanicHome
                sessions={sessions}
                onCreateNew={() => setMechanicScreen({ type: 'new-session' })}
                onOpenInspection={(sessionId) =>
                  setMechanicScreen({ type: 'inspection', sessionId })
                }
                onOpenTour={(sessionId) => setMechanicScreen({ type: 'tour', sessionId })}
                onOpenCostBuilder={(sessionId) =>
                  setMechanicScreen({ type: 'cost-builder', sessionId })
                }
              />
            )}

            {mechanicScreen.type === 'new-session' && (
              <NewSessionForm
                existingProfiles={knownProfiles}
                nextSessionNumber={nextSessionNumber}
                onCancel={() => setMechanicScreen({ type: 'home' })}
                onSave={handleCreateSession}
              />
            )}

            {mechanicScreen.type === 'inspection' && activeMechanicSession && (
              <ComponentInspectionView
                session={activeMechanicSession}
                onBack={() => setMechanicScreen({ type: 'home' })}
                onSaveComponent={handleSaveComponentDoc}
                onAddCustomComponent={handleAddCustomComponent}
                onCompleteInspection={handleCompleteInspection}
                onStartVisualTour={(sessionId) =>
                  setMechanicScreen({ type: 'tour', sessionId })
                }
              />
            )}

            {mechanicScreen.type === 'tour' && activeMechanicSession && (
              <VisualTourView
                session={activeMechanicSession}
                onFinishTour={() =>
                  setMechanicScreen({
                    type: 'inspection',
                    sessionId: activeMechanicSession.id,
                  })
                }
                onProceedToCostBuilder={() =>
                  setMechanicScreen({
                    type: 'cost-builder',
                    sessionId: activeMechanicSession.id,
                  })
                }
              />
            )}

            {mechanicScreen.type === 'cost-builder' && activeMechanicSession && (
              <ServiceCostBuilderView
                session={activeMechanicSession}
                onBack={() =>
                  setMechanicScreen({
                    type: 'inspection',
                    sessionId: activeMechanicSession.id,
                  })
                }
                onSaveAndSend={handleSaveAndSendToCustomer}
              />
            )}
          </>
        )}

        {activeRole === 'pelanggan' && (
          <CustomerApprovalView
            sessions={sessions}
            onConfirmApproval={handleCustomerConfirmApproval}
          />
        )}

        {activeRole === 'pemilik' && (
          <>
            {selectedDealRecord ? (
              <DealDetailView
                record={selectedDealRecord}
                onBack={() => setSelectedDealId(null)}
              />
            ) : (
              <OwnerDashboardView
                history={dealHistory}
                onSelectDeal={(id) => setSelectedDealId(id)}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
