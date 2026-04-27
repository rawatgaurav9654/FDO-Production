import { useState } from "react";
import { Calendar, Clock, DollarSign, Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const DEMO_SLOTS = [
  { id: "1", date: "2026-04-10", start_time: "10:00", end_time: "12:00", price: 75, is_booked: false, producer_name: "ProdByNova" },
  { id: "2", date: "2026-04-10", start_time: "14:00", end_time: "16:00", price: 75, is_booked: true, producer_name: "ProdByNova" },
  { id: "3", date: "2026-04-11", start_time: "11:00", end_time: "13:00", price: 100, is_booked: false, producer_name: "808Wizard" },
  { id: "4", date: "2026-04-12", start_time: "09:00", end_time: "11:00", price: 50, is_booked: false, producer_name: "MelodyKing" },
];

const SessionBooking = () => {
  const { user } = useAuth();
  const [slots, setSlots] = useState(DEMO_SLOTS);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState({ date: "", startTime: "", endTime: "", price: "75" });

  const addSlot = async () => {
    if (!user || !form.date || !form.startTime || !form.endTime) {
      toast.error("Fill all required fields"); return;
    }
    const { error } = await supabase.from("session_slots").insert({
      producer_id: user.id,
      date: form.date,
      start_time: form.startTime,
      end_time: form.endTime,
      price: parseFloat(form.price) || 0,
    });
    if (error) { toast.error("Failed to add slot"); return; }
    toast.success("Availability slot added!");
    setIsAddOpen(false);
    setForm({ date: "", startTime: "", endTime: "", price: "75" });
  };

  const bookSlot = (slotId: string) => {
    setSlots(prev => prev.map(s => s.id === slotId ? { ...s, is_booked: true } : s));
    toast.success("Session booked! (Demo mode)");
  };

  const formatDate = (d: string) => new Date(d + "T00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  return (
    <DashboardLayout role="producer">
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Calendar className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Session Booking</h1>
              <p className="text-muted-foreground">Manage your availability for studio sessions</p>
            </div>
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                <Plus className="w-4 h-4 mr-2" /> Add Slot
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="font-display">Add Availability Slot</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label>Date *</Label>
                  <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="bg-muted border-border mt-1" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Start Time *</Label>
                    <Input type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
                      className="bg-muted border-border mt-1" required />
                  </div>
                  <div>
                    <Label>End Time *</Label>
                    <Input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                      className="bg-muted border-border mt-1" required />
                  </div>
                </div>
                <div>
                  <Label>Price ($)</Label>
                  <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                    className="bg-muted border-border mt-1" />
                </div>
                <Button onClick={addSlot} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                  Add Slot
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {slots.map(slot => (
            <div key={slot.id} className={`glass rounded-xl p-6 flex items-center justify-between ${slot.is_booked ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground">{formatDate(slot.date)}</h3>
                  <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {slot.start_time} – {slot.end_time}</span>
                    <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> ${slot.price}</span>
                    <Badge variant="secondary" className="text-[10px]">{slot.producer_name}</Badge>
                  </div>
                </div>
              </div>
              {slot.is_booked ? (
                <Badge className="bg-green-500/10 text-green-400 border-0 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Booked
                </Badge>
              ) : (
                <Button size="sm" onClick={() => bookSlot(slot.id)}
                  className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                  Book Session
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SessionBooking;
