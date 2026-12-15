import { useEffect, useRef } from "react";
import { onDataBerubah } from "./storage";

// Panggil ulang `fn` setiap data demo berubah (tab yang sama maupun tab lain).
export function useDataBerubah(fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => onDataBerubah(() => ref.current()), []);
}
