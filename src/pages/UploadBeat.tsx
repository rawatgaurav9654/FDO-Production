import { useState } from "react";
import { Upload, Music, Image, Sparkles, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import DashboardLayout from "@/components/DashboardLayout";
import { useAudioAnalysis } from "@/hooks/useAudioAnalysis";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const GENRES = ["Trap", "R&B", "Drill", "Pop", "Hip Hop", "Lo-Fi", "Afrobeat", "Cinematic"];
const MOODS = ["Dark", "Chill", "Hype", "Sad", "Melodic", "Aggressive", "Dreamy", "Bouncy", "Ethereal", "Groovy", "Intense", "Smooth", "Nostalgic", "Energetic", "Atmospheric"];
const KEYS = ["Am", "Bm", "Cm", "Dm", "Em", "Fm", "Gm", "Cmaj", "Dmaj", "Emaj", "Fmaj", "Gmaj"];
const LICENSE_TIERS = [
  { name: "MP3 Lease", exclusive: false, stems: false },
  { name: "WAV Lease", exclusive: false, stems: false },
  { name: "Premium Lease", exclusive: false, stems: true },
  { name: "Unlimited", exclusive: false, stems: true },
  { name: "Exclusive", exclusive: true, stems: true },
];

const UploadBeat = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSampleBased, setIsSampleBased] = useState(false);
  const [sampleDetails, setSampleDetails] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [bpm, setBpm] = useState("");
  const [key, setKey] = useState("");
  const [genre, setGenre] = useState("");
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [collaborators, setCollaborators] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [audioFileName, setAudioFileName] = useState("");
  const [coverFileName, setCoverFileName] = useState("");
  const [isLoadingTags, setIsLoadingTags] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [licensePrices, setLicensePrices] = useState<Record<string, string>>({});
  const [isFree, setIsFree] = useState(true);
  const [creditCost, setCreditCost] = useState("0");

  const { bpm: detectedBpm, key: detectedKey, isAnalyzing, analyzeFile } = useAudioAnalysis();

  const handleAudioSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAudioFile(file);
    setAudioFileName(file.name);
    const result = await analyzeFile(file);
    if (result) {
      setBpm(String(result.bpm));
      setKey(result.key);
      toast.success(`Detected BPM: ${result.bpm}, Key: ${result.key}`);
    }
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      setCoverFileName(file.name);
    }
  };

  const toggleMood = (mood: string) => {
    setSelectedMoods(prev =>
      prev.includes(mood) ? prev.filter(m => m !== mood) : [...prev, mood]
    );
  };

  const handleAISuggestTags = async () => {
    setIsLoadingTags(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-tags", {
        body: { title, genre, bpm: bpm ? parseInt(bpm) : null, key, description },
      });
      if (error) throw error;
      if (data?.tags?.length) {
        setSelectedMoods(data.tags);
        toast.success("AI suggested mood tags applied!");
      }
    } catch {
      toast.error("Failed to get AI suggestions");
    } finally {
      setIsLoadingTags(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error("You must be logged in"); return; }
    if (!title.trim()) { toast.error("Title is required"); return; }
    if (!audioFile) { toast.error("Audio file is required"); return; }
    if (!coverFile) { toast.error("Cover art is required"); return; }

    setIsSubmitting(true);
    try {
      const uid = user.id;
      const ts = Date.now();

      // Upload audio
      const audioPath = `${uid}/${ts}_${audioFile.name}`;
      const { error: audioErr } = await supabase.storage.from("audio").upload(audioPath, audioFile);
      if (audioErr) throw new Error("Failed to upload audio: " + audioErr.message);
      const { data: audioUrlData } = supabase.storage.from("audio").getPublicUrl(audioPath);

      // Upload cover
      const coverPath = `${uid}/${ts}_${coverFile.name}`;
      const { error: coverErr } = await supabase.storage.from("covers").upload(coverPath, coverFile);
      if (coverErr) throw new Error("Failed to upload cover: " + coverErr.message);
      const { data: coverUrlData } = supabase.storage.from("covers").getPublicUrl(coverPath);

      // Insert beat
      const { data: beatData, error: beatErr } = await supabase.from("beats").insert({
        producer_id: uid,
        title: title.trim(),
        description: description.trim() || null,
        bpm: bpm ? parseInt(bpm) : null,
        key: key || null,
        genre: genre || null,
        mood_tags: selectedMoods.length > 0 ? selectedMoods : null,
        audio_url: audioUrlData.publicUrl,
        cover_art_url: coverUrlData.publicUrl,
        collaborators: collaborators.trim() || null,
        is_sample_based: isSampleBased,
        sample_details: isSampleBased ? sampleDetails.trim() || null : null,
        credit_cost: isFree ? 0 : Math.max(0, parseInt(creditCost || "0", 10) || 0),
        status: "active",
      }).select("id").single();

      if (beatErr) throw new Error("Failed to save beat: " + beatErr.message);

      // Insert licenses for tiers with prices
      const licenseInserts = LICENSE_TIERS
        .filter(t => licensePrices[t.name] && parseFloat(licensePrices[t.name]) > 0)
        .map(t => ({
          beat_id: beatData.id,
          tier_name: t.name,
          price: parseFloat(licensePrices[t.name]),
          is_exclusive: t.exclusive,
          stems_included: t.stems,
        }));

      if (licenseInserts.length > 0) {
        const { error: licErr } = await supabase.from("licenses").insert(licenseInserts);
        if (licErr) console.error("License insert error:", licErr);
      }

      toast.success("Beat published successfully!");
      navigate("/dashboard/producer/beats");
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="producer">
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold text-foreground mb-2">Upload Beat</h1>
        <p className="text-muted-foreground mb-8">Add a new beat to your storefront</p>

        <form className="space-y-8" onSubmit={handleSubmit}>
          {/* Files */}
          <div className="glass rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-foreground">Files</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="glass rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-primary/30 transition-colors">
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-8 h-8 text-primary mb-2 animate-spin" />
                    <span className="text-sm font-medium text-foreground">Analyzing audio...</span>
                    <span className="text-xs text-muted-foreground mt-1">Detecting BPM & Key</span>
                  </>
                ) : (
                  <>
                    <Music className="w-8 h-8 text-primary mb-2" />
                    <span className="text-sm font-medium text-foreground">
                      {audioFileName || "Audio File (MP3)"}
                    </span>
                    <span className="text-xs text-muted-foreground mt-1">Required · Max 50MB · Auto-detects BPM & Key</span>
                  </>
                )}
                <input type="file" accept=".mp3" className="hidden" onChange={handleAudioSelect} />
              </label>
              <label className="glass rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-primary/30 transition-colors">
                <Image className="w-8 h-8 text-secondary mb-2" />
                <span className="text-sm font-medium text-foreground">
                  {coverFileName || "Cover Art"}
                </span>
                <span className="text-xs text-muted-foreground mt-1">Required · 1:1 ratio</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverSelect} />
              </label>
            </div>
          </div>

          {/* Details */}
          <div className="glass rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-foreground">Details</h2>
            <div>
              <Label>Title</Label>
              <Input placeholder="Beat title" className="bg-muted border-border mt-1" value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea placeholder="Describe this beat, its vibe, and who it's perfect for..." className="bg-muted border-border mt-1" rows={3} value={description} onChange={e => setDescription(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="flex items-center gap-2">
                  BPM
                  {detectedBpm && <Badge variant="secondary" className="text-[10px]">AI detected</Badge>}
                </Label>
                <Input type="number" placeholder="140" className="bg-muted border-border mt-1" value={bpm} onChange={e => setBpm(e.target.value)} />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  Key
                  {detectedKey && <Badge variant="secondary" className="text-[10px]">AI detected</Badge>}
                </Label>
                <Select value={key} onValueChange={setKey}>
                  <SelectTrigger className="bg-muted border-border mt-1"><SelectValue placeholder="Select key" /></SelectTrigger>
                  <SelectContent>{KEYS.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Genre</Label>
                <Select value={genre} onValueChange={setGenre}>
                  <SelectTrigger className="bg-muted border-border mt-1"><SelectValue placeholder="Select genre" /></SelectTrigger>
                  <SelectContent>{GENRES.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Mood / Vibe Tags</Label>
                <Button type="button" variant="outline" size="sm" onClick={handleAISuggestTags} disabled={isLoadingTags} className="text-xs">
                  {isLoadingTags ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Sparkles className="w-3 h-3 mr-1" />}
                  AI Suggest
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {MOODS.map((m) => (
                  <button key={m} type="button" onClick={() => toggleMood(m)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      selectedMoods.includes(m)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary"
                    }`}
                  >{m}</button>
                ))}
              </div>
            </div>
            <div>
              <Label>Collaborator Credits</Label>
              <Input placeholder="e.g., Co-produced by 808Wizard" className="bg-muted border-border mt-1" value={collaborators} onChange={e => setCollaborators(e.target.value)} />
            </div>
          </div>

          {/* Sample Disclosure */}
          <div className="glass rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-foreground">Sample Disclosure</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Contains samples?</p>
                <p className="text-xs text-muted-foreground">You must disclose if this beat contains any samples</p>
              </div>
              <Switch checked={isSampleBased} onCheckedChange={setIsSampleBased} />
            </div>
            {isSampleBased && (
              <Textarea placeholder="Describe the samples used, their sources, and clearance status..." className="bg-muted border-border" rows={3} value={sampleDetails} onChange={e => setSampleDetails(e.target.value)} />
            )}
          </div>

          {/* Credit access */}
          <div className="glass rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-foreground">Access</h2>
            <p className="text-xs text-muted-foreground">
              Free beats are listenable by anyone. Paid beats require buyers to spend credits to unlock.
            </p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Free beat?</p>
                <p className="text-xs text-muted-foreground">Toggle off to require credits for unlock</p>
              </div>
              <Switch checked={isFree} onCheckedChange={setIsFree} />
            </div>
            {!isFree && (
              <div>
                <Label>Credit cost to unlock</Label>
                <Input
                  type="number"
                  min={1}
                  placeholder="e.g. 25"
                  className="bg-muted border-border mt-1"
                  value={creditCost}
                  onChange={(e) => setCreditCost(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Buyers spend this many credits from their membership balance to listen.
                </p>
              </div>
            )}
          </div>

          {/* License Pricing */}
          <div className="glass rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-foreground">License Pricing</h2>
            <p className="text-xs text-muted-foreground">Set prices for each license tier. Leave blank to disable a tier.</p>
            {LICENSE_TIERS.map((tier) => (
              <div key={tier.name} className="flex items-center gap-4">
                <span className="text-sm text-foreground w-32">{tier.name}</span>
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                  <Input placeholder="0.00" className="pl-7 bg-muted border-border"
                    value={licensePrices[tier.name] || ""}
                    onChange={e => setLicensePrices(p => ({ ...p, [tier.name]: e.target.value }))}
                  />
                </div>
              </div>
            ))}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 h-12 text-base">
            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            {isSubmitting ? "Publishing..." : "Publish Beat"}
          </Button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default UploadBeat;
