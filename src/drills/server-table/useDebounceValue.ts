import { useEffect, useRef, useState } from "react";

export function useDebounceValue<T>(value: T, delayMs: number) {
  const [debounce, setDebounce] = useState(value);
  const timeout = useRef<number | null>(null);

  useEffect(() => {
    if (timeout.current !== null) {
      clearTimeout(timeout.current);
    }

    timeout.current = setTimeout(() => {
      setDebounce(value);
    }, delayMs);

    return () => {
      if (timeout.current !== null) {
        clearTimeout(timeout.current);
      }
    };
  }, [value, delayMs]);

  return debounce;
}
