import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { Users, FileAudio, MessageSquare, Send, Upload, Copy, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface Comment {
  id: string;
  user_id: string;
  content: string;
  timestamp_seconds: number | null;
  created_at: string;
  display_name?: string;
}

const DEMO_FILES = [
  { id: "1", file_name: "melody_v2.wav", file_type: "audio", file_url: "#", uploader_id: "a", created_at: new Date().toISOString() },
  { id: "2", file_name: "drums_final.wav", file_type: "audio", file_url: "#", uploader_id: "b", created_at: new Date().toISOString() },
  { id: "3", file_name: "mix_notes.txt", file_type: "document", file_url: "#", uploader_id: "a", created_at: new Date().toISOString() },
];

const CollabRoom = () => {
  const { roomId } = useParams();
  const { user } = useAuth();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [roomName] = useState("Midnight Eclipse Collab");
  const [inviteCode] = useState("abc12def");
  const [comments, setComments] = useState<Comment[]>([
    { id: "1", user_id: "a", content: "I updated the melody, check v2", timestamp_seconds: 45, created_at: new Date(Date.now() - 3600000).toISOString(), display_name: "ProdByNova" },
    { id: "2", user_id: "b", content: "🔥 Love the change at 0:45! Let's keep that chord progression", timestamp_seconds: null, created_at: new Date(Date.now() - 1800000).toISOString(), display_name: "808Wizard" },
  ]);
  const [commentInput, setCommentInput] = useState("");
  const [timestampInput, setTimestampInput] = useState("");

  // Realtime comments
  useEffect(() => {
    if (!roomId) return;
    const channel = supabase
      .channel(`collab-${roomId}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "collab_comments",
        filter: `room_id=eq.${roomId}`,
      }, (payload) => {
        const c = payload.new as any;
        setComments(prev => [...prev, {
          id: c.id, user_id: c.user_id, content: c.content,
          timestamp_seconds: c.timestamp_seconds, created_at: c.created_at,
          display_name: "Member",
        }]);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [roomId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [comments]);

  const sendComment = () => {
    if (!commentInput.trim()) return;
    const ts = timestampInput ? parseInt(timestampInput) : null;
    const newComment: Comment = {
      id: Date.now().toString(),
      user_id: user?.id || "anon",
      content: commentInput.trim(),
      timestamp_seconds: isNaN(ts as number) ? null : ts,
      created_at: new Date().toISOString(),
      display_name: "You",
    };
    setComments(prev => [...prev, newComment]);
    setCommentInput("");
    setTimestampInput("");

    if (roomId && user) {
      supabase.from("collab_comments").insert({
        room_id: roomId,
        user_id: user.id,
        content: commentInput.trim(),
        timestamp_seconds: isNaN(ts as number) ? null : ts,
      });
    }
  };

  const copyInvite = () => {
    navigator.clipboard.writeText(inviteCode);
    toast.success("Invite code copied!");
  };

  const formatTimestamp = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">{roomName}</h1>
              <p className="text-muted-foreground text-sm mt-1">Private collaboration space</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Users className="w-3 h-3" /> 3 members
              </Badge>
              <Button variant="outline" size="sm" onClick={copyInvite}>
                <Copy className="w-3 h-3 mr-1" /> {inviteCode}
              </Button>
            </div>
          </div>

          <Tabs defaultValue="files" className="space-y-6">
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="files"><FileAudio className="w-4 h-4 mr-1" /> Files</TabsTrigger>
              <TabsTrigger value="comments"><MessageSquare className="w-4 h-4 mr-1" /> Discussion</TabsTrigger>
            </TabsList>

            {/* Files Tab */}
            <TabsContent value="files">
              <div className="glass rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display text-xl font-semibold text-foreground">Shared Files</h2>
                  <Button size="sm" className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                    <Upload className="w-4 h-4 mr-1" /> Upload File
                  </Button>
                </div>
                <div className="space-y-3">
                  {DEMO_FILES.map(file => (
                    <div key={file.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileAudio className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm">{file.file_name}</p>
                          <p className="text-xs text-muted-foreground">{file.file_type} • Uploaded just now</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">Download</Button>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Discussion Tab */}
            <TabsContent value="comments">
              <div className="glass rounded-xl flex flex-col h-[500px]">
                <div className="p-4 border-b border-border">
                  <h2 className="font-display font-semibold text-foreground">Discussion</h2>
                  <p className="text-xs text-muted-foreground">Add timestamps to reference specific moments</p>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {comments.map(c => (
                    <div key={c.id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 text-xs font-bold text-primary">
                        {(c.display_name || "?")[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">{c.display_name}</span>
                          {c.timestamp_seconds !== null && (
                            <Badge variant="outline" className="text-[10px] flex items-center gap-0.5">
                              <Clock className="w-2.5 h-2.5" /> {formatTimestamp(c.timestamp_seconds)}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-0.5">{c.content}</p>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                <div className="p-4 border-t border-border flex gap-2">
                  <Input
                    value={timestampInput}
                    onChange={e => setTimestampInput(e.target.value)}
                    placeholder="0:45"
                    className="w-16 bg-muted border-border text-sm text-center"
                  />
                  <Input
                    value={commentInput}
                    onChange={e => setCommentInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && sendComment()}
                    placeholder="Add a comment..."
                    className="flex-1 bg-muted border-border text-sm"
                  />
                  <Button size="sm" onClick={sendComment} className="bg-primary hover:bg-primary/90">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default CollabRoom;
