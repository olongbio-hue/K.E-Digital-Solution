import React, { useState } from 'react';
import { Layers } from 'lucide-react';

interface VisualFallbackProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export const VisualFallback: React.FC<VisualFallbackProps> = ({
  src,
  alt,
  title,
  className = 'w-full h-full object-cover',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full bg-gradient-to-br from-brand-soft via-canvas to-hairline flex flex-col items-center justify-center p-6 text-center border border-hairline"
        role="img"
        aria-label={alt}
      >
        <div className="w-11 h-11 rounded-xl border border-brand-accent/25 bg-card flex items-center justify-center mb-3 text-brand-deep shadow-xs">
          <Layers className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-ink">{title || alt}</p>
        <p className="text-xs text-ink-muted mt-1">Aset Visual K.E Digital Solutions</p>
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
