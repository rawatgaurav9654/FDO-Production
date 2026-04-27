import { useState } from "react";
import { Shield, AlertTriangle, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const DMCAForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    claimant_name: "",
    claimant_email: "",
    beat_url: "",
    original_work_url: "",
    description: "",
    sworn: false,
  });

  const update = (field: string, value: string | boolean) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error("You must be logged in"); return; }
    if (!form.sworn) { toast.error("You must check the sworn statement"); return; }
    if (!form.claimant_name || !form.claimant_email || !form.description) {
      toast.error("Please fill all required fields"); return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("dmca_requests").insert({
        claimant_user_id: user.id,
        claimant_name: form.claimant_name.trim(),
        claimant_email: form.claimant_email.trim(),
        original_work_url: form.original_work_url.trim() || null,
        description: form.description.trim(),
        sworn_statement: form.sworn,
      });
      if (error) throw error;
      toast.success("DMCA request submitted successfully");
      navigate("/");
    } catch {
      toast.error("Failed to submit DMCA request");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">DMCA Takedown Request</h1>
              <p className="text-muted-foreground">Report copyright infringement</p>
            </div>
          </div>

          <div className="glass rounded-xl p-6 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground leading-relaxed">
                Filing a false DMCA claim is a serious matter. Under the Digital Millennium Copyright Act,
                you may be liable for damages if you knowingly make a false claim. Please ensure your
                claim is legitimate before proceeding.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="glass rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-foreground">Your Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Full Legal Name *</Label>
                  <Input value={form.claimant_name} onChange={e => update("claimant_name", e.target.value)}
                    placeholder="Your legal name" className="bg-muted border-border mt-1" required />
                </div>
                <div>
                  <Label>Email Address *</Label>
                  <Input type="email" value={form.claimant_email} onChange={e => update("claimant_email", e.target.value)}
                    placeholder="your@email.com" className="bg-muted border-border mt-1" required />
                </div>
              </div>
            </div>

            <div className="glass rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-foreground">Infringement Details</h2>
              <div>
                <Label>URL of Original Work</Label>
                <Input value={form.original_work_url} onChange={e => update("original_work_url", e.target.value)}
                  placeholder="https://..." className="bg-muted border-border mt-1" />
              </div>
              <div>
                <Label>Description of Infringement *</Label>
                <Textarea value={form.description} onChange={e => update("description", e.target.value)}
                  placeholder="Describe the copyrighted work and how it's being infringed..."
                  className="bg-muted border-border mt-1" rows={5} required />
              </div>
            </div>

            <div className="glass rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-foreground">Sworn Statement</h2>
              <div className="flex items-start gap-3">
                <Checkbox checked={form.sworn} onCheckedChange={(v) => update("sworn", !!v)} id="sworn" />
                <label htmlFor="sworn" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                  I swear, under penalty of perjury, that the information in this notification is accurate,
                  and that I am the copyright owner or am authorized to act on behalf of the owner of an
                  exclusive right that is allegedly infringed.
                </label>
              </div>
            </div>

            <Button type="submit" disabled={isSubmitting || !form.sworn}
              className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 h-12 text-base">
              <Send className="w-4 h-4 mr-2" /> {isSubmitting ? "Submitting..." : "Submit DMCA Request"}
            </Button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default DMCAForm;
