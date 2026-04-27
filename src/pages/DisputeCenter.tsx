import { useState, useEffect } from "react";
import { Scale, Plus, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  open: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  under_review: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  resolved: "bg-green-500/10 text-green-400 border-green-500/20",
  dismissed: "bg-muted text-muted-foreground border-border",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  open: <AlertCircle className="w-3 h-3" />,
  under_review: <Clock className="w-3 h-3" />,
  resolved: <CheckCircle className="w-3 h-3" />,
  dismissed: <AlertCircle className="w-3 h-3" />,
};

const REASONS = [
  "Beat quality not as described",
  "License terms unclear or misleading",
  "Payment issue",
  "Unauthorized use of my beat",
  "Producer unresponsive",
  "Other",
];

const DisputeCenter = () => {
  const { user } = useAuth();
  const [disputes, setDisputes] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ reason: "", description: "", against_user_id: "" });

  useEffect(() => {
    if (!user) return;
    const fetchDisputes = async () => {
      const { data } = await supabase
        .from("disputes")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) setDisputes(data);
    };
    fetchDisputes();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.reason || !form.description) {
      toast.error("Please fill all required fields"); return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("disputes").insert({
        filed_by: user.id,
        against_user_id: form.against_user_id || user.id,
        reason: form.reason,
        description: form.description.trim(),
      });
      if (error) throw error;
      toast.success("Dispute filed successfully");
      setIsOpen(false);
      setForm({ reason: "", description: "", against_user_id: "" });
      // Refresh
      const { data } = await supabase.from("disputes").select("*").order("created_at", { ascending: false });
      if (data) setDisputes(data);
    } catch {
      toast.error("Failed to file dispute");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="producer">
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Scale className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Dispute Center</h1>
              <p className="text-muted-foreground">Resolve issues with orders and licenses</p>
            </div>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                <Plus className="w-4 h-4 mr-2" /> File Dispute
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="font-display">File a New Dispute</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div>
                  <Label>Reason *</Label>
                  <Select value={form.reason} onValueChange={v => setForm(f => ({ ...f, reason: v }))}>
                    <SelectTrigger className="bg-muted border-border mt-1"><SelectValue placeholder="Select reason" /></SelectTrigger>
                    <SelectContent>
                      {REASONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Description *</Label>
                  <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Describe the issue in detail..." className="bg-muted border-border mt-1" rows={4} required />
                </div>
                <Button type="submit" disabled={isSubmitting} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                  {isSubmitting ? "Submitting..." : "Submit Dispute"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {disputes.length === 0 ? (
          <div className="glass rounded-xl p-12 text-center">
            <Scale className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display text-lg font-semibold text-foreground mb-2">No Disputes</h3>
            <p className="text-muted-foreground text-sm">You haven't filed any disputes yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {disputes.map(d => (
              <div key={d.id} className="glass rounded-xl p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-display font-semibold text-foreground">{d.reason}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Filed {new Date(d.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge className={`${STATUS_COLORS[d.status]} flex items-center gap-1`}>
                    {STATUS_ICONS[d.status]} {d.status.replace("_", " ")}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{d.description}</p>
                {d.resolution && (
                  <div className="mt-4 p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                    <p className="text-xs text-green-400 font-medium mb-1">Resolution</p>
                    <p className="text-sm text-muted-foreground">{d.resolution}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DisputeCenter;
