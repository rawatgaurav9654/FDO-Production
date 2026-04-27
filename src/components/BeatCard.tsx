import { Play, Heart, ShoppingCart } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BeatCardProps {
  id: string;
  title: string;
  producer: string;
  coverArt: string;
  bpm: number;
  musicalKey: string;
  genre: string;
  price: number;
  isExclusive?: boolean;
  plays?: number;
  onPlay?: () => void;
  onClick?: () => void;
}

const BeatCard = ({
  title,
  producer,
  coverArt,
  bpm,
  musicalKey,
  genre,
  price,
  isExclusive,
  plays = 0,
  onPlay,
  onClick,
}: BeatCardProps) => {
  return (
    <div
      onClick={onClick}
      className="group glass rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:border-primary/30 hover:glow-blue"
    >
      <div className="relative aspect-square overflow-hidden">
        <img src={coverArt} alt={title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={(e) => { e.stopPropagation(); onPlay?.(); }}
            className="w-14 h-14 rounded-full bg-primary flex items-center justify-center hover:scale-110 transition-transform"
          >
            <Play className="w-6 h-6 text-primary-foreground ml-0.5" />
          </button>
        </div>
        {isExclusive && (
          <Badge className="absolute top-3 right-3 bg-amber-500/90 text-black font-semibold border-0">
            Exclusive
          </Badge>
        )}
        <button
          onClick={(e) => e.stopPropagation()}
          className="absolute top-3 left-3 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
        >
          <Heart className="w-4 h-4 text-white" />
        </button>
      </div>
      <div className="p-4">
        <h3 className="font-display font-semibold text-foreground truncate">{title}</h3>
        <p className="text-sm text-muted-foreground mt-0.5">{producer}</p>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{bpm} BPM</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{musicalKey}</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{genre}</span>
        </div>
        <div className="flex items-center justify-between mt-4">
          <span className="font-display font-bold text-lg text-foreground">${price}</span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{plays.toLocaleString()} plays</span>
            <button className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
              <ShoppingCart className="w-4 h-4 text-primary" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BeatCard;
