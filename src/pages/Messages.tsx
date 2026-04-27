import { useState, useEffect, useRef } from "react";
import { Send, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";

interface Conversation {
  id: string;
  participant_1: string;
  participant_2: string;
  last_message_at: string | null;
  other_name?: string;
  other_avatar?: string;
  last_preview?: string;
}

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  read: boolean | null;
}

const Messages = ({ role = "buyer" }: { role?: "producer" | "buyer" | "admin" }) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvo, setActiveConvo] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const fetchConvos = async () => {
      const { data } = await supabase
        .from("conversations")
        .select("*")
        .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
        .order("last_message_at", { ascending: false });

      if (data) {
        const enriched = await Promise.all(
          data.map(async (c) => {
            const otherId = c.participant_1 === user.id ? c.participant_2 : c.participant_1;
            const { data: profile } = await supabase
              .from("profiles")
              .select("display_name, avatar_url")
              .eq("user_id", otherId)
              .single();
            return { ...c, other_name: profile?.display_name || "User", other_avatar: profile?.avatar_url };
          })
        );
        setConversations(enriched);
      }
      setLoading(false);
    };
    fetchConvos();
  }, [user]);

  useEffect(() => {
    if (!activeConvo || !user) return;
    const fetchMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", activeConvo.id)
        .order("created_at", { ascending: true });
      if (data) setMessages(data);
    };
    fetchMessages();

    // Mark unread as read
    supabase
      .from("messages")
      .update({ read: true })
      .eq("conversation_id", activeConvo.id)
      .eq("receiver_id", user.id)
      .eq("read", false)
      .then();

    const channel = supabase
      .channel(`messages-${activeConvo.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${activeConvo.id}` },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
          if ((payload.new as Message).receiver_id === user.id) {
            supabase.from("messages").update({ read: true }).eq("id", (payload.new as Message).id).then();
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [activeConvo, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeConvo || !user) return;
    const otherId = activeConvo.participant_1 === user.id ? activeConvo.participant_2 : activeConvo.participant_1;
    await supabase.from("messages").insert({
      conversation_id: activeConvo.id,
      sender_id: user.id,
      receiver_id: otherId,
      content: newMessage.trim(),
    });
    setNewMessage("");
  };

  const timeFormat = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <DashboardLayout role={role}>
      <h1 className="font-display text-3xl font-bold text-foreground mb-2">Messages</h1>
      <p className="text-muted-foreground mb-6">Direct messages with other users</p>

      <div className="glass rounded-xl overflow-hidden flex" style={{ height: "calc(100vh - 220px)" }}>
        {/* Conversations list */}
        <div className={`w-full md:w-80 border-r border-border flex-shrink-0 flex flex-col ${activeConvo ? "hidden md:flex" : "flex"}`}>
          <div className="p-4 border-b border-border">
            <h2 className="font-display font-semibold text-foreground text-sm">Conversations</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-6 text-center text-sm text-muted-foreground">Loading...</div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">No conversations yet</div>
            ) : (
              conversations.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveConvo(c)}
                  className={`w-full p-4 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left ${activeConvo?.id === c.id ? "bg-primary/5" : ""}`}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-primary-foreground flex-shrink-0">
                    {c.other_name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{c.other_name}</p>
                    <p className="text-xs text-muted-foreground truncate">{c.last_message_at ? new Date(c.last_message_at).toLocaleDateString() : ""}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat area */}
        <div className={`flex-1 flex flex-col ${!activeConvo ? "hidden md:flex" : "flex"}`}>
          {activeConvo ? (
            <>
              <div className="p-4 border-b border-border flex items-center gap-3">
                <button onClick={() => setActiveConvo(null)} className="md:hidden text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-primary-foreground">
                  {activeConvo.other_name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <span className="font-medium text-foreground text-sm">{activeConvo.other_name}</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender_id === user?.id ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm ${
                      msg.sender_id === user?.id
                        ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}>
                      <p>{msg.content}</p>
                      <p className={`text-[10px] mt-1 ${msg.sender_id === user?.id ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                        {timeFormat(msg.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-4 border-t border-border flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  className="bg-muted border-border"
                />
                <Button onClick={sendMessage} className="bg-gradient-to-r from-primary to-secondary hover:opacity-90" size="icon">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
              Select a conversation to start chatting
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Messages;
