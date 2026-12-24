import { MOSAIC_CELLS } from './districtMosaicCells';

const CENTRE = { x: 600, y: 400 };
/** One turn of the radar beam in LocationBackdrop; must match .radar-scanner in index.css. */
const SCAN_SECONDS = 12;

/** The beam starts at the top and goes clockwise; a cell lights up when the beam reaches it. */
const scanDelay = (x: number, y: number) => {
  const turn = (Math.atan2(x - CENTRE.x, CENTRE.y - y) / (2 * Math.PI) + 1) % 1;
  return `${((turn - 1) * SCAN_SECONDS).toFixed(2)}s`;
};

const hash = (text: string) => [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);

interface DistrictMosaicProps {
  readonly className?: string;
  /** A name: the same district always gets the same picture. */
  readonly seed?: string;
  /** Lights cells up in step with the radar beam. */
  readonly isScanned?: boolean;
}

/** Districts of an invented city: the pattern of the brand picture, used where there is no photo. */
export const DistrictMosaic = ({ className = '', seed = '', isScanned = false }: DistrictMosaicProps) => {
  const start = hash(seed);
  // A different part of the city for every name.
  const viewBox = seed ? `${start % 620} ${(start >>> 5) % 420} 560 350` : '0 0 1200 800';

  return (
    <svg aria-hidden="true" viewBox={viewBox} preserveAspectRatio="xMidYMid slice" className={className}>
      {MOSAIC_CELLS.map(([x, y, path], index) => {
        const isLit = isScanned ? index % 4 === 1 : (index * 7 + start) % 9 === 0;
        return (
          <g key={path}>
            <path d={path} className="mosaic-cell" />
            {isLit && (
              <path d={path} className={isScanned ? 'mosaic-lit mosaic-scan' : 'mosaic-lit'} style={isScanned ? { animationDelay: scanDelay(x, y) } : undefined} />
            )}
          </g>
        );
      })}
    </svg>
  );
};
