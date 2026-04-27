import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, Sparkles, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import BeatCard from "@/components/BeatCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const GENRES = ["All", "Trap", "R&B", "Drill", "Pop", "Hip Hop", "Lo-Fi", "Afrobeat", "Cinematic"];
const MOODS = ["All", "Dark", "Chill", "Hype", "Sad", "Melodic", "Aggressive", "Dreamy"];
const SORT_OPTIONS = ["Newest", "Popular", "Price: Low-High", "Price: High-Low"];

const DEMO_BEATS = [
  { id: "1", title: "Midnight Eclipse", producer: "ProdByNova", coverArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop", bpm: 140, musicalKey: "Am", genre: "Trap", price: 29.99, plays: 12400 },
  { id: "2", title: "Golden Hour", producer: "SkyBeats", coverArt: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop", bpm: 95, musicalKey: "Cmaj", genre: "R&B", price: 39.99, plays: 8200, isExclusive: true },
  { id: "3", title: "Neon Drip", producer: "808Wizard", coverArt: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop", bpm: 155, musicalKey: "Fm", genre: "Drill", price: 24.99, plays: 19800 },
  { id: "4", title: "Velvet Dreams", producer: "CloudNine", coverArt: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop", bpm: 120, musicalKey: "Dbmaj", genre: "Pop", price: 34.99, plays: 5600 },
  { id: "5", title: "Dark Matter", producer: "ProdByNova", coverArt: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=400&fit=crop", bpm: 130, musicalKey: "Em", genre: "Trap", price: 49.99, plays: 23100, isExclusive: true },
  { id: "6", title: "Sunset Cruise", producer: "MelodyKing", coverArt: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop", bpm: 88, musicalKey: "Gmaj", genre: "R&B", price: 19.99, plays: 6300 },
  { id: "7", title: "Tokyo Drift", producer: "808Wizard", coverArt: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&h=400&fit=crop", bpm: 145, musicalKey: "Cm", genre: "Drill", price: 34.99, plays: 15700 },
  { id: "8", title: "Cloud Walker", producer: "CloudNine", coverArt: "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=400&h=400&fit=crop", bpm: 75, musicalKey: "Fmaj", genre: "Lo-Fi", price: 14.99, plays: 9400 },
];

const Marketplace = () => {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("Newest");
  const [isSmartSearching, setIsSmartSearching] = useState(false);
  const [smartResults, setSmartResults] = useState<any[] | null>(null);
  const [parsedFilters, setParsedFilters] = useState<any>(null);

  const handleSmartSearch = async () => {
    if (!search.trim()) return;
    setIsSmartSearching(true);
    setParsedFilters(null);
    try {
      const { data, error } = await supabase.functions.invoke("smart-search", {
        body: { query: search },
      });
      if (error) throw error;
      if (data?.results?.length) {
        setSmartResults(data.results);
        setParsedFilters(data.filters);
        toast.success(`Found ${data.results.length} beats matching your search`);
      } else {
        setSmartResults([]);
        toast.info("No beats found. Try a different description.");
      }
    } catch (err) {
      toast.error("Smart search failed, using standard filters");
      setSmartResults(null);
    } finally {
      setIsSmartSearching(false);
    }
  };

  const clearSmartSearch = () => {
    setSmartResults(null);
    setParsedFilters(null);
    setSearch("");
  };

  const filtered = DEMO_BEATS.filter((b) => {
    if (search && !b.title.toLowerCase().includes(search.toLowerCase()) && !b.producer.toLowerCase().includes(search.toLowerCase())) return false;
    if (genre !== "All" && b.genre !== genre) return false;
    return true;
  });

  const displayBeats = smartResults !== null
    ? smartResults.map((b: any) => ({
        id: b.id,
        title: b.title,
        producer: "Producer",
        coverArt: b.cover_art_url || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
        bpm: b.bpm || 0,
        musicalKey: b.key || "",
        genre: b.genre || "",
        price: 29.99,
        plays: b.plays || 0,
      }))
    : filtered;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">Browse Beats</h1>
            <p className="text-muted-foreground mt-1">Discover your next hit</p>
          </div>

          <div className="flex flex-col md:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Try: &quot;dark emotional piano beat 140 bpm&quot; or search by name..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); if (!e.target.value) clearSmartSearch(); }}
                onKeyDown={(e) => e.key === "Enter" && handleSmartSearch()}
                className="pl-10 pr-24 bg-card border-border"
              />
              <Button
                size="sm"
                onClick={handleSmartSearch}
                disabled={isSmartSearching || !search.trim()}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 text-xs bg-primary/90 hover:bg-primary"
              >
                {isSmartSearching ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Sparkles className="w-3 h-3 mr-1" />}
                Smart Search
              </Button>
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[160px] bg-card border-border"><SelectValue /></SelectTrigger>
              <SelectContent>{SORT_OPTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal className="w-4 h-4 mr-2" />Filters
            </Button>
          </div>

          {parsedFilters && (
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="text-xs text-muted-foreground">AI understood:</span>
              {parsedFilters.genre && <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">Genre: {parsedFilters.genre}</span>}
              {parsedFilters.mood && <span className="text-xs px-2 py-0.5 rounded-full bg-secondary/10 text-secondary">Mood: {parsedFilters.mood}</span>}
              {parsedFilters.bpm_min && <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">BPM: {parsedFilters.bpm_min}-{parsedFilters.bpm_max}</span>}
              {parsedFilters.key && <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">Key: {parsedFilters.key}</span>}
              <button onClick={clearSmartSearch} className="text-xs text-muted-foreground hover:text-foreground underline ml-2">Clear</button>
            </div>
          )}

          {showFilters && (
            <div className="glass rounded-xl p-6 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-muted-foreground mb-2 block">Genre</label>
                <Select value={genre} onValueChange={setGenre}>
                  <SelectTrigger className="bg-muted border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>{GENRES.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-2 block">Mood</label>
                <Select><SelectTrigger className="bg-muted border-border"><SelectValue placeholder="All" /></SelectTrigger>
                  <SelectContent>{MOODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-2 block">BPM Range</label>
                <Slider defaultValue={[60, 200]} min={60} max={200} step={5} className="mt-3" />
                <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>60</span><span>200</span></div>
              </div>
            </div>
          )}

          {smartResults === null && (
            <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
              {GENRES.map((g) => (
                <button key={g} onClick={() => setGenre(g)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${genre === g ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
                  {g}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayBeats.map((beat) => (
              <Link key={beat.id} to={`/beats/${beat.id}`}><BeatCard {...beat} /></Link>
            ))}
          </div>
          {displayBeats.length === 0 && <div className="text-center py-20"><p className="text-muted-foreground">No beats found. Try different filters.</p></div>}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Marketplace;
