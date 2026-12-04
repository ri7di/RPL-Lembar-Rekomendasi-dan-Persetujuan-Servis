import React from 'react';
import { ConditionLevel } from '../../types';

interface ConditionIndicatorProps {
  kondisi: ConditionLevel;
  variant?: 'full' | 'compact';
  className?: string;
}

const CONDITION_META: Record<
  ConditionLevel,
  {
    colorHex: string;
    shortLabel: string;
    fullLabel: string;
    textClass: string;
    surfaceClass: string;
  }
> = {
  hijau: {
    colorHex: '#22C55E',
    shortLabel: 'Hijau (Normal / Baik)',
    fullLabel: 'Hijau (Normal / Baik)',
    textClass: 'text-emerald-800',
    surfaceClass: 'bg-emerald-50 border-emerald-200',
  },
  kuning: {
    colorHex: '#EAB308',
    shortLabel: 'Kuning (Segera Ganti)',
    fullLabel: 'Kuning (Perlu Perhatian / Segera Ganti)',
    textClass: 'text-amber-900',
    surfaceClass: 'bg-amber-50 border-amber-200',
  },
  merah: {
    colorHex: '#EF4444',
    shortLabel: 'Merah (Wajib Ganti)',
    fullLabel: 'Merah (Kritis / Wajib Ganti)',
    textClass: 'text-red-800',
    surfaceClass: 'bg-red-50 border-red-200',
  },
};

export const ConditionIndicator: React.FC<ConditionIndicatorProps> = ({
  kondisi,
  variant = 'full',
  className = '',
}) => {
  const meta = CONDITION_META[kondisi];
  const label = variant === 'compact' ? meta.shortLabel : meta.fullLabel;

  return (
    <span
      className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md border text-xs font-semibold ${meta.surfaceClass} ${meta.textClass} ${className}`}
    >
      <span
        aria-hidden="true"
        className="w-3 h-3 rounded-full shrink-0 border border-black/10"
        style={{ backgroundColor: meta.colorHex }}
      />
      <span>{label}</span>
    </span>
  );
};
