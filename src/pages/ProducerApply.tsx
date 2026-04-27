import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const ProducerApply = () => {
  const { user, loading, refreshProfile, producerApp } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    stage_name: "",
    full_name: "",
    email: "",
    phone: "",
    country: "",
    years_experience: "",
    genres: "",
    portfolio_url: "",
    bio: "",
    sample_beat_url: "",
    instagram: "",
    youtube: "",
    soundcloud: "",
  });

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (user?.email) setForm((f) => ({ ...f, email: f.email || user.email! }));
  }, [user]);

  useEffect(() => {
    if (producerApp && producerApp.status !== "rejected") {
      navigate("/producer/pending", { replace: true });
    }
  }, [producerApp, navigate]);

  const set = <K extends keyof typeof form>(k: K, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!form.stage_name || !form.full_name || !form.email) {
      toast.error("Stage name, full name and email are required");
      return;
    }

    setSubmitting(true);
    const genresArr = form.genres
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const socialLinks: Record<string, string> = {};
    if (form.instagram) socialLinks.instagram = form.instagram;
    if (form.youtube) socialLinks.youtube = form.youtube;
    if (form.soundcloud) socialLinks.soundcloud = form.soundcloud;

    const { error } = await supabase.from("producer_applications").insert({
      user_id: user.id,
      stage_name: form.stage_name,
      full_name: form.full_name,
      email: form.email,
      phone: form.phone || null,
      country: form.country || null,
      years_experience: form.years_experience ? parseInt(form.years_experience, 10) : null,
      genres: genresArr,
      portfolio_url: form.portfolio_url || null,
      bio: form.bio || null,
      sample_beat_url: form.sample_beat_url || null,
      social_links: socialLinks,
    });

    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Application submitted. The admin will review it shortly.");
    await refreshProfile();
    navigate("/producer/pending");
  };

  return (
    <div className="min-h-screen bg-background px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <div className="glass rounded-xl p-8">
          <h1 className="font-display text-2xl font-bold mb-2">Become a Producer</h1>
          <p className="text-muted-foreground text-sm mb-8">
            Tell us about yourself. An admin will review your application and notify you once approved.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Stage / Producer name *</Label>
                <Input value={form.stage_name} onChange={(e) => set("stage_name", e.target.value)} required />
              </div>
              <div>
                <Label>Full legal name *</Label>
                <Input value={form.full_name} onChange={(e) => set("full_name", e.target.value)} required />
              </div>
              <div>
                <Label>Email *</Label>
                <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
              </div>
              <div>
                <Label>Country</Label>
                <Input value={form.country} onChange={(e) => set("country", e.target.value)} />
              </div>
              <div>
                <Label>Years of experience</Label>
                <Input type="number" min={0} value={form.years_experience} onChange={(e) => set("years_experience", e.target.value)} />
              </div>
            </div>

            <div>
              <Label>Genres (comma separated)</Label>
              <Input placeholder="Trap, Lo-fi, R&B" value={form.genres} onChange={(e) => set("genres", e.target.value)} />
            </div>

            <div>
              <Label>Portfolio URL</Label>
              <Input placeholder="https://..." value={form.portfolio_url} onChange={(e) => set("portfolio_url", e.target.value)} />
            </div>

            <div>
              <Label>Sample beat URL (optional)</Label>
              <Input placeholder="https://..." value={form.sample_beat_url} onChange={(e) => set("sample_beat_url", e.target.value)} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Instagram</Label>
                <Input value={form.instagram} onChange={(e) => set("instagram", e.target.value)} />
              </div>
              <div>
                <Label>YouTube</Label>
                <Input value={form.youtube} onChange={(e) => set("youtube", e.target.value)} />
              </div>
              <div>
                <Label>SoundCloud</Label>
                <Input value={form.soundcloud} onChange={(e) => set("soundcloud", e.target.value)} />
              </div>
            </div>

            <div>
              <Label>Bio / About you</Label>
              <Textarea rows={4} value={form.bio} onChange={(e) => set("bio", e.target.value)} />
            </div>

            <Button type="submit" className="w-full bg-gradient-to-r from-primary to-secondary" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit application"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProducerApply;
