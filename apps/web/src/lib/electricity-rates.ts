import { useEffect, useState } from "react";
import { builtInRates } from "@dt-energy/shared";
import { fetchElectricityRates } from "./api";

const hasLiveRates = process.env.NEXT_PUBLIC_LIVE_RATES === "yes";

/**
 * What customers pay for electricity now. Only the full backend has newer rates than the built-in ones,
 * so without it there is nothing to ask for.
 */
export function useElectricityRates() {
  const [rates, setRates] = useState(builtInRates);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!hasLiveRates) return;
    fetchElectricityRates().then(setRates, () => setFailed(true));
  }, []);

  return { rates, failed };
}
