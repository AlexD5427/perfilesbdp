'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * SmartImage — resilient progressive image.
 *
 * The profile images come from arbitrary public URLs pasted into the Google
 * Sheet, so we can't rely on the Next.js image optimizer (which needs each host
 * whitelisted). Instead we use a native <img> with:
 *  - lazy loading + async decoding for speed,
 *  - a blurred placeholder that fades out on load,
 *  - graceful handling of broken links (shows a subtle fallback),
 * supporting any format the browser understands (jpg/png/webp/avif/gif/svg).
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
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn('relative overflow-hidden bg-surface/40', className)}>
      {/* Placeholder shimmer */}
      {!loaded && !failed && (
        <div
          aria-hidden
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-blue/20 to-cyan/10"
        />
      )}
      {failed ? (
        <div
          aria-hidden
          className="absolute inset-0 grid place-items-center bg-gradient-to-br from-blue/25 to-green/15 text-ink-dim"
        >
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-5-5L5 21" />
          </svg>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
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
