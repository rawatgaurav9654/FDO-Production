import { useState, useEffect } from "react";
import { Calendar, MapPin, ExternalLink, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EventSubmitForm from "@/components/EventSubmitForm";
import { supabase } from "@/integrations/supabase/client";

interface EventData {
  id: string;
  title: string;
  date: string | null;
  venue: string | null;
  city: string | null;
  description: string | null;
  ticket_url: string | null;
}

const FALLBACK_EVENTS: EventData[] = [
  { id: "1", title: "Beat Battle Royale", date: "2026-04-20T20:00:00", venue: "Studio 54", city: "Atlanta", description: "16 producers. 1 winner. $5K prize. Bring your A-game.", ticket_url: "#" },
  { id: "2", title: "Open Mic Night: Hip Hop Edition", date: "2026-04-25T19:00:00", venue: "The Basement", city: "New York", description: "Showcase your talent. 5 min sets. Artists and producers welcome.", ticket_url: "#" },
  { id: "3", title: "Producer Masterclass with DJ Khaled", date: "2026-05-01T14:00:00", venue: "Music Hall", city: "Los Angeles", description: "Learn from the best. Mixing, mastering, and music business secrets.", ticket_url: "#" },
  { id: "4", title: "FDO Live: Listening Session", date: "2026-05-10T21:00:00", venue: "Vinyl Room", city: "Chicago", description: "Listen to unreleased beats, network, and connect with producers.", ticket_url: "#" },
];

const CITIES = ["All Cities", "Atlanta", "New York", "Los Angeles", "Chicago", "Miami", "Houston"];

const Events = () => {
  const [city, setCity] = useState("All Cities");
  const [events, setEvents] = useState<EventData[]>(FALLBACK_EVENTS);
  const [showSubmitForm, setShowSubmitForm] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      const { data } = await supabase
        .from("events")
        .select("*")
        .eq("status", "approved")
        .order("date", { ascending: true });
      if (data && data.length > 0) {
        setEvents(data);
      }
    };
    fetchEvents();
  }, []);

  const filtered = events.filter((e) => city === "All Cities" || e.city === city);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return { day: "", month: "", time: "", full: "" };
    const d = new Date(dateStr);
    return {
      day: d.getDate().toString(),
      month: d.toLocaleDateString("en-US", { month: "short" }),
      time: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      full: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">Events</h1>
              <p className="text-muted-foreground mt-1">Shows, open mics, beat battles & more</p>
            </div>
            <div className="flex gap-3">
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger className="w-[160px] bg-card border-border"><SelectValue /></SelectTrigger>
                <SelectContent>{CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setShowSubmitForm(true)}>Submit Event</Button>
            </div>
          </div>

          <div className="space-y-4">
            {filtered.map((event) => {
              const dt = formatDate(event.date);
              return (
                <div key={event.id} className="glass rounded-xl p-6 flex flex-col md:flex-row md:items-center gap-6 hover:border-primary/30 transition-colors">
                  <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex flex-col items-center justify-center">
                    <span className="font-display text-2xl font-bold text-foreground">{dt.day}</span>
                    <span className="text-xs text-muted-foreground">{dt.month}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display text-xl font-bold text-foreground">{event.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                      {event.venue && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{event.venue}, {event.city}</span>}
                      {dt.time && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{dt.time}</span>}
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{dt.full}</span>
                    </div>
                  </div>
                  {event.ticket_url && (
                    <a href={event.ticket_url} target="_blank" rel="noopener noreferrer">
                      <Button className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                        Tickets <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </a>
                  )}
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="text-center py-20 text-muted-foreground">No events found in this city.</div>
            )}
          </div>
        </div>
      </div>
      <EventSubmitForm open={showSubmitForm} onClose={() => setShowSubmitForm(false)} />
      <Footer />
    </div>
  );
};

export default Events;
