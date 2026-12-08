import { useState } from "react";
import { ImageOff } from "lucide-react";

interface MediaCardImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function MediaCardImage({ src, alt, className = "" }: MediaCardImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-emerald-50/40 to-slate-200 text-slate-500 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-6 h-6 mb-2 text-emerald-800/60" aria-hidden="true" />
        <span className="text-xs font-medium text-center text-slate-600 max-w-[20ch]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  );
}
