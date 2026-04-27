import { Link, useParams } from "react-router-dom";
import { MapPin, ExternalLink, Music, Users, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import BeatCard from "@/components/BeatCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useFollow } from "@/hooks/useFollow";

const PRODUCER_BEATS = [
  { id: "1", title: "Midnight Eclipse", producer: "ProdByNova", coverArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop", bpm: 140, musicalKey: "Am", genre: "Trap", price: 29.99, plays: 12400 },
  { id: "5", title: "Dark Matter", producer: "ProdByNova", coverArt: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=400&fit=crop", bpm: 130, musicalKey: "Em", genre: "Trap", price: 49.99, plays: 23100, isExclusive: true },
  { id: "9", title: "Phantom Ride", producer: "ProdByNova", coverArt: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop", bpm: 150, musicalKey: "Gm", genre: "Hip Hop", price: 39.99, plays: 7200 },
];

// Demo producer ID (would be fetched from DB in production)
const DEMO_PRODUCER_ID = "demo-producer-id";

const ProducerProfile = () => {
  const { username } = useParams();
  const { isFollowing, followerCount, toggleFollow, loading } = useFollow(DEMO_PRODUCER_ID);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-16">
        {/* Cover */}
        <div className="relative h-48 md:h-64">
          <img src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1200&h=400&fit=crop" alt="Cover" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>
        <div className="container mx-auto px-4 -mt-20 relative z-10">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&fit=crop&crop=face" alt="ProdByNova" className="w-32 h-32 rounded-2xl border-4 border-background object-cover" />
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="font-display text-3xl font-bold text-foreground">ProdByNova</h1>
                <Badge className="bg-primary/20 text-primary border-primary/30">Verified</Badge>
              </div>
              <p className="text-muted-foreground mb-3 max-w-xl">Multi-platinum producer. Dark melodies, hard 808s. Credits: Drake, Future, 21 Savage. Let's work. 🔥</p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> Atlanta, GA</span>
                <span className="flex items-center gap-1"><Music className="w-4 h-4" /> 24 beats</span>
                <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {followerCount > 0 ? `${followerCount.toLocaleString()} followers` : "1.2K followers"}</span>
                <span className="flex items-center gap-1"><Play className="w-4 h-4" /> 45.2K plays</span>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={toggleFollow}
                  disabled={loading}
                  className={isFollowing ? "" : "bg-gradient-to-r from-primary to-secondary hover:opacity-90"}
                  variant={isFollowing ? "outline" : "default"}
                >
                  {isFollowing ? "Following" : "Follow"}
                </Button>
                <Button variant="outline">Message</Button>
                <a href="#" target="_blank"><Button variant="ghost" size="icon"><ExternalLink className="w-4 h-4" /></Button></a>
              </div>
            </div>
          </div>

          <div className="mt-12 mb-8">
            <h2 className="font-display text-2xl font-bold text-foreground mb-6">Beats by ProdByNova</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {PRODUCER_BEATS.map((b) => <Link key={b.id} to={`/beats/${b.id}`}><BeatCard {...b} /></Link>)}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProducerProfile;
