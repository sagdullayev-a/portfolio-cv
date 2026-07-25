import { createContext, useContext, ReactNode } from "react";
import useDevicePerformance, { PerformanceTier } from "@/hooks/useDevicePerformance";

const PerformanceContext = createContext<PerformanceTier>("high");

export function PerformanceProvider({ children }: { children: ReactNode }) {
  const tier = useDevicePerformance();

  return (
    <PerformanceContext.Provider value={tier}>
      <div className={tier === "low" ? "performance-low" : ""}>
        {children}
      </div>
    </PerformanceContext.Provider>
  );
}

export function usePerformanceTier(): PerformanceTier {
  return useContext(PerformanceContext);
}

export default PerformanceProvider;
