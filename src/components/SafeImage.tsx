import { useEffect, useState } from 'react';
import { BookOpen, Compass, Film, Briefcase } from 'lucide-react';
import {
  getCachedMediaAssetUrl,
  resolveMediaAssetUrl,
} from '../services/firestoreService';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  kind?: 'travel' | 'book' | 'movie' | 'career';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
  kind = 'travel',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState<string>(() => {
    if (!src) return '';
    if (src.startsWith('media://')) {
      return getCachedMediaAssetUrl(src) ?? '';
    }
    return src;
  });
  const [loadingMedia, setLoadingMedia] = useState<boolean>(() =>
    Boolean(src && src.startsWith('media://') && !getCachedMediaAssetUrl(src))
  );

  useEffect(() => {
    setFailed(false);
    if (!src) {
      setResolvedSrc('');
      setLoadingMedia(false);
      return;
    }

    if (!src.startsWith('media://')) {
      setResolvedSrc(src);
      setLoadingMedia(false);
      return;
    }

    const cached = getCachedMediaAssetUrl(src);
    if (cached) {
      setResolvedSrc(cached);
      setLoadingMedia(false);
      return;
    }

    let cancelled = false;
    setLoadingMedia(true);
    void resolveMediaAssetUrl(src).then((url) => {
      if (cancelled) return;
      if (url) {
        setResolvedSrc(url);
      } else {
        setFailed(true);
      }
      setLoadingMedia(false);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (loadingMedia) {
    return (
      <div
        className={`flex items-center justify-center bg-[#F3F4F6] text-xs text-[#6B6F76] animate-pulse ${className}`}
        role="img"
        aria-label={alt}
      >
        불러오는 중...
      </div>
    );
  }

  if (!resolvedSrc || failed) {
    const Icon =
      kind === 'book'
        ? BookOpen
        : kind === 'movie'
          ? Film
          : kind === 'career'
            ? Briefcase
            : Compass;

    return (
      <div
        className={`flex flex-col justify-between p-5 bg-gradient-to-br from-[#FEF9C3] via-[#FFFBEB] to-[#FDE68A] text-[#111111] ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex items-center justify-between text-[#52565E]">
          <Icon className="w-5 h-5 accent-text" />
          <span className="text-[11px] font-mono-tabular font-semibold">
            Minahtak
          </span>
        </div>
        <div className="mt-auto pt-4">
          {fallbackSubtitle && (
            <p className="text-xs text-[#52565E] mb-1 truncate">
              {fallbackSubtitle}
            </p>
          )}
          <p className="font-display text-base sm:text-lg leading-snug line-clamp-2">
            {fallbackTitle || alt}
          </p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
