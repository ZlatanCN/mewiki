import { useState, useEffect } from "react";

const useDebounce = <T>(value: T, delay: number): T => {
  const [state, setState] = useState({
    debouncedValue: value,
  });

  useEffect(() => {
    const timer = setTimeout(
      () => setState((prevState) => ({ ...prevState, debouncedValue: value })),
      delay,
    );
    return () => clearTimeout(timer);
  }, [value, delay]);

  return state.debouncedValue;
};

export { useDebounce };
