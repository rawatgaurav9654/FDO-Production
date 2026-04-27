import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Hourglass, XCircle, CheckCircle } from "lucide-react";

const ProducerPending = () => {
  const { user, loading, producerApp, isApprovedProducer, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (isApprovedProducer) navigate("/dashboard/producer", { replace: true });
  }, [isApprovedProducer, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const status = producerApp?.status ?? "none";

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full glass rounded-xl p-8 text-center">
        {status === "pending" && (
          <>
            <div className="mx-auto w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center mb-4">
              <Hourglass className="w-8 h-8 text-yellow-500" />
            </div>
            <h1 className="font-display text-2xl font-bold mb-2">Application under review</h1>
            <p className="text-muted-foreground text-sm mb-6">
              Your producer application has been submitted. An admin will review it and you'll be able
              to access the producer dashboard as soon as it's approved.
            </p>
          </>
        )}

        {status === "rejected" && (
          <>
            <div className="mx-auto w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
            <h1 className="font-display text-2xl font-bold mb-2">Application rejected</h1>
            <p className="text-muted-foreground text-sm mb-6">
              Unfortunately your producer application was not approved. You can continue to use the
              platform as an artist, or submit a new application.
            </p>
            <Button className="w-full mb-2" onClick={() => navigate("/producer/apply")}>
              Submit a new application
            </Button>
          </>
        )}

        {status === "approved" && (
          <>
            <div className="mx-auto w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h1 className="font-display text-2xl font-bold mb-2">You're approved!</h1>
            <p className="text-muted-foreground text-sm mb-6">Redirecting to your dashboard…</p>
          </>
        )}

        {status === "none" && (
          <>
            <h1 className="font-display text-2xl font-bold mb-2">No application yet</h1>
            <p className="text-muted-foreground text-sm mb-6">
              You haven't submitted a producer application. Fill it out to request approval.
            </p>
            <Button className="w-full mb-2" onClick={() => navigate("/producer/apply")}>
              Submit application
            </Button>
          </>
        )}

        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={refreshProfile}>
            Refresh status
          </Button>
          <Button variant="outline" className="flex-1" onClick={signOut}>
            Log out
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProducerPending;
