import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Video, VideoOff, Mic, MicOff, Users, DollarSign, Music, Send, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import Navbar from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface ChatMessage {
  id: string;
  user_id: string;
  content: string;
  message_type: string;
  created_at: string;
  display_name?: string;
}

const LiveStream = () => {
  const { username } = useParams();
  const { user } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [viewerCount, setViewerCount] = useState(Math.floor(Math.random() * 50) + 5);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [tipAmount, setTipAmount] = useState("5");
  const [tipMessage, setTipMessage] = useState("");
  const [beatDrop, setBeatDrop] = useState<{ title: string; price: number } | null>(null);
  const [streamRef] = useState<MediaStream | null>(null);
  const [streamId, setStreamId] = useState<string | null>(null);

  const isHost = true; // In production, check if current user matches the stream host

  // Simulated chat messages
  useEffect(() => {
    const demoMessages: ChatMessage[] = [
      { id: "1", user_id: "a", content: "🔥 This beat is insane!", message_type: "chat", created_at: new Date().toISOString(), display_name: "BeatLover99" },
      { id: "2", user_id: "b", content: "Can you play that last one again?", message_type: "chat", created_at: new Date().toISOString(), display_name: "RapperJay" },
      { id: "3", user_id: "c", content: "$10 tip! Keep going 🎵", message_type: "tip", created_at: new Date().toISOString(), display_name: "MusicFan" },
    ];
    setChatMessages(demoMessages);
  }, []);

  // Subscribe to realtime chat if we have a stream
  useEffect(() => {
    if (!streamId) return;
    const channel = supabase
      .channel(`stream-chat-${streamId}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "stream_chat",
        filter: `stream_id=eq.${streamId}`,
      }, (payload) => {
        const msg = payload.new as any;
        setChatMessages(prev => [...prev, {
          id: msg.id,
          user_id: msg.user_id,
          content: msg.content,
          message_type: msg.message_type,
          created_at: msg.created_at,
          display_name: "Viewer",
        }]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [streamId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Simulate viewer count changes
  useEffect(() => {
    if (!isStreaming) return;
    const interval = setInterval(() => {
      setViewerCount(prev => Math.max(1, prev + Math.floor(Math.random() * 5) - 2));
    }, 5000);
    return () => clearInterval(interval);
  }, [isStreaming]);

  const startStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsStreaming(true);
      toast.success("You're live! 🎬");

      // Create stream record
      if (user) {
        const { data } = await supabase.from("streams").insert({
          host_id: user.id,
          title: `${username}'s Live Session`,
        }).select().single();
        if (data) setStreamId(data.id);
      }
    } catch {
      toast.error("Camera/microphone access denied");
    }
  }, [user, username]);

  const endStream = useCallback(async () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
    if (streamId) {
      await supabase.from("streams").update({ status: "ended", ended_at: new Date().toISOString() }).eq("id", streamId);
    }
    toast.info("Stream ended");
  }, [streamId]);

  const toggleMute = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getAudioTracks();
      tracks.forEach(t => { t.enabled = !t.enabled; });
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getVideoTracks();
      tracks.forEach(t => { t.enabled = !t.enabled; });
      setIsVideoOff(!isVideoOff);
    }
  };

  const sendChat = () => {
    if (!chatInput.trim()) return;
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      user_id: user?.id || "anon",
      content: chatInput,
      message_type: "chat",
      created_at: new Date().toISOString(),
      display_name: "You",
    };
    setChatMessages(prev => [...prev, newMsg]);
    setChatInput("");

    if (streamId && user) {
      supabase.from("stream_chat").insert({
        stream_id: streamId,
        user_id: user.id,
        content: chatInput.trim(),
      });
    }
  };

  const sendTip = async () => {
    const amount = parseFloat(tipAmount);
    if (isNaN(amount) || amount <= 0) { toast.error("Enter a valid amount"); return; }

    const tipMsg: ChatMessage = {
      id: Date.now().toString(),
      user_id: user?.id || "anon",
      content: `💰 Tipped $${amount}${tipMessage ? ` — "${tipMessage}"` : ""}`,
      message_type: "tip",
      created_at: new Date().toISOString(),
      display_name: "You",
    };
    setChatMessages(prev => [...prev, tipMsg]);
    toast.success(`Tip of $${amount} sent! (Demo mode)`);
    setTipMessage("");

    if (streamId && user) {
      await supabase.from("stream_tips").insert({
        stream_id: streamId,
        tipper_id: user.id,
        amount,
        message: tipMessage || null,
      });
    }
  };

  const dropBeat = () => {
    setBeatDrop({ title: "Midnight Eclipse", price: 29.99 });
    const sysMsg: ChatMessage = {
      id: Date.now().toString(),
      user_id: "system",
      content: "🎵 BEAT DROP — \"Midnight Eclipse\" is now featured! Tap to buy.",
      message_type: "system",
      created_at: new Date().toISOString(),
      display_name: "System",
    };
    setChatMessages(prev => [...prev, sysMsg]);
    setTimeout(() => setBeatDrop(null), 15000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-4">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-120px)]">
            {/* Video Area */}
            <div className="lg:col-span-2 flex flex-col">
              <div className="relative flex-1 bg-black rounded-xl overflow-hidden min-h-[300px]">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />

                {!isStreaming && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-card/90">
                    <Video className="w-16 h-16 text-muted-foreground mb-4" />
                    <h2 className="font-display text-2xl font-bold text-foreground mb-2">
                      {isHost ? "Ready to Go Live?" : `${username}'s Stream`}
                    </h2>
                    <p className="text-muted-foreground mb-6 text-sm">
                      {isHost ? "Start your live session and connect with your audience" : "Stream hasn't started yet"}
                    </p>
                    {isHost && (
                      <Button onClick={startStream} className="bg-red-600 hover:bg-red-700 text-white px-8">
                        <Video className="w-4 h-4 mr-2" /> Go Live
                      </Button>
                    )}
                  </div>
                )}

                {/* Beat Drop Overlay */}
                {beatDrop && (
                  <div className="absolute bottom-4 left-4 right-4 glass rounded-xl p-4 flex items-center justify-between animate-in slide-in-from-bottom-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Music className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-primary font-medium">🔥 BEAT DROP</p>
                        <p className="font-display font-bold text-foreground">{beatDrop.title}</p>
                      </div>
                    </div>
                    <Button size="sm" className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                      <ShoppingCart className="w-3 h-3 mr-1" /> Buy ${beatDrop.price}
                    </Button>
                  </div>
                )}

                {/* Live indicator */}
                {isStreaming && (
                  <div className="absolute top-4 left-4 flex items-center gap-3">
                    <Badge className="bg-red-600 text-white border-0 animate-pulse">● LIVE</Badge>
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <Users className="w-3 h-3" /> {viewerCount}
                    </Badge>
                  </div>
                )}
              </div>

              {/* Stream Controls */}
              {isStreaming && isHost && (
                <div className="flex items-center justify-center gap-3 mt-4">
                  <Button variant={isMuted ? "destructive" : "outline"} size="sm" onClick={toggleMute}>
                    {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </Button>
                  <Button variant={isVideoOff ? "destructive" : "outline"} size="sm" onClick={toggleVideo}>
                    {isVideoOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                  </Button>
                  <Button variant="outline" size="sm" onClick={dropBeat}>
                    <Music className="w-4 h-4 mr-1" /> Beat Drop
                  </Button>
                  <Button variant="destructive" size="sm" onClick={endStream}>
                    End Stream
                  </Button>
                </div>
              )}
            </div>

            {/* Chat Sidebar */}
            <div className="glass rounded-xl flex flex-col h-full min-h-[400px]">
              <div className="p-4 border-b border-border">
                <h3 className="font-display font-semibold text-foreground">Live Chat</h3>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatMessages.map(msg => (
                  <div key={msg.id} className={`text-sm ${msg.message_type === "tip" ? "bg-yellow-500/10 rounded-lg p-2" : msg.message_type === "system" ? "bg-primary/10 rounded-lg p-2" : ""}`}>
                    <span className={`font-medium ${msg.message_type === "tip" ? "text-yellow-400" : msg.message_type === "system" ? "text-primary" : "text-secondary"}`}>
                      {msg.display_name}
                    </span>
                    <span className="text-muted-foreground ml-2">{msg.content}</span>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Tip Jar */}
              <div className="p-3 border-t border-border">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="w-full mb-2 text-yellow-400 border-yellow-500/20 hover:bg-yellow-500/10">
                      <DollarSign className="w-3 h-3 mr-1" /> Send Tip
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-border">
                    <DialogHeader>
                      <DialogTitle className="font-display">Send a Tip 💰</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 mt-2">
                      <div className="flex gap-2">
                        {["5", "10", "25", "50"].map(amt => (
                          <Button key={amt} variant={tipAmount === amt ? "default" : "outline"} size="sm"
                            onClick={() => setTipAmount(amt)}
                            className={tipAmount === amt ? "bg-primary" : ""}>
                            ${amt}
                          </Button>
                        ))}
                      </div>
                      <Input value={tipAmount} onChange={e => setTipAmount(e.target.value)}
                        type="number" placeholder="Custom amount" className="bg-muted border-border" />
                      <Input value={tipMessage} onChange={e => setTipMessage(e.target.value)}
                        placeholder="Add a message (optional)" className="bg-muted border-border" />
                      <Button onClick={sendTip} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                        Send ${tipAmount} Tip (Demo)
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Chat Input */}
              <div className="p-3 border-t border-border flex gap-2">
                <Input value={chatInput} onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendChat()}
                  placeholder="Say something..." className="bg-muted border-border text-sm" />
                <Button size="sm" onClick={sendChat} className="bg-primary hover:bg-primary/90">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveStream;
