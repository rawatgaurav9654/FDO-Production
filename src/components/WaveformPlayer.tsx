import { useRef, useState, useEffect, useCallback } from "react";
import WaveSurfer from "wavesurfer.js";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";

interface WaveformPlayerProps {
  audioUrl: string;
  title?: string;
  producer?: string;
  coverArt?: string;
  compact?: boolean;
}

const WaveformPlayer = ({ audioUrl, title, producer, coverArt, compact = false }: WaveformPlayerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState("0:00");
  const [duration, setDuration] = useState("0:00");
  const [isMuted, setIsMuted] = useState(false);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "hsl(240 5% 30%)",
      progressColor: "hsl(217 91% 60%)",
      cursorColor: "hsl(217 91% 60%)",
      barWidth: 2,
      barGap: 2,
      barRadius: 2,
      height: compact ? 32 : 64,
      url: audioUrl,
    });

    ws.on("ready", () => {
      setDuration(formatTime(ws.getDuration()));
    });

    ws.on("audioprocess", () => {
      setCurrentTime(formatTime(ws.getCurrentTime()));
    });

    ws.on("play", () => setIsPlaying(true));
    ws.on("pause", () => setIsPlaying(false));
    ws.on("finish", () => setIsPlaying(false));

    wavesurferRef.current = ws;

    return () => {
      ws.destroy();
    };
  }, [audioUrl, compact]);

  const togglePlay = useCallback(() => {
    wavesurferRef.current?.playPause();
  }, []);

  const toggleMute = useCallback(() => {
    if (wavesurferRef.current) {
      const newMuted = !isMuted;
      wavesurferRef.current.setVolume(newMuted ? 0 : 1);
      setIsMuted(newMuted);
    }
  }, [isMuted]);

  return (
    <div className={`flex items-center gap-3 ${compact ? "p-2" : "p-4"} glass rounded-lg`}>
      {coverArt && !compact && (
        <img src={coverArt} alt={title} className="w-12 h-12 rounded-md object-cover" />
      )}
      <button
        onClick={togglePlay}
        className="flex-shrink-0 w-10 h-10 rounded-full bg-primary flex items-center justify-center hover:bg-primary/90 transition-colors"
      >
        {isPlaying ? <Pause className="w-4 h-4 text-primary-foreground" /> : <Play className="w-4 h-4 text-primary-foreground ml-0.5" />}
      </button>
      <div className="flex-1 min-w-0">
        {title && !compact && (
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-foreground truncate">{title}</span>
            {producer && <span className="text-xs text-muted-foreground">by {producer}</span>}
          </div>
        )}
        <div ref={containerRef} className="w-full" />
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-xs text-muted-foreground font-mono">{currentTime} / {duration}</span>
        <button onClick={toggleMute} className="text-muted-foreground hover:text-foreground transition-colors">
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

export default WaveformPlayer;
