import { DistrictMosaic } from '@/shared/ui/DistrictMosaic';

/** Districts lit up by a radar beam behind the location form. */
export const LocationBackdrop = () => (
  <>
    <div className="fixed inset-0 pointer-events-none z-0 bg-body" />
    <DistrictMosaic
      isScanned
      className="fixed inset-0 w-full h-full pointer-events-none z-0 text-textMain/[0.035] dark:text-white/[0.035] [mask-image:radial-gradient(ellipse_75%_75%_at_50%_50%,black_30%,transparent_100%)] [--mosaic-lit:rgba(16,185,129,0.45)]"
    />
    <div className="radar-scanner z-0" />
  </>
);
