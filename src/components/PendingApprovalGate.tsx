import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const ALLOWED_PATHS = ["/producer/pending", "/login", "/signup", "/terms", "/privacy"];

const PendingApprovalGate = ({ children }: { children: ReactNode }) => {
  const { isProducerPending, loading } = useAuth();
  const location = useLocation();

  if (loading || !isProducerPending) return <>{children}</>;

  const onAllowed = ALLOWED_PATHS.some(
    (p) => location.pathname === p || location.pathname.startsWith(`${p}/`),
  );
  if (onAllowed) return <>{children}</>;

  return <Navigate to="/producer/pending" replace />;
};

export default PendingApprovalGate;
