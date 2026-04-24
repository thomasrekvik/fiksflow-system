import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useCompany } from "@/hooks/use-company";

/**
 * Redirects to /setup when the company hasn't been configured yet.
 * /setup itself is exempt to avoid infinite loops.
 */
const SetupGate = ({ children }: { children: ReactNode }) => {
  const { company, loading } = useCompany();
  const location = useLocation();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Laster...</div>;
  }

  const setupDone = company?.setup_completed === true;
  if (!setupDone && location.pathname !== "/setup") {
    return <Navigate to="/setup" replace />;
  }

  return <>{children}</>;
};

export default SetupGate;
