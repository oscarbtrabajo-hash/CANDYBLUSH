import { useEffect, useState } from 'react';
import {
  ASSETS_BASE,
  FALLBACK_PUBLIC_POOL,
  LEGACY_ASSET_ALIASES,
} from '../data/assets';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
}

function resolveSeoFilename(filename: string): string {
  const clean = filename.split('?')[0].trim();
  return LEGACY_ASSET_ALIASES[clean] || clean;
}

export function normalizeAssetSrc(path: string): string {
  if (!path) return FALLBACK_PUBLIC_POOL[0];
  if (path.startsWith('/candyblush/public/assets/')) {
    const filename = path.slice('/candyblush/public/assets/'.length);
    return `${ASSETS_BASE}${resolveSeoFilename(filename)}`;
  }
  if (path.startsWith(ASSETS_BASE)) {
    const filename = path.slice(ASSETS_BASE.length);
    const resolved = `${ASSETS_BASE}${resolveSeoFilename(filename)}`;
    return resolved.includes('%') ? resolved : encodeURI(resolved);
  }
  return FALLBACK_PUBLIC_POOL[0];
}

export function SafeImage({
  src,
  fallbackSrc,
  alt,
  onError,
  ...rest
}: SafeImageProps) {
  const pool = fallbackSrc
    ? [fallbackSrc, ...FALLBACK_PUBLIC_POOL.filter((item) => item !== fallbackSrc)]
    : [...FALLBACK_PUBLIC_POOL];

  const [currentSrc, setCurrentSrc] = useState(() =>
    normalizeAssetSrc(src || pool[0])
  );
  const [fallbackIdx, setFallbackIdx] = useState(0);

  useEffect(() => {
    setCurrentSrc(normalizeAssetSrc(src || pool[0]));
    setFallbackIdx(0);
  }, [src, fallbackSrc]);

  return (
    <img
      src={currentSrc}
      alt={alt}
      onError={(e) => {
        if (fallbackIdx < pool.length) {
          const next = normalizeAssetSrc(pool[fallbackIdx]);
          if (next !== currentSrc) {
            setFallbackIdx((prev) => prev + 1);
            setCurrentSrc(next);
          } else if (fallbackIdx + 1 < pool.length) {
            setFallbackIdx((prev) => prev + 2);
            setCurrentSrc(normalizeAssetSrc(pool[fallbackIdx + 1]));
          } else {
            setFallbackIdx(pool.length);
          }
        }
        onError?.(e);
      }}
      {...rest}
    />
  );
}
