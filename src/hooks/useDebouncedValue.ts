import { useEffect, useState } from 'react';

/**
 * The value, once it has stopped changing for `delay` ms. For work that shouldn't run on every
 * keystroke, such as a search request.
 */
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timeout);
  }, [value, delay]);
  return debounced;
}
