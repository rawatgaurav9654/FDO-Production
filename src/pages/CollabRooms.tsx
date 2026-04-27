import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Users, FolderOpen, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const DEMO_ROOMS = [
  { id: "demo-1", name: "Midnight Eclipse Collab", description: "Working on the final mix", invite_code: "abc12def", status: "active", member_count: 3 },
  { id: "demo-2", name: "Summer Vibes EP", description: "4-track EP collaboration", invite_code: "xyz98uvw", status: "active", member_count: 2 },
];

const CollabRooms = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState(DEMO_ROOMS);
  const [isOpen, setIsOpen] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [form, setForm] = useState({ name: "", description: "" });

  useEffect(() => {
    if (!user) return;
    const fetchRooms = async () => {
      const { data } = await supabase.from("collab_rooms").select("*").eq("owner_id", user.id);
      if (data?.length) {
        setRooms([...DEMO_ROOMS, ...data.map((r: any) => ({ ...r, member_count: 1 }))]);
      }
    };
    fetchRooms();
  }, [user]);

  const createRoom = async () => {
    if (!user || !form.name.trim()) { toast.error("Enter a room name"); return; }
    const { data, error } = await supabase.from("collab_rooms").insert({
      name: form.name.trim(),
      description: form.description.trim() || null,
      owner_id: user.id,
    }).select().single();
    if (error) { toast.error("Failed to create room"); return; }
    if (data) {
      // Add owner as member
      await supabase.from("collab_room_members").insert({ room_id: data.id, user_id: user.id, role: "owner" });
      setRooms(prev => [...prev, { ...data, member_count: 1 }]);
    }
    toast.success("Room created!");
    setIsOpen(false);
    setForm({ name: "", description: "" });
  };

  const joinRoom = async () => {
    toast.info(`Joining room with code: ${joinCode} (demo)`);
    setJoinCode("");
  };

  return (
    <DashboardLayout role="producer">
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <FolderOpen className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Collaboration Rooms</h1>
              <p className="text-muted-foreground">Private spaces for working with other artists</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex gap-1">
              <Input value={joinCode} onChange={e => setJoinCode(e.target.value)}
                placeholder="Enter code" className="w-28 bg-muted border-border text-sm" />
              <Button variant="outline" size="sm" onClick={joinRoom} disabled={!joinCode.trim()}>Join</Button>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                  <Plus className="w-4 h-4 mr-2" /> New Room
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="font-display">Create Collaboration Room</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div>
                    <Label>Room Name *</Label>
                    <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Summer EP Collab" className="bg-muted border-border mt-1" />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                      placeholder="What are you working on?" className="bg-muted border-border mt-1" rows={3} />
                  </div>
                  <Button onClick={createRoom} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                    Create Room
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rooms.map(room => (
            <Link key={room.id} to={`/collab/${room.id}`}>
              <div className="glass rounded-xl p-6 hover:ring-1 hover:ring-primary/30 transition-all cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-display font-semibold text-foreground">{room.name}</h3>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="w-3 h-3" /> {room.member_count}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">{room.description || "No description"}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Copy className="w-3 h-3" /> {room.invite_code}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${room.status === "active" ? "bg-green-500/10 text-green-400" : "bg-muted text-muted-foreground"}`}>
                    {room.status}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CollabRooms;
