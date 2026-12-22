import React, { useState } from 'react';
import { Building2, Shield, Briefcase, ShoppingBag, Landmark } from 'lucide-react';

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackIcon?: 'finance' | 'property' | 'insurance' | 'business' | 'affiliate';
  fallbackTitle?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackIcon = 'finance',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const Icon =
      fallbackIcon === 'property'
        ? Building2
        : fallbackIcon === 'insurance'
          ? Shield
          : fallbackIcon === 'business'
            ? Briefcase
            : fallbackIcon === 'affiliate'
              ? ShoppingBag
              : Landmark;

    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 px-6 py-8 text-center text-slate-500">
        <Icon className="mb-2 h-8 w-8 stroke-[1.5] text-slate-400" />
        {fallbackTitle ? (
          <p className="text-sm font-medium text-slate-700">{fallbackTitle}</p>
        ) : (
          <p className="text-xs text-slate-500">{alt}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};
