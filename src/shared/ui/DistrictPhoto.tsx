import { useState } from 'react';
import { DistrictMosaic } from './DistrictMosaic';

interface DistrictPhotoProps {
  readonly name?: string;
  readonly url?: string | null;
  /** A photo of the first screen is asked for before the others. */
  readonly isPriority?: boolean;
  /** For white text over the picture. */
  readonly isDark?: boolean;
  readonly className?: string;
}

/** The mosaic is there from the start; the photo appears over it when it has loaded, or never if it fails. */
export const DistrictPhoto = ({ name, url, isPriority = false, isDark = false, className = '' }: DistrictPhotoProps) => {
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  return (
    <>
      <DistrictMosaic seed={name} className={`absolute inset-0 w-full h-full ${isDark ? 'bg-[#141b26] text-white/10' : 'bg-[#cfe3da] text-white/65 dark:bg-[#141b26] dark:text-white/10'}`} />
      {url && failedUrl !== url && (
        <img
          src={url}
          alt={name ?? ''}
          className={`absolute inset-0 w-full h-full object-cover transition-[opacity,transform] duration-500 ease-out ${loadedUrl === url ? 'opacity-100' : 'opacity-0'} ${className}`}
          loading={isPriority ? 'eager' : 'lazy'}
          decoding="async"
          // @ts-expect-error React 18 passes only the lowercase attribute on
          fetchpriority={isPriority ? 'high' : 'auto'}
          onLoad={() => setLoadedUrl(url)}
          onError={() => setFailedUrl(url)}
        />
      )}
    </>
  );
};
