import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Music, Mic2, Users, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import fdoLogo from "@/assets/fdo-logo.png";

type Role = "producer" | "buyer" | "both";
type Step = "credentials" | "role" | "profile" | "producer-form";

const Signup = () => {
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [producerForm, setProducerForm] = useState({
    stage_name: "",
    full_name: "",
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
  const navigate = useNavigate();
  const { signUp, user, isRemoteAdmin, isApprovedProducer, producerApp, loading } = useAuth();

  // If they're already logged in, send them to the right place instead of the signup form.
  // Use isRemoteAdmin (real Supabase admin) so a stale env-admin session doesn't hijack the redirect.
  useEffect(() => {
    if (loading || !user) return;
    if (isRemoteAdmin) navigate("/admin", { replace: true });
    else if (isApprovedProducer) navigate("/dashboard/producer", { replace: true });
    else if (producerApp) navigate("/producer/pending", { replace: true });
    else navigate("/beats", { replace: true });
  }, [loading, user, isRemoteAdmin, isApprovedProducer, producerApp, navigate]);

  const setPF = <K extends keyof typeof producerForm>(k: K, v: string) =>
    setProducerForm((f) => ({ ...f, [k]: v }));

  const handleCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("role");
  };

  const handleRole = (r: Role) => {
    setRole(r);
    setStep(r === "buyer" ? "profile" : "producer-form");
  };

  const finalizeBuyer = async () => {
    if (!role) return;
    setIsLoading(true);
    const result = await signUp(email, password, displayName, role);
    setIsLoading(false);

    if (result.alreadyExists) {
      toast.info("That email is already registered. Log in instead.");
      navigate("/login", { replace: true, state: { email } });
      return;
    }
    if (result.error) {
      toast.error(result.error);
      setStep("credentials");
      return;
    }
    if (result.needsConfirmation) {
      toast.success("Account created. Check your email to verify, then log in.");
      navigate("/login", { replace: true, state: { email } });
      return;
    }
    toast.success("Account created! You can now browse free beats.");
    navigate("/beats", { replace: true });
  };

  const finalizeProducer = async () => {
    if (!role) return;
    if (!producerForm.stage_name || !producerForm.full_name) {
      toast.error("Stage name and full legal name are required");
      return;
    }
    setIsLoading(true);

    const effectiveDisplayName = displayName || producerForm.stage_name;
    const result = await signUp(email, password, effectiveDisplayName, role);

    if (result.alreadyExists) {
      setIsLoading(false);
      toast.info("That email is already registered. Log in to submit your application.");
      navigate("/login", { replace: true, state: { email, then: "/producer/apply" } });
      return;
    }
    if (result.error || !result.userId) {
      setIsLoading(false);
      toast.error(result.error ?? "Could not create account");
      setStep("credentials");
      return;
    }
    if (result.needsConfirmation) {
      setIsLoading(false);
      toast.success("Account created. Verify your email, then log in to submit your application.");
      navigate("/login", { replace: true, state: { email, then: "/producer/apply" } });
      return;
    }

    const genresArr = producerForm.genres
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const socialLinks: Record<string, string> = {};
    if (producerForm.instagram) socialLinks.instagram = producerForm.instagram;
    if (producerForm.youtube) socialLinks.youtube = producerForm.youtube;
    if (producerForm.soundcloud) socialLinks.soundcloud = producerForm.soundcloud;

    const { error: appError } = await supabase.from("producer_applications").insert({
      user_id: result.userId,
      stage_name: producerForm.stage_name,
      full_name: producerForm.full_name,
      email,
      phone: producerForm.phone || null,
      country: producerForm.country || null,
      years_experience: producerForm.years_experience
        ? parseInt(producerForm.years_experience, 10)
        : null,
      genres: genresArr,
      portfolio_url: producerForm.portfolio_url || null,
      bio: producerForm.bio || null,
      sample_beat_url: producerForm.sample_beat_url || null,
      social_links: socialLinks,
    });

    setIsLoading(false);
    if (appError) {
      toast.error(`Account created, but application failed: ${appError.message}`);
      navigate("/producer/apply", { replace: true });
      return;
    }
    toast.success("Account created and application submitted. Waiting for admin approval.");
    navigate("/producer/pending", { replace: true });
  };

  const handleProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role === "buyer") {
      await finalizeBuyer();
    }
  };

  const handleProducerForm = async (e: React.FormEvent) => {
    e.preventDefault();
    await finalizeProducer();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className={`w-full ${step === "producer-form" ? "max-w-2xl" : "max-w-md"}`}>
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <img src={fdoLogo} alt="FDOproduction" className="h-16 w-auto" />
        </Link>

        <div className="glass rounded-xl p-8">
          {step === "credentials" && (
            <>
              <h1 className="font-display text-2xl font-bold text-foreground text-center mb-2">Create your account</h1>
              <p className="text-muted-foreground text-center text-sm mb-8">Start your music journey</p>
              <form onSubmit={handleCredentials} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 bg-muted border-border" required />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type={showPassword ? "text" : "password"} placeholder="Password (8+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 pr-10 bg-muted border-border" required minLength={8} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">Continue</Button>
              </form>
              <p className="text-center text-sm text-muted-foreground mt-6">
                Already have an account? <Link to="/login" className="text-primary hover:underline">Log in</Link>
              </p>
            </>
          )}

          {step === "role" && (
            <>
              <h1 className="font-display text-2xl font-bold text-foreground text-center mb-2">What's your role?</h1>
              <p className="text-muted-foreground text-center text-sm mb-8">Producers and Both will need admin approval</p>
              <div className="space-y-3">
                {[
                  { id: "producer" as const, icon: Music, title: "Producer", desc: "Upload & sell beats (admin approval required)" },
                  { id: "buyer" as const, icon: Mic2, title: "Artist / Buyer", desc: "Browse & buy beats" },
                  { id: "both" as const, icon: Users, title: "Both", desc: "Sell and buy beats (admin approval required)" },
                ].map((r) => (
                  <button key={r.id} onClick={() => handleRole(r.id)}
                    className="w-full glass rounded-xl p-4 flex items-center gap-4 hover:border-primary/50 transition-all text-left group">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center group-hover:from-primary/20 group-hover:to-secondary/20 transition-colors">
                      <r.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-foreground">{r.title}</h3>
                      <p className="text-xs text-muted-foreground">{r.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
              <button onClick={() => setStep("credentials")} className="w-full text-center text-sm text-muted-foreground hover:text-foreground mt-4">← Back</button>
            </>
          )}

          {step === "profile" && (
            <>
              <h1 className="font-display text-2xl font-bold text-foreground text-center mb-2">Set up your profile</h1>
              <p className="text-muted-foreground text-center text-sm mb-8">How should people find you?</p>
              <form onSubmit={handleProfile} className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Display name / Artist name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="pl-10 bg-muted border-border" required />
                </div>
                <div className="flex items-start gap-2">
                  <Checkbox id="terms" checked={acceptedTerms} onCheckedChange={(c) => setAcceptedTerms(c === true)} className="mt-1" />
                  <label htmlFor="terms" className="text-sm text-muted-foreground">
                    I agree to the <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                  </label>
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90" disabled={!acceptedTerms || isLoading}>
                  {isLoading ? "Creating account..." : "Start Exploring"}
                </Button>
              </form>
              <button onClick={() => setStep("role")} className="w-full text-center text-sm text-muted-foreground hover:text-foreground mt-4">← Back</button>
            </>
          )}

          {step === "producer-form" && (
            <>
              <h1 className="font-display text-2xl font-bold text-foreground text-center mb-2">
                {role === "both" ? "Set up your producer profile" : "Producer application"}
              </h1>
              <p className="text-muted-foreground text-center text-sm mb-8">
                Tell us about yourself. Your account will be created and submitted for admin approval.
              </p>
              <form onSubmit={handleProducerForm} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Stage / Producer name *</Label>
                    <Input value={producerForm.stage_name} onChange={(e) => setPF("stage_name", e.target.value)} required />
                  </div>
                  <div>
                    <Label>Full legal name *</Label>
                    <Input value={producerForm.full_name} onChange={(e) => setPF("full_name", e.target.value)} required />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input value={producerForm.phone} onChange={(e) => setPF("phone", e.target.value)} />
                  </div>
                  <div>
                    <Label>Country</Label>
                    <Input value={producerForm.country} onChange={(e) => setPF("country", e.target.value)} />
                  </div>
                  <div>
                    <Label>Years of experience</Label>
                    <Input type="number" min={0} value={producerForm.years_experience} onChange={(e) => setPF("years_experience", e.target.value)} />
                  </div>
                  <div>
                    <Label>Genres (comma separated)</Label>
                    <Input placeholder="Trap, Lo-fi, R&B" value={producerForm.genres} onChange={(e) => setPF("genres", e.target.value)} />
                  </div>
                </div>

                <div>
                  <Label>Portfolio URL</Label>
                  <Input placeholder="https://..." value={producerForm.portfolio_url} onChange={(e) => setPF("portfolio_url", e.target.value)} />
                </div>

                <div>
                  <Label>Sample beat URL (optional)</Label>
                  <Input placeholder="https://..." value={producerForm.sample_beat_url} onChange={(e) => setPF("sample_beat_url", e.target.value)} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Instagram</Label>
                    <Input value={producerForm.instagram} onChange={(e) => setPF("instagram", e.target.value)} />
                  </div>
                  <div>
                    <Label>YouTube</Label>
                    <Input value={producerForm.youtube} onChange={(e) => setPF("youtube", e.target.value)} />
                  </div>
                  <div>
                    <Label>SoundCloud</Label>
                    <Input value={producerForm.soundcloud} onChange={(e) => setPF("soundcloud", e.target.value)} />
                  </div>
                </div>

                <div>
                  <Label>Bio / About you</Label>
                  <Textarea rows={4} value={producerForm.bio} onChange={(e) => setPF("bio", e.target.value)} />
                </div>

                <div className="flex items-start gap-2 pt-2">
                  <Checkbox id="terms-producer" checked={acceptedTerms} onCheckedChange={(c) => setAcceptedTerms(c === true)} className="mt-1" />
                  <label htmlFor="terms-producer" className="text-sm text-muted-foreground">
                    I agree to the <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                  </label>
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90" disabled={!acceptedTerms || isLoading}>
                  {isLoading ? "Submitting…" : "Create account & submit application"}
                </Button>
              </form>
              <button onClick={() => setStep("role")} className="w-full text-center text-sm text-muted-foreground hover:text-foreground mt-4">← Back</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Signup;
