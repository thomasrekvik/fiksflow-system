import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { MessageCircle, X, Send } from "lucide-react";

type ChatMessage = {
  id: string;
  user_id: string;
  sender_name: string;
  sender_location: string | null;
  message: string;
  created_at: string;
};

interface StaffChatProps {
  currentLocation: string;
}

const StaffChat = ({ currentLocation }: StaffChatProps) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [unread, setUnread] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastReadRef = useRef<string>("");

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      setUserId(session.user.id);
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("display_name")
        .eq("user_id", session.user.id)
        .maybeSingle();
      setUserName(profile?.display_name || session.user.email?.split("@")[0] || "Ukjent");
    };
    init();
  }, []);

  const fetchMessages = useCallback(async () => {
    const { data } = await supabase
      .from("chat_messages")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(100);
    if (data) {
      setMessages(data as ChatMessage[]);
      if (open && data.length > 0) {
        lastReadRef.current = data[data.length - 1].id;
        setUnread(0);
      }
    }
  }, [open]);

  useEffect(() => {
    fetchMessages();

    const channel = supabase
      .channel("staff-chat")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages" },
        (payload) => {
          const newMsg = payload.new as ChatMessage;
          setMessages(prev => [...prev, newMsg]);
          if (!open) {
            setUnread(prev => prev + 1);
          } else {
            lastReadRef.current = newMsg.id;
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchMessages, open]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => {
    if (open) {
      setUnread(0);
    }
  }, [open]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !userId) return;
    setSending(true);
    const loc = currentLocation === "all" ? null : currentLocation;
    await supabase.from("chat_messages").insert({
      user_id: userId,
      sender_name: userName,
      sender_location: loc,
      message: input.trim(),
    } as any);
    setInput("");
    setSending(false);
  };

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" });
  };

  const locationShort = (loc: string | null) => {
    if (!loc) return null;
    return loc.replace("IFIKS ", "");
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div className="w-80 md:w-96 h-[28rem] bg-card border rounded-xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b bg-primary/5">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-primary" />
              <span className="font-semibold text-sm">Intern chat</span>
            </div>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.length === 0 && (
              <p className="text-center text-xs text-muted-foreground py-8">Ingen meldinger ennå. Start en samtale!</p>
            )}
            {messages.map((msg) => {
              const isMe = msg.user_id === userId;
              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                  <div className="flex items-center gap-1 mb-0.5">
                    <span className="text-[10px] font-medium text-muted-foreground">{msg.sender_name}</span>
                    {msg.sender_location && (
                      <Badge variant="outline" className="text-[9px] px-1 py-0 h-4">
                        {locationShort(msg.sender_location)}
                      </Badge>
                    )}
                    <span className="text-[9px] text-muted-foreground/60">{formatTime(msg.created_at)}</span>
                  </div>
                  <div
                    className={`max-w-[80%] rounded-xl px-3 py-1.5 text-sm ${
                      isMe
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-muted rounded-bl-sm"
                    }`}
                  >
                    {msg.message}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="border-t p-2 flex gap-2">
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Skriv en melding..."
              className="text-sm h-9"
              disabled={sending}
            />
            <Button type="submit" size="icon" className="h-9 w-9 shrink-0" disabled={sending || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      ) : (
        <Button
          onClick={() => setOpen(true)}
          size="icon"
          className="h-12 w-12 rounded-full shadow-lg relative"
        >
          <MessageCircle className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      )}
    </div>
  );
};

export default StaffChat;
