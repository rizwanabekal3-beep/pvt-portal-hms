import { createContext, useContext } from "react";

export const HospitalContext = createContext(null);

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) {
    throw new Error("useHospital must be used inside a HospitalProvider");
  }
  return ctx;
}
