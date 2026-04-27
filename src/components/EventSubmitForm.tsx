import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface EventSubmitFormProps {
  open: boolean;
  onClose: () => void;
}

const EventSubmitForm = ({ open, onClose }: EventSubmitFormProps) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    venue: "",
    city: "",
    ticket_url: "",
  });

  const handleSubmit = async () => {
    if (!user) { toast.error("Please sign in to submit an event"); return; }
    if (!form.title || !form.date || !form.city) { toast.error("Title, date, and city are required"); return; }

    setLoading(true);
    const dateTime = form.time ? `${form.date}T${form.time}:00` : `${form.date}T00:00:00`;
    const { error } = await supabase.from("events").insert({
      title: form.title,
      description: form.description || null,
      date: dateTime,
      venue: form.venue || null,
      city: form.city,
      ticket_url: form.ticket_url || null,
      submitted_by: user.id,
      status: "pending",
    });

    setLoading(false);
    if (error) {
      toast.error("Failed to submit event");
    } else {
      toast.success("Event submitted for review!");
      setForm({ title: "", description: "", date: "", time: "", venue: "", city: "", ticket_url: "" });
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="bg-card border-border max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">Submit an Event</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-foreground">Event Name *</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-muted border-border mt-1" placeholder="Beat Battle Royale" />
          </div>
          <div>
            <Label className="text-foreground">Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-muted border-border mt-1" placeholder="What's the event about?" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-foreground">Date *</Label>
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="bg-muted border-border mt-1" />
            </div>
            <div>
              <Label className="text-foreground">Time</Label>
              <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="bg-muted border-border mt-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-foreground">Venue</Label>
              <Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="bg-muted border-border mt-1" placeholder="Studio 54" />
            </div>
            <div>
              <Label className="text-foreground">City *</Label>
              <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="bg-muted border-border mt-1" placeholder="Atlanta" />
            </div>
          </div>
          <div>
            <Label className="text-foreground">Ticket URL</Label>
            <Input value={form.ticket_url} onChange={(e) => setForm({ ...form, ticket_url: e.target.value })} className="bg-muted border-border mt-1" placeholder="https://..." />
          </div>
          <Button onClick={handleSubmit} disabled={loading} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">
            {loading ? "Submitting..." : "Submit for Review"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EventSubmitForm;
