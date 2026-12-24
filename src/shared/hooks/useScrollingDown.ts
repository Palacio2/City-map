import { useEffect, useState } from 'react';

/** Smaller movements are a trembling finger, not a direction. */
const STEP_PX = 12;
/** Near the top everything stays in place. */
const TOP_PX = 80;

/** True while the page is being read downwards: floating buttons step aside and come back on the way up. */
export function useScrollingDown(): boolean {
  const [isDown, setIsDown] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      if (Math.abs(now - last) < STEP_PX) return;
      setIsDown(now > last && now > TOP_PX);
      last = now;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return isDown;
}
