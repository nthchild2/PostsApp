import { useEffect, useState } from 'react';

/**
 * True once `flag` has stayed true for `delay` ms; false again as soon as it turns false.
 * For loading indicators: a wait shorter than the delay shows nothing, so a fast answer never
 * flashes a skeleton or spinner.
 */
export function useDelayedFlag(flag: boolean, delay: number): boolean {
  const [elapsed, setElapsed] = useState(false);
  useEffect(() => {
    if (!flag) return;
    const timeout = setTimeout(() => setElapsed(true), delay);
    return () => {
      clearTimeout(timeout);
      setElapsed(false);
    };
  }, [flag, delay]);
  return flag && elapsed;
}
