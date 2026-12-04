import React from 'react';
import { SessionStatus } from '../../types';

interface StatusLabelProps {
  status: SessionStatus;
  className?: string;
}

const STATUS_STYLE_MAP: Record<
  SessionStatus,
  {
    circleColor?: string;
    textClass: string;
    borderClass: string;
    bgClass: string;
  }
> = {
  'Dalam Inspeksi': {
    circleColor: '#2563EB',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-200',
    bgClass: 'bg-blue-50',
  },
  'Menunggu Rekomendasi': {
    circleColor: '#EAB308',
    textClass: 'text-amber-900',
    borderClass: 'border-amber-200',
    bgClass: 'bg-amber-50',
  },
  'Menunggu Persetujuan': {
    circleColor: '#2563EB',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-200',
    bgClass: 'bg-blue-50',
  },
  Disetujui: {
    circleColor: '#22C55E',
    textClass: 'text-emerald-800',
    borderClass: 'border-emerald-200',
    bgClass: 'bg-emerald-50',
  },
  'Disetujui Sebagian': {
    circleColor: '#EAB308',
    textClass: 'text-amber-900',
    borderClass: 'border-amber-200',
    bgClass: 'bg-amber-50',
  },
  Ditolak: {
    circleColor: '#EF4444',
    textClass: 'text-red-800',
    borderClass: 'border-red-200',
    bgClass: 'bg-red-50',
  },
};

export const StatusLabel: React.FC<StatusLabelProps> = ({ status, className = '' }) => {
  const style = STATUS_STYLE_MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${style.bgClass} ${style.borderClass} ${style.textClass} ${className}`}
    >
      {style.circleColor && (
        <span
          aria-hidden="true"
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: style.circleColor }}
        />
      )}
      <span>{status}</span>
    </span>
  );
};
