import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { useCompany } from "./use-company";

const STORAGE_KEY = "activeLocation";

type Ctx = {
  /** Currently active location name. Empty string when not yet selected. */
  activeLocation: string;
  /** Set active location and persist to localStorage. */
  setActiveLocation: (loc: string) => void;
  /** True when no location is selected yet but locations are available. */
  needsSelection: boolean;
};

const ActiveLocationContext = createContext<Ctx>({
  activeLocation: "",
  setActiveLocation: () => {},
  needsSelection: false,
});

export const ActiveLocationProvider = ({ children }: { children: ReactNode }) => {
  const { locationNames, loading } = useCompany();
  const [activeLocation, setActiveLocationState] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem(STORAGE_KEY) || "";
  });

  // Validate stored location still exists; clear if not.
  useEffect(() => {
    if (loading) return;
    if (activeLocation && !locationNames.includes(activeLocation)) {
      setActiveLocationState("");
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [loading, locationNames, activeLocation]);

  const setActiveLocation = useCallback((loc: string) => {
    setActiveLocationState(loc);
    if (loc) localStorage.setItem(STORAGE_KEY, loc);
    else localStorage.removeItem(STORAGE_KEY);
  }, []);

  const needsSelection = !loading && !activeLocation && locationNames.length > 0;

  return (
    <ActiveLocationContext.Provider value={{ activeLocation, setActiveLocation, needsSelection }}>
      {children}
    </ActiveLocationContext.Provider>
  );
};

export const useActiveLocation = () => useContext(ActiveLocationContext);
