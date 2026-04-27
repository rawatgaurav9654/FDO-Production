import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

type Require = "auth" | "admin" | "approved-producer";

interface Props {
  children: React.ReactNode;
  require?: Require;
}

const ProtectedRoute = ({ children, require = "auth" }: Props) => {
  const { user, loading, isAdmin, isApprovedProducer, producerApp } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to={require === "admin" ? "/admin/login" : "/login"} replace />;

  if (require === "admin" && !isAdmin) return <Navigate to="/admin/login" replace />;

  if (require === "approved-producer" && !isApprovedProducer && !isAdmin) {
    if (producerApp) return <Navigate to="/producer/pending" replace />;
    return <Navigate to="/producer/apply" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
