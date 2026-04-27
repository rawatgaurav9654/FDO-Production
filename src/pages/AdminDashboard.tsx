import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Users, Music, DollarSign, TrendingUp, AlertTriangle, Calendar, Check, X as XIcon, Shield, Search, Loader2, Swords, Sparkles, Award, Eye, UserCheck, CreditCard, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

// ─── Overview Tab ─────────────────────────────────────────────
const OverviewTab = () => {
  const [stats, setStats] = useState({ users: 0, beats: 0, orders: 0, revenue: 0 });
  const [recentUsers, setRecentUsers] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const [profilesRes, beatsRes, ordersRes, recentRes] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("beats").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("amount"),
        supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(10),
      ]);
      const revenue = ordersRes.data?.reduce((sum, o) => sum + Number(o.amount), 0) || 0;
      setStats({ users: profilesRes.count || 0, beats: beatsRes.count || 0, orders: ordersRes.data?.length || 0, revenue });
      setRecentUsers(recentRes.data || []);
    };
    load();
  }, []);

  const statCards = [
    { label: "Total Users", value: stats.users.toLocaleString(), icon: Users },
    { label: "Total Revenue", value: `$${stats.revenue.toLocaleString()}`, icon: DollarSign },
    { label: "Active Beats", value: stats.beats.toLocaleString(), icon: Music },
    { label: "Total Orders", value: stats.orders.toLocaleString(), icon: TrendingUp },
  ];

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <div key={s.label} className="glass rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{s.label}</span>
              <s.icon className="w-5 h-5 text-primary" />
            </div>
            <div className="font-display text-2xl font-bold text-foreground">{s.value}</div>
          </div>
        ))}
      </div>
      <div className="glass rounded-xl">
        <div className="p-5 border-b border-border"><h2 className="font-display text-lg font-semibold">Recent Signups</h2></div>
        <div className="divide-y divide-border">
          {recentUsers.map((u) => (
            <div key={u.id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">{u.display_name || u.username || "User"}</p>
                <p className="text-xs text-muted-foreground">Tier: {u.membership_tier || "novice"} · {new Date(u.created_at).toLocaleDateString()}</p>
              </div>
              <Badge className="bg-primary/10 text-primary border-0 text-xs">{u.role || "buyer"}</Badge>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

// ─── Members Tab ──────────────────────────────────────────────
const MembersTab = () => {
  const [members, setMembers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [scanning, setScanning] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    let query = supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(50);
    if (search) query = query.or(`display_name.ilike.%${search}%,username.ilike.%${search}%`);
    const { data } = await query;
    setMembers(data || []);
  }, [search]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  const changeTier = async (userId: string, tier: string) => {
    const { error } = await supabase.from("profiles").update({ membership_tier: tier } as any).eq("user_id", userId);
    if (error) toast.error("Failed to update tier");
    else { toast.success(`Tier updated to ${tier}`); fetchMembers(); }
  };

  const scanMembership = async (userId: string) => {
    setScanning(userId);
    try {
      const { data, error } = await supabase.functions.invoke("admin-ai", { body: { action: "scan-membership", userId } });
      if (error) throw error;
      setScanResult(data.recommendation);
    } catch { toast.error("AI scan failed"); }
    setScanning(null);
  };

  const awardBadge = async (userId: string) => {
    const badgeName = prompt("Enter badge name (e.g. Pro Verified, Original Creator):");
    if (!badgeName) return;
    const { error } = await supabase.from("user_badges").insert({ user_id: userId, badge_name: badgeName, badge_type: "admin_awarded" } as any);
    if (error) toast.error(error.message);
    else toast.success(`Badge "${badgeName}" awarded`);
  };

  return (
    <div className="glass rounded-xl">
      <div className="p-5 border-b border-border flex items-center gap-3">
        <Search className="w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search members..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent border-0 p-0 h-auto focus-visible:ring-0" />
      </div>
      <div className="divide-y divide-border">
        {members.map((m) => (
          <div key={m.id} className="p-4 flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground truncate">{m.display_name || m.username || "User"}</p>
              <p className="text-xs text-muted-foreground">Tier: {m.membership_tier || "novice"} · {m.is_verified ? "✓ Verified" : "Unverified"}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Select value={m.membership_tier || "novice"} onValueChange={(v) => changeTier(m.user_id, v)}>
                <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="novice">Novice</SelectItem>
                  <SelectItem value="pro">Pro</SelectItem>
                  <SelectItem value="elite">Elite</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => awardBadge(m.user_id)}>
                <Award className="w-3 h-3 mr-1" /> Badge
              </Button>
              <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => scanMembership(m.user_id)} disabled={scanning === m.user_id}>
                {scanning === m.user_id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} AI Scan
              </Button>
            </div>
          </div>
        ))}
      </div>
      <Dialog open={!!scanResult} onOpenChange={() => setScanResult(null)}>
        <DialogContent><DialogHeader><DialogTitle>AI Membership Analysis</DialogTitle></DialogHeader>
          <div className="prose prose-invert prose-sm max-w-none"><ReactMarkdown>{scanResult || ""}</ReactMarkdown></div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ─── Beats Tab ────────────────────────────────────────────────
const BeatsTab = () => {
  const [beats, setBeats] = useState<any[]>([]);
  const [scanning, setScanning] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("beats").select("*").order("created_at", { ascending: false }).limit(50).then(({ data }) => setBeats(data || []));
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("beats").update({ status }).eq("id", id);
    if (error) toast.error("Failed"); else { toast.success(`Beat ${status}`); setBeats(bs => bs.map(b => b.id === id ? { ...b, status } : b)); }
  };

  const checkOriginality = async (id: string) => {
    setScanning(id);
    try {
      const { data, error } = await supabase.functions.invoke("admin-ai", { body: { action: "originality-check", beatId: id } });
      if (error) throw error;
      setScanResult(data.analysis);
    } catch { toast.error("AI scan failed"); }
    setScanning(null);
  };

  return (
    <div className="glass rounded-xl">
      <div className="p-5 border-b border-border"><h2 className="font-display text-lg font-semibold">All Beats</h2></div>
      <div className="divide-y divide-border">
        {beats.map((b) => (
          <div key={b.id} className="p-4 flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground truncate">{b.title}</p>
              <p className="text-xs text-muted-foreground">{b.genre} · {b.bpm} BPM · {b.key} · Plays: {b.plays || 0}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge className={`text-xs border-0 ${b.status === "active" ? "bg-green-400/10 text-green-400" : b.status === "flagged" ? "bg-yellow-400/10 text-yellow-400" : "bg-destructive/10 text-destructive"}`}>{b.status}</Badge>
              <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => checkOriginality(b.id)} disabled={scanning === b.id}>
                {scanning === b.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Eye className="w-3 h-3" />} AI Check
              </Button>
              {b.status === "active" && <Button size="sm" variant="ghost" className="h-8 text-xs text-yellow-400" onClick={() => updateStatus(b.id, "flagged")}>Flag</Button>}
              {b.status === "flagged" && <Button size="sm" variant="ghost" className="h-8 text-xs text-green-400" onClick={() => updateStatus(b.id, "active")}>Restore</Button>}
              <Button size="sm" variant="ghost" className="h-8 text-xs text-destructive" onClick={() => updateStatus(b.id, "removed")}>Remove</Button>
            </div>
          </div>
        ))}
      </div>
      <Dialog open={!!scanResult} onOpenChange={() => setScanResult(null)}>
        <DialogContent><DialogHeader><DialogTitle>AI Originality Analysis</DialogTitle></DialogHeader>
          <div className="prose prose-invert prose-sm max-w-none"><ReactMarkdown>{scanResult || ""}</ReactMarkdown></div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ─── Disputes Tab ─────────────────────────────────────────────
const DisputesTab = () => {
  const [disputes, setDisputes] = useState<any[]>([]);
  useEffect(() => { supabase.from("disputes").select("*").order("created_at", { ascending: false }).then(({ data }) => setDisputes(data || [])); }, []);

  const resolve = async (id: string, resolution: string) => {
    const notes = prompt("Admin notes (optional):");
    const { error } = await supabase.from("disputes").update({ status: "resolved", resolution, admin_notes: notes }).eq("id", id);
    if (error) toast.error("Failed"); else { toast.success("Dispute resolved"); setDisputes(ds => ds.map(d => d.id === id ? { ...d, status: "resolved", resolution } : d)); }
  };

  return (
    <div className="glass rounded-xl">
      <div className="p-5 border-b border-border"><h2 className="font-display text-lg font-semibold flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-primary" /> Disputes</h2></div>
      <div className="divide-y divide-border">
        {disputes.length === 0 ? <div className="p-8 text-center text-sm text-muted-foreground">No disputes</div> : disputes.map((d) => (
          <div key={d.id} className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Badge className="bg-primary/10 text-primary border-0 text-xs">{d.reason}</Badge>
              <Badge className={`text-xs border-0 ${d.status === "open" ? "bg-yellow-400/10 text-yellow-400" : "bg-green-400/10 text-green-400"}`}>{d.status}</Badge>
            </div>
            <p className="text-sm text-foreground">{d.description}</p>
            {d.admin_notes && <p className="text-xs text-muted-foreground mt-1">Notes: {d.admin_notes}</p>}
            {d.status === "open" && (
              <div className="flex gap-2 mt-3">
                <Button size="sm" variant="outline" onClick={() => resolve(d.id, "in_favor_of_filer")}>Resolve for Filer</Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => resolve(d.id, "dismissed")}>Dismiss</Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── DMCA Tab ─────────────────────────────────────────────────
const DMCATab = () => {
  const [requests, setRequests] = useState<any[]>([]);
  useEffect(() => { supabase.from("dmca_requests").select("*").order("created_at", { ascending: false }).then(({ data }) => setRequests(data || [])); }, []);

  const update = async (id: string, status: string) => {
    const notes = prompt("Admin notes (optional):");
    const { error } = await supabase.from("dmca_requests").update({ status, admin_notes: notes }).eq("id", id);
    if (error) toast.error("Failed"); else { toast.success(`DMCA ${status}`); setRequests(rs => rs.map(r => r.id === id ? { ...r, status } : r)); }
  };

  return (
    <div className="glass rounded-xl">
      <div className="p-5 border-b border-border"><h2 className="font-display text-lg font-semibold flex items-center gap-2"><Shield className="w-5 h-5 text-primary" /> DMCA Requests</h2></div>
      <div className="divide-y divide-border">
        {requests.length === 0 ? <div className="p-8 text-center text-sm text-muted-foreground">No DMCA requests</div> : requests.map((r) => (
          <div key={r.id} className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-foreground">{r.claimant_name}</p>
              <Badge className={`text-xs border-0 ${r.status === "pending" ? "bg-yellow-400/10 text-yellow-400" : r.status === "approved" ? "bg-green-400/10 text-green-400" : "bg-destructive/10 text-destructive"}`}>{r.status}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{r.description}</p>
            {r.original_work_url && <a href={r.original_work_url} target="_blank" className="text-xs text-primary hover:underline">Original work URL</a>}
            {r.status === "pending" && (
              <div className="flex gap-2 mt-3">
                <Button size="sm" variant="outline" onClick={() => update(r.id, "approved")}><Check className="w-3 h-3 mr-1" /> Approve</Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => update(r.id, "rejected")}><XIcon className="w-3 h-3 mr-1" /> Reject</Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Beat Battles Tab ─────────────────────────────────────────
const BattlesTab = () => {
  const [battles, setBattles] = useState<any[]>([]);
  useEffect(() => { supabase.from("beat_battles").select("*").order("created_at", { ascending: false }).then(({ data }) => setBattles(data || [])); }, []);

  const declareWinner = async (battleId: string, winnerId: string) => {
    const { error } = await supabase.from("beat_battles").update({ winner_id: winnerId, status: "completed" }).eq("id", battleId);
    if (error) toast.error("Failed"); else { toast.success("Winner declared"); setBattles(bs => bs.map(b => b.id === battleId ? { ...b, winner_id: winnerId, status: "completed" } : b)); }
  };

  return (
    <div className="glass rounded-xl">
      <div className="p-5 border-b border-border"><h2 className="font-display text-lg font-semibold flex items-center gap-2"><Swords className="w-5 h-5 text-primary" /> Beat Battles</h2></div>
      <div className="divide-y divide-border">
        {battles.length === 0 ? <div className="p-8 text-center text-sm text-muted-foreground">No battles</div> : battles.map((b) => (
          <div key={b.id} className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-foreground">Producer 1 vs Producer 2</p>
              <Badge className={`text-xs border-0 ${b.status === "completed" ? "bg-green-400/10 text-green-400" : b.status === "active" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{b.status}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">{new Date(b.created_at).toLocaleDateString()}</p>
            {b.status !== "completed" && (
              <div className="flex gap-2 mt-3">
                <Button size="sm" variant="outline" onClick={() => declareWinner(b.id, b.producer_1_id)}>P1 Wins</Button>
                <Button size="sm" variant="outline" onClick={() => declareWinner(b.id, b.producer_2_id)}>P2 Wins</Button>
              </div>
            )}
            {b.winner_id && <p className="text-xs text-green-400 mt-2">Winner declared ✓</p>}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Blog AI Tab ──────────────────────────────────────────────
const BlogAITab = () => {
  const { user } = useAuth();
  const [topic, setTopic] = useState("");
  const [category, setCategory] = useState("Production Tips");
  const [generating, setGenerating] = useState(false);
  const [preview, setPreview] = useState("");
  const [publishing, setPublishing] = useState(false);

  const generate = async () => {
    if (!topic.trim()) return toast.error("Enter a topic");
    setGenerating(true);
    setPreview("");

    try {
      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
        body: JSON.stringify({ action: "generate-blog", topic, category }),
      });

      if (!resp.ok || !resp.body) throw new Error("Failed");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let content = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let idx: number;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const c = JSON.parse(json).choices?.[0]?.delta?.content;
            if (c) { content += c; setPreview(content); }
          } catch {}
        }
      }
    } catch { toast.error("Generation failed"); }
    setGenerating(false);
  };

  const publish = async () => {
    if (!preview || !user) return;
    setPublishing(true);
    const titleMatch = preview.match(/^#\s+(.+)/m);
    const title = titleMatch ? titleMatch[1] : topic;
    const content = preview.replace(/^#\s+.+\n*/, "");

    const { error } = await supabase.functions.invoke("admin-ai", {
      body: { action: "publish-blog", title, content, category, authorId: user.id },
    });
    if (error) toast.error("Publish failed");
    else { toast.success("Blog post published!"); setPreview(""); setTopic(""); }
    setPublishing(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="glass rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" /> AI Blog Generator</h2>
        <Input placeholder="Enter blog topic..." value={topic} onChange={(e) => setTopic(e.target.value)} />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {["Production Tips", "Industry News", "Artist Spotlight", "Beat Making", "Music Business", "General"].map(c => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={generate} disabled={generating} className="w-full">
          {generating ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Generating...</> : <><Sparkles className="w-4 h-4 mr-2" /> Generate Blog Post</>}
        </Button>
      </div>
      <div className="glass rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold">Preview</h2>
          {preview && <Button size="sm" onClick={publish} disabled={publishing}>{publishing ? "Publishing..." : "Publish"}</Button>}
        </div>
        {preview ? (
          <div className="prose prose-invert prose-sm max-w-none max-h-[500px] overflow-y-auto"><ReactMarkdown>{preview}</ReactMarkdown></div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-12">Enter a topic and generate a blog post</p>
        )}
      </div>
    </div>
  );
};

// ─── Events Tab ───────────────────────────────────────────────
const EventsTab = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [filter, setFilter] = useState("pending");

  const fetch_ = useCallback(async () => {
    const q = supabase.from("events").select("*").order("created_at", { ascending: false });
    if (filter !== "all") q.eq("status", filter);
    const { data } = await q;
    setEvents(data || []);
  }, [filter]);

  useEffect(() => { fetch_(); }, [fetch_]);

  const update = async (id: string, status: string) => {
    const { error } = await supabase.from("events").update({ status }).eq("id", id);
    if (error) toast.error("Failed"); else { toast.success(`Event ${status}`); fetch_(); }
  };

  return (
    <div className="glass rounded-xl">
      <div className="p-5 border-b border-border flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold flex items-center gap-2"><Calendar className="w-5 h-5 text-primary" /> Events</h2>
        <div className="flex gap-2">
          {["pending", "approved", "rejected", "all"].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="divide-y divide-border">
        {events.length === 0 ? <div className="p-8 text-center text-sm text-muted-foreground">No events</div> : events.map((e) => (
          <div key={e.id} className="p-4 flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">{e.title}</p>
              <p className="text-xs text-muted-foreground">{e.city}{e.venue ? ` · ${e.venue}` : ""}{e.date ? ` · ${new Date(e.date).toLocaleDateString()}` : ""}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={`text-xs border-0 ${e.status === "approved" ? "bg-green-400/10 text-green-400" : e.status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>{e.status}</Badge>
              {e.status === "pending" && (
                <>
                  <Button size="sm" variant="ghost" onClick={() => update(e.id, "approved")} className="text-green-400 h-8 w-8 p-0"><Check className="w-4 h-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => update(e.id, "rejected")} className="text-destructive h-8 w-8 p-0"><XIcon className="w-4 h-4" /></Button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Producer Approvals Tab ──────────────────────────────────
const ProducerApprovalsTab = () => {
  const [apps, setApps] = useState<any[]>([]);
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [selected, setSelected] = useState<any | null>(null);
  const [working, setWorking] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");

  const load = useCallback(async () => {
    let q = supabase.from("producer_applications").select("*").order("created_at", { ascending: false });
    if (filter !== "all") q = q.eq("status", filter);
    const { data, error } = await q;
    if (error) toast.error(error.message);
    setApps(data || []);
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const decide = async (status: "approved" | "rejected") => {
    if (!selected) return;
    setWorking(true);
    const { error } = await supabase
      .from("producer_applications")
      .update({ status, admin_notes: adminNotes || null, reviewed_at: new Date().toISOString() })
      .eq("id", selected.id);
    setWorking(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Application ${status}`);
    setSelected(null);
    setAdminNotes("");
    load();
  };

  return (
    <div className="glass rounded-xl">
      <div className="p-5 border-b border-border flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-primary" /> Producer Applications
        </h2>
        <div className="flex gap-2">
          {(["pending", "approved", "rejected", "all"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="divide-y divide-border">
        {apps.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No applications</div>
        ) : (
          apps.map((a) => (
            <div key={a.id} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground truncate">
                  {a.stage_name} <span className="text-muted-foreground text-sm">· {a.full_name}</span>
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {a.email}
                  {a.country ? ` · ${a.country}` : ""}
                  {a.years_experience != null ? ` · ${a.years_experience}y exp` : ""}
                  {a.genres?.length ? ` · ${a.genres.join(", ")}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  className={`text-xs border-0 ${
                    a.status === "approved"
                      ? "bg-green-400/10 text-green-400"
                      : a.status === "rejected"
                      ? "bg-destructive/10 text-destructive"
                      : "bg-yellow-400/10 text-yellow-400"
                  }`}
                >
                  {a.status}
                </Badge>
                <Button size="sm" variant="outline" onClick={() => { setSelected(a); setAdminNotes(a.admin_notes || ""); }}>
                  Review
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) { setSelected(null); setAdminNotes(""); } }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review application</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <Row label="Stage name" value={selected.stage_name} />
              <Row label="Full name" value={selected.full_name} />
              <Row label="Email" value={selected.email} />
              <Row label="Phone" value={selected.phone} />
              <Row label="Country" value={selected.country} />
              <Row label="Years experience" value={selected.years_experience} />
              <Row label="Genres" value={selected.genres?.join(", ")} />
              <Row label="Portfolio" value={selected.portfolio_url} link />
              <Row label="Sample beat" value={selected.sample_beat_url} link />
              <Row label="Bio" value={selected.bio} />
              {selected.social_links && Object.keys(selected.social_links).length > 0 && (
                <Row label="Social" value={JSON.stringify(selected.social_links)} />
              )}
              <div className="pt-2">
                <Label>Admin notes</Label>
                <Textarea rows={3} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => decide("rejected")} disabled={working || selected?.status !== "pending"}>
              Reject
            </Button>
            <Button onClick={() => decide("approved")} disabled={working || selected?.status !== "pending"}>
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const Row = ({ label, value, link }: { label: string; value: any; link?: boolean }) => {
  if (value == null || value === "") return null;
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      {link ? (
        <a href={String(value)} target="_blank" rel="noreferrer" className="text-primary hover:underline truncate max-w-[60%]">
          {String(value)}
        </a>
      ) : (
        <span className="text-foreground text-right max-w-[60%]">{String(value)}</span>
      )}
    </div>
  );
};

// ─── Credit Plans Tab ────────────────────────────────────────
const emptyPlan = {
  id: "",
  name: "",
  description: "",
  price_cents: 3000,
  currency: "usd",
  credits: 100,
  duration_days: 30,
  is_active: true,
  sort_order: 0,
};

const CreditPlansTab = () => {
  const [plans, setPlans] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [working, setWorking] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("credit_plans")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) toast.error(error.message);
    setPlans(data || []);
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!editing) return;
    setWorking(true);
    const payload = {
      name: editing.name,
      description: editing.description || null,
      price_cents: parseInt(String(editing.price_cents), 10) || 0,
      currency: editing.currency || "usd",
      credits: parseInt(String(editing.credits), 10) || 0,
      duration_days: editing.duration_days ? parseInt(String(editing.duration_days), 10) : null,
      is_active: !!editing.is_active,
      sort_order: parseInt(String(editing.sort_order), 10) || 0,
    };
    const { error } = editing.id
      ? await supabase.from("credit_plans").update(payload).eq("id", editing.id)
      : await supabase.from("credit_plans").insert(payload);
    setWorking(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(editing.id ? "Plan updated" : "Plan created");
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this plan?")) return;
    const { error } = await supabase.from("credit_plans").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Plan deleted"); load(); }
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-xl">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" /> Membership / Credit Plans
          </h2>
          <Button size="sm" onClick={() => setEditing({ ...emptyPlan })}>
            New plan
          </Button>
        </div>
        <div className="divide-y divide-border">
          {plans.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No plans yet — click "New plan" to add one.</div>
          ) : (
            plans.map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground truncate flex items-center gap-2">
                    {p.name}
                    {!p.is_active && <Badge className="bg-muted text-muted-foreground border-0 text-xs">disabled</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ${(p.price_cents / 100).toFixed(2)} {p.currency.toUpperCase()} · {p.credits} credits
                    {p.duration_days ? ` · ${p.duration_days}d` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditing({ ...p })}>Edit</Button>
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(p.id)}>Delete</Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Coins className="w-4 h-4" />
              {editing?.id ? "Edit plan" : "New plan"}
            </DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3 text-sm">
              <div>
                <Label>Name</Label>
                <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea rows={2} value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Price (cents)</Label>
                  <Input type="number" min={0} value={editing.price_cents} onChange={(e) => setEditing({ ...editing, price_cents: e.target.value })} />
                  <p className="text-xs text-muted-foreground mt-1">3000 = $30.00</p>
                </div>
                <div>
                  <Label>Currency</Label>
                  <Input value={editing.currency} onChange={(e) => setEditing({ ...editing, currency: e.target.value })} />
                </div>
                <div>
                  <Label>Credits granted</Label>
                  <Input type="number" min={0} value={editing.credits} onChange={(e) => setEditing({ ...editing, credits: e.target.value })} />
                </div>
                <div>
                  <Label>Duration (days, blank = no expiry)</Label>
                  <Input type="number" min={0} value={editing.duration_days ?? ""} onChange={(e) => setEditing({ ...editing, duration_days: e.target.value })} />
                </div>
                <div>
                  <Label>Sort order</Label>
                  <Input type="number" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} />
                </div>
                <div className="flex items-center justify-between pt-6">
                  <Label className="m-0">Active</Label>
                  <Switch checked={editing.is_active} onCheckedChange={(c) => setEditing({ ...editing, is_active: c })} />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={save} disabled={working}>{working ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ─── Main Admin Dashboard ─────────────────────────────────────
const AdminDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") || "overview";

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display text-3xl font-bold text-foreground mb-2">Master Admin</h1>
      <p className="text-muted-foreground mb-8">Platform oversight & management</p>

      <Tabs value={defaultTab} onValueChange={(v) => setSearchParams({ tab: v })} className="space-y-6">
        <TabsList className="bg-muted flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="producers">Producer Approvals</TabsTrigger>
          <TabsTrigger value="plans">Credit Plans</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="beats">Beats</TabsTrigger>
          <TabsTrigger value="disputes">Disputes</TabsTrigger>
          <TabsTrigger value="dmca">DMCA</TabsTrigger>
          <TabsTrigger value="battles">Battles</TabsTrigger>
          <TabsTrigger value="blog-ai">Blog AI</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
        </TabsList>

        <TabsContent value="overview"><OverviewTab /></TabsContent>
        <TabsContent value="producers"><ProducerApprovalsTab /></TabsContent>
        <TabsContent value="plans"><CreditPlansTab /></TabsContent>
        <TabsContent value="members"><MembersTab /></TabsContent>
        <TabsContent value="beats"><BeatsTab /></TabsContent>
        <TabsContent value="disputes"><DisputesTab /></TabsContent>
        <TabsContent value="dmca"><DMCATab /></TabsContent>
        <TabsContent value="battles"><BattlesTab /></TabsContent>
        <TabsContent value="blog-ai"><BlogAITab /></TabsContent>
        <TabsContent value="events"><EventsTab /></TabsContent>
      </Tabs>
    </DashboardLayout>
  );
};

export default AdminDashboard;
