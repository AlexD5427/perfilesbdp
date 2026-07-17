'use client';

import { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * SmartImage — resilient progressive image.
 *
 * The profile images come from arbitrary public URLs pasted into the Google
 * Sheet, so we can't rely on the Next.js image optimizer (which needs each host
 * whitelisted). Instead we use a native <img> with:
 *  - lazy loading + async decoding for speed,
 *  - a shimmering placeholder that fades out on load,
 *  - a clean, intentional fallback for broken links,
 * supporting any format the browser understands (jpg/png/webp/avif/gif/svg).
 *
 * Note the mount-time `complete` check: if the browser finishes loading the
 * image (e.g. from cache, or a tiny local asset) BEFORE React attaches the
 * `onLoad` handler, that event never fires. Without this check the image would
 * stay stuck at opacity 0 and the tile would look empty — a subtle but very
 * visible bug. We reconcile the real <img> state on mount to avoid it.
 */
export function SmartImage({
  src,
  alt,
  className,
  priority = false,
  sizes,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Reconcile with the real element state on mount (handles the cached-image
  // race where onLoad/onError may have already fired).
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete) {
      if (img.naturalWidth > 0) setLoaded(true);
      else setFailed(true);
    }
  }, [src]);

  return (
    <div className={cn('relative overflow-hidden bg-surface/40', className)}>
      {/* Placeholder shimmer */}
      {!loaded && !failed && (
        <div
          aria-hidden
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-blue/25 via-cyan/10 to-green/15"
        />
      )}
      {failed ? (
        <div
          aria-hidden
          className="absolute inset-0 grid place-items-center bg-gradient-to-br from-blue/25 to-green/15 text-ink-dim"
        >
          <div className="flex flex-col items-center gap-2 px-4 text-center">
            <ImageOff className="h-9 w-9 opacity-70" aria-hidden />
            <span className="text-xs font-medium">Imagen no disponible</span>
          </div>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            'h-full w-full object-cover transition-[opacity,transform,filter] duration-700 ease-out',
            loaded ? 'scale-100 opacity-100 blur-0' : 'scale-105 opacity-0 blur-md',
          )}
        />
      )}
    </div>
  );
}
