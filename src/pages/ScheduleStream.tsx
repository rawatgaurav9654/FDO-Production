import { useState, useEffect } from "react";
import { Calendar, Clock, Plus, Radio, Video, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const DEMO_SCHEDULED = [
  { id: "1", title: "Late Night Cookup Session", description: "Making beats live, taking requests!", scheduled_at: new Date(Date.now() + 86400000).toISOString(), duration_minutes: 90, host_name: "ProdByNova" },
  { id: "2", title: "Beat Battle: Trap Edition", description: "Open challenge — come with your hardest beat!", scheduled_at: new Date(Date.now() + 172800000).toISOString(), duration_minutes: 60, host_name: "808Wizard" },
  { id: "3", title: "Production Masterclass", description: "Breaking down my workflow in FL Studio", scheduled_at: new Date(Date.now() + 259200000).toISOString(), duration_minutes: 120, host_name: "MelodyKing" },
];

const ScheduleStream = () => {
  const { user } = useAuth();
  const [scheduled, setScheduled] = useState(DEMO_SCHEDULED);
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", date: "", time: "", duration: "60" });

  useEffect(() => {
    const fetchScheduled = async () => {
      const { data } = await supabase
        .from("scheduled_streams")
        .select("*")
        .gte("scheduled_at", new Date().toISOString())
        .order("scheduled_at", { ascending: true });
      if (data?.length) {
        setScheduled([...DEMO_SCHEDULED, ...data.map((s: any) => ({
          ...s, host_name: "You",
        }))]);
      }
    };
    fetchScheduled();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error("You must be logged in"); return; }
    if (!form.title || !form.date || !form.time) { toast.error("Fill all required fields"); return; }

    setIsSubmitting(true);
    try {
      const scheduledAt = new Date(`${form.date}T${form.time}`).toISOString();
      const { error } = await supabase.from("scheduled_streams").insert({
        host_id: user.id,
        title: form.title.trim(),
        description: form.description.trim() || null,
        scheduled_at: scheduledAt,
        duration_minutes: parseInt(form.duration) || 60,
      });
      if (error) throw error;
      toast.success("Stream scheduled!");
      setIsOpen(false);
      setForm({ title: "", description: "", date: "", time: "", duration: "60" });
    } catch {
      toast.error("Failed to schedule stream");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  };
  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  return (
    <DashboardLayout role="producer">
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Radio className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Live Streams</h1>
              <p className="text-muted-foreground">Schedule streams and go live</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/live/me">
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Video className="w-4 h-4 mr-2" /> Go Live Now
              </Button>
            </Link>
            <Link to="/battle">
              <Button variant="outline">
                <Swords className="w-4 h-4 mr-2" /> Beat Battle
              </Button>
            </Link>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline"><Plus className="w-4 h-4 mr-2" /> Schedule</Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="font-display">Schedule a Stream</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                  <div>
                    <Label>Title *</Label>
                    <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                      placeholder="What's the stream about?" className="bg-muted border-border mt-1" required />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                      placeholder="Tell viewers what to expect..." className="bg-muted border-border mt-1" rows={3} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Date *</Label>
                      <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                        className="bg-muted border-border mt-1" required />
                    </div>
                    <div>
                      <Label>Time *</Label>
                      <Input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                        className="bg-muted border-border mt-1" required />
                    </div>
                  </div>
                  <div>
                    <Label>Duration (minutes)</Label>
                    <Input type="number" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))}
                      className="bg-muted border-border mt-1" />
                  </div>
                  <Button type="submit" disabled={isSubmitting} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                    {isSubmitting ? "Scheduling..." : "Schedule Stream"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="space-y-4">
          {scheduled.map(stream => (
            <div key={stream.id} className="glass rounded-xl p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground">{stream.title}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">{stream.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDate(stream.scheduled_at)}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTime(stream.scheduled_at)}</span>
                    <span>{stream.duration_minutes} min</span>
                    <Badge variant="secondary" className="text-[10px]">{stream.host_name}</Badge>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm">Set Reminder</Button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ScheduleStream;
