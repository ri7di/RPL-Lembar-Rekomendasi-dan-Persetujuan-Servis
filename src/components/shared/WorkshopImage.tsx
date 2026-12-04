import React, { useState } from 'react';
import { Wrench } from 'lucide-react';

interface WorkshopImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const WorkshopImage: React.FC<WorkshopImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel = 'Foto belum tersedia',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-slate-100 border border-[#CBD5E1] text-slate-500 p-4 text-center ${className}`}
      >
        <Wrench className="w-7 h-7 text-slate-400 mb-1.5" />
        <span className="text-xs font-medium text-slate-600">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover bg-slate-100 ${className}`}
    />
  );
};
