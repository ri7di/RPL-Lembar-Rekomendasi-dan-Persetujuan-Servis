import { INITIAL_DEAL_HISTORY, INITIAL_SERVICE_SESSIONS } from '../data/initialData';
import { CustomerVehicleProfile, DealHistoryRecord, ServiceSession, UserRole } from '../types';

const SESSIONS_STORAGE_KEY = 'bengkel_visual_sessions_v1';
const HISTORY_STORAGE_KEY = 'bengkel_visual_history_v1';
const ROLE_STORAGE_KEY = 'bengkel_visual_active_role_v1';

export function loadSessions(): ServiceSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return INITIAL_SERVICE_SESSIONS;
    const parsed = JSON.parse(raw) as ServiceSession[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SERVICE_SESSIONS;
  } catch {
    return INITIAL_SERVICE_SESSIONS;
  }
}

export function saveSessions(sessions: ServiceSession[]): void {
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadDealHistory(): DealHistoryRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return INITIAL_DEAL_HISTORY;
    const parsed = JSON.parse(raw) as DealHistoryRecord[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DEAL_HISTORY;
  } catch {
    return INITIAL_DEAL_HISTORY;
  }
}

export function saveDealHistory(history: DealHistoryRecord[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadSavedRole(): UserRole | null {
  try {
    const raw = localStorage.getItem(ROLE_STORAGE_KEY);
    if (raw === 'mekanik' || raw === 'pelanggan' || raw === 'pemilik') {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveRole(role: UserRole | null): void {
  try {
    if (!role) {
      localStorage.removeItem(ROLE_STORAGE_KEY);
    } else {
      localStorage.setItem(ROLE_STORAGE_KEY, role);
    }
  } catch {
    // Ignore storage errors
  }
}

export function resetAllDemoData(): { sessions: ServiceSession[]; history: DealHistoryRecord[] } {
  saveSessions(INITIAL_SERVICE_SESSIONS);
  saveDealHistory(INITIAL_DEAL_HISTORY);
  return {
    sessions: INITIAL_SERVICE_SESSIONS,
    history: INITIAL_DEAL_HISTORY,
  };
}

export function collectKnownProfiles(
  sessions: ServiceSession[],
  history: DealHistoryRecord[]
): CustomerVehicleProfile[] {
  const map = new Map<string, CustomerVehicleProfile>();

  for (const s of sessions) {
    const key = `${s.platNomor.trim().toUpperCase()}|${s.namaPelanggan.trim().toLowerCase()}`;
    if (!map.has(key)) {
      map.set(key, {
        namaPelanggan: s.namaPelanggan,
        nomorHp: s.nomorHp,
        platNomor: s.platNomor,
        jenisKendaraan: s.jenisKendaraan,
      });
    }
  }

  for (const h of history) {
    const key = `${h.platNomor.trim().toUpperCase()}|${h.namaPelanggan.trim().toLowerCase()}`;
    if (!map.has(key)) {
      map.set(key, {
        namaPelanggan: h.namaPelanggan,
        nomorHp: h.nomorHp,
        platNomor: h.platNomor,
        jenisKendaraan: h.jenisKendaraan,
      });
    }
  }

  return Array.from(map.values());
}

export function formatIndonesianDate(date: Date = new Date()): {
  iso: string;
  display: string;
  waktuCatat: string;
} {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const day = String(date.getDate()).padStart(2, '0');
  const monthIdx = date.getMonth();
  const month = months[monthIdx] || 'Des';
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  const iso = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${day}`;
  const display = `${day} ${month} ${year}`;
  const waktuCatat = `${day} ${month} ${year}, ${hours}:${mins} WIB`;
  return { iso, display, waktuCatat };
}
