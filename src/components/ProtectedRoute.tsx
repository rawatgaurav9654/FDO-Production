import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

type Require = "auth" | "admin" | "approved-producer" | "buyer";

interface Props {
  children: React.ReactNode;
  require?: Require;
}

const ProtectedRoute = ({ children, require = "auth" }: Props) => {
  const {
    user,
    loading,
    isAdmin,
    isLocalAdmin,
    isApprovedProducer,
    producerApp,
  } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Admin routes: a local-admin session bypasses the Supabase user requirement.
  if (require === "admin") {
    if (isAdmin || isLocalAdmin) return <>{children}</>;
    return <Navigate to="/admin/login" replace />;
  }

  if (!user) return <Navigate to="/login" replace />;

  if (require === "approved-producer") {
    if (isApprovedProducer || isAdmin) return <>{children}</>;
    // Pending or rejected applicants see the waiting screen.
    if (producerApp) return <Navigate to="/producer/pending" replace />;
    // Plain buyer trying to reach producer dashboard → send them to their own dashboard,
    // not into the producer application flow (that's only for users who actively chose producer).
    return <Navigate to="/dashboard/artist" replace />;
  }

  if (require === "buyer") {
    // Approved producers should be on their own dashboard, not the artist one.
    if (isApprovedProducer && !isAdmin) return <Navigate to="/dashboard/producer" replace />;
    return <>{children}</>;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
