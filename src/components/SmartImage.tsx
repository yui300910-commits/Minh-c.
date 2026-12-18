import React, { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  avatarMode?: boolean;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  avatarMode = false,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    if (avatarMode) {
      const initial = (fallbackLabel || alt || 'M').trim().charAt(0).toUpperCase();
      return (
        <div
          className={`flex items-center justify-center bg-[#e6ece6] text-[#294b40] font-display font-semibold select-none ${className}`}
          aria-label={alt}
        >
          {initial}
        </div>
      );
    }
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#294b40] via-[#213a33] to-[#172924] text-[#e5ca91]/90 p-4 text-center ${className}`}
        aria-label={alt}
      >
        <Building2 className="w-6 h-6 opacity-75" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide text-[#e5ebe6]/90 line-clamp-2 max-w-[200px]">
          {fallbackLabel || alt}
        </span>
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
    />
  );
};
