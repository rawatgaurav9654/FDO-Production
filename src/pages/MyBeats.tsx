import { useEffect, useState } from "react";
import { Music, Plus, Trash2, Eye, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

const MyBeats = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [beats, setBeats] = useState<Tables<"beats">[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBeats = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("beats")
      .select("*")
      .eq("producer_id", user.id)
      .order("created_at", { ascending: false });
    if (error) {
      toast.error("Failed to load beats");
    } else {
      setBeats(data || []);
    }
    setLoading(false);
  };

  useEffect(() => { fetchBeats(); }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this beat?")) return;
    const { error } = await supabase.from("beats").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete beat");
    } else {
      toast.success("Beat deleted");
      setBeats(prev => prev.filter(b => b.id !== id));
    }
  };

  return (
    <DashboardLayout role="producer">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">My Beats</h1>
          <p className="text-muted-foreground">Manage your uploaded beats</p>
        </div>
        <Button onClick={() => navigate("/dashboard/producer/upload")} className="bg-gradient-to-r from-primary to-secondary">
          <Plus className="w-4 h-4 mr-2" /> Upload Beat
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : beats.length === 0 ? (
        <div className="glass rounded-xl p-12 text-center">
          <Music className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">No beats yet</h2>
          <p className="text-muted-foreground mb-6">Upload your first beat to start selling</p>
          <Button onClick={() => navigate("/dashboard/producer/upload")} className="bg-gradient-to-r from-primary to-secondary">
            <Plus className="w-4 h-4 mr-2" /> Upload Your First Beat
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {beats.map((beat) => (
            <div key={beat.id} className="glass rounded-xl overflow-hidden group">
              <div className="aspect-square relative">
                {beat.cover_art_url ? (
                  <img src={beat.cover_art_url} alt={beat.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <Music className="w-12 h-12 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <Button size="sm" variant="secondary" onClick={() => navigate(`/beats/${beat.id}`)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(beat.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-foreground truncate">{beat.title}</h3>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {beat.genre && <Badge variant="secondary" className="text-[10px]">{beat.genre}</Badge>}
                  {beat.bpm && <Badge variant="outline" className="text-[10px]">{beat.bpm} BPM</Badge>}
                  {beat.key && <Badge variant="outline" className="text-[10px]">{beat.key}</Badge>}
                </div>
                <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                  <span>{beat.plays ?? 0} plays</span>
                  <Badge variant={beat.status === "active" ? "default" : "secondary"} className="text-[10px]">
                    {beat.status}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default MyBeats;
