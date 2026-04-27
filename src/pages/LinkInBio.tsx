import { useParams } from "react-router-dom";
import { Music, Globe, Instagram, ExternalLink, Headphones, ShoppingBag, FileText } from "lucide-react";


const DEMO_LINKS = {
  display_name: "ProdByNova",
  avatar_url: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
  bio: "Producer • Los Angeles 🎵",
  links: [
    { label: "Browse My Beats", url: "/beats", icon: Headphones, accent: true },
    { label: "Book a Session", url: "/sessions", icon: ShoppingBag, accent: false },
    { label: "Electronic Press Kit", url: "/epk/prodbynova", icon: FileText, accent: false },
    { label: "Instagram", url: "https://instagram.com/prodbynova", icon: Instagram, accent: false },
    { label: "Official Website", url: "https://prodbynova.com", icon: Globe, accent: false },
    { label: "Latest Release: Midnight Eclipse", url: "#", icon: Music, accent: false },
  ],
};

const LinkInBio = () => {
  const _params = useParams();
  const profile = DEMO_LINKS;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Avatar & Name */}
        <div className="text-center">
          <img src={profile.avatar_url} alt={profile.display_name}
            className="w-24 h-24 rounded-full mx-auto border-4 border-primary/30 object-cover mb-4" />
          <h1 className="font-display text-2xl font-bold text-foreground">{profile.display_name}</h1>
          <p className="text-sm text-muted-foreground mt-1">{profile.bio}</p>
        </div>

        {/* Links */}
        <div className="space-y-3">
          {profile.links.map((link, i) => (
            <a key={i} href={link.url} target={link.url.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer" className="block">
              <div className={`rounded-xl p-4 text-center font-medium transition-all hover:scale-[1.02] active:scale-[0.98] ${
                link.accent
                  ? "bg-gradient-to-r from-primary to-secondary text-white"
                  : "glass hover:ring-1 hover:ring-primary/30 text-foreground"
              }`}>
                <div className="flex items-center justify-center gap-2">
                  <link.icon className="w-4 h-4" />
                  {link.label}
                  {link.url.startsWith("http") && <ExternalLink className="w-3 h-3 opacity-50" />}
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* Footer */}
        <div className="text-center pt-4">
          <p className="text-xs text-muted-foreground">Powered by <span className="text-primary font-semibold">FDOproduction</span></p>
        </div>
      </div>
    </div>
  );
};

export default LinkInBio;
