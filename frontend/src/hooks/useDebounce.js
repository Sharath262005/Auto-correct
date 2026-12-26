import { useEffect, useState } from "react";

/**
 * Delays propagating rapid value changes until `delay` ms have elapsed
 * since the last update.
 *
 * @template T
 * @param {T} value - Input value to debounce.
 * @param {number} [delay=250] - Debounce delay in milliseconds.
 * @returns {T} Debounced value.
 */
export function useDebounce(value, delay = 250) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
