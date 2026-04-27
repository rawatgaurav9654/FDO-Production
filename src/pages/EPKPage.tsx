import { useParams } from "react-router-dom";
import { MapPin, Globe, Instagram, Play, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const DEMO_EPK = {
  display_name: "ProdByNova",
  bio: "Grammy-nominated producer with 10+ years crafting chart-topping beats. Specializing in dark melodic trap, cinematic soundscapes, and innovative R&B production. Featured in Rolling Stone, Complex, and Billboard.",
  avatar_url: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
  cover_url: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=1200&h=400&fit=crop",
  location: "Los Angeles, CA",
  genres: ["Trap", "R&B", "Cinematic"],
  stats: { beats: 48, sales: 1200, followers: 5600 },
  social_links: { instagram: "prodbynova", twitter: "prodbynova", website: "https://prodbynova.com" },
  topBeats: [
    { title: "Midnight Eclipse", plays: 12400, genre: "Trap" },
    { title: "Golden Hour", plays: 8200, genre: "R&B" },
    { title: "Neon Drip", plays: 19800, genre: "Drill" },
  ],
  press: [
    { outlet: "Rolling Stone", quote: "One of the most innovative producers in the game right now." },
    { outlet: "Complex", quote: "ProdByNova's beats define the sound of a generation." },
  ],
};

const EPKPage = () => {
  const _params = useParams();
  const epk = DEMO_EPK;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <div className="relative h-80 overflow-hidden">
        <img src={epk.cover_url} alt="Cover" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="container mx-auto max-w-4xl flex items-end gap-6">
            <img src={epk.avatar_url} alt={epk.display_name}
              className="w-28 h-28 rounded-2xl border-4 border-background object-cover shadow-xl" />
            <div>
              <h1 className="font-display text-4xl font-bold text-foreground">{epk.display_name}</h1>
              <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {epk.location}</span>
                {epk.genres.map(g => <Badge key={g} variant="secondary" className="text-[10px]">{g}</Badge>)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-4xl px-4 py-12 space-y-12">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Beats", value: epk.stats.beats },
            { label: "Sales", value: epk.stats.sales.toLocaleString() },
            { label: "Followers", value: epk.stats.followers.toLocaleString() },
          ].map(s => (
            <div key={s.label} className="glass rounded-xl p-6 text-center">
              <p className="font-display text-3xl font-bold text-primary">{s.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Bio */}
        <div className="glass rounded-xl p-8">
          <h2 className="font-display text-xl font-semibold text-foreground mb-4">About</h2>
          <p className="text-muted-foreground leading-relaxed">{epk.bio}</p>
        </div>

        {/* Top Beats */}
        <div>
          <h2 className="font-display text-xl font-semibold text-foreground mb-4">Top Beats</h2>
          <div className="space-y-3">
            {epk.topBeats.map((beat, i) => (
              <div key={i} className="glass rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Play className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{beat.title}</p>
                    <p className="text-xs text-muted-foreground">{beat.genre} • {beat.plays.toLocaleString()} plays</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">Listen</Button>
              </div>
            ))}
          </div>
        </div>

        {/* Press */}
        <div>
          <h2 className="font-display text-xl font-semibold text-foreground mb-4">Press</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {epk.press.map((p, i) => (
              <div key={i} className="glass rounded-xl p-6">
                <p className="text-muted-foreground italic mb-3">"{p.quote}"</p>
                <p className="text-sm font-semibold text-primary">— {p.outlet}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact & Social */}
        <div className="glass rounded-xl p-8">
          <h2 className="font-display text-xl font-semibold text-foreground mb-4">Connect</h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" className="flex items-center gap-2">
              <Mail className="w-4 h-4" /> Contact for Bookings
            </Button>
            {epk.social_links.instagram && (
              <Button variant="outline" className="flex items-center gap-2">
                <Instagram className="w-4 h-4" /> @{epk.social_links.instagram}
              </Button>
            )}
            {epk.social_links.website && (
              <Button variant="outline" className="flex items-center gap-2">
                <Globe className="w-4 h-4" /> Website
              </Button>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default EPKPage;
