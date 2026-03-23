import { useState, useEffect, useRef } from "react";
import { Phone, Video, ArrowLeft, Send, Paperclip, Smile, Loader2 } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import SearchBar from "@/components/shared/SearchBar";
import ChatBubble from "@/components/shared/ChatBubble";
import { useParams, useNavigate } from "react-router-dom";
import { useWebSocket } from "@/contexts/WebSocketContext";
import api from "@/services/api";
import { cn } from "@/lib/utils";

const Messages = () => {
  const { targetId } = useParams();
  const navigate = useNavigate();
  const { stompClient, isConnected } = useWebSocket();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"dm" | "groups">("dm");

  const [conversations, setConversations] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(targetId || null);
  const [activeUser, setActiveUser] = useState<any>(null);

  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [msgInput, setMsgInput] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')?.user;

  useEffect(() => {
    // Fetch conversations list
    const fetchConversations = async () => {
      try {
        const res = await api.get('/messages/conversations');
        setConversations(res.data || []);
      } catch (err) {
        console.error("Failed to load conversations", err);
      }
    };
    fetchConversations();
  }, []);

  useEffect(() => {
    // If targetId changes from URL
    if (targetId) {
      setActiveChatId(targetId);
    }
  }, [targetId]);

  useEffect(() => {
    if (!activeChatId) return;

    // Fetch active user details and chat history
    const fetchChat = async () => {
      setLoading(true);
      try {
        const [userRes, msgRes] = await Promise.all([
          api.get(`/users/${activeChatId}`),
          api.get(`/messages/history/${activeChatId}`)
        ]);
        setActiveUser(userRes.data);
        setChatMessages(msgRes.data || []);
      } catch (err) {
        console.error("Failed to load chat", err);
      } finally {
        setLoading(false);
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    };

    fetchChat();

    // Subscribe to incoming messages for this chat
    let subscription: any = null;
    if (stompClient && isConnected && currentUser?.id) {
      subscription = stompClient.subscribe(`/user/${currentUser.id}/queue/messages`, (message) => {
        const newMessage = JSON.parse(message.body);
        // If message belongs to active chat, append it
        if (newMessage.senderId === activeChatId || newMessage.receiverId === activeChatId) {
          setChatMessages(prev => [...prev, newMessage]);
          setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
        } else {
          // If not in active chat, we should ideally update the unread count in conversations map
          // Refresh conversations to show new message at top
          api.get('/messages/conversations').then(res => setConversations(res.data));
        }
      });
    }

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, [activeChatId, stompClient, isConnected]);

  const handleSend = () => {
    if (!msgInput.trim() || !activeChatId || !stompClient || !isConnected) return;

    const msgPayload = {
      receiverId: activeChatId,
      content: msgInput,
    };

    stompClient.publish({
      destination: '/app/chat.send',
      body: JSON.stringify(msgPayload)
    });

    // Optimistically add to UI
    const optimisticMsg = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      receiverId: activeChatId,
      content: msgInput,
      timestamp: new Date().toISOString(),
    };

    setChatMessages(prev => [...prev, optimisticMsg]);
    setMsgInput("");
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  if (activeChatId && activeUser) {
    const initials = activeUser.fullName ? activeUser.fullName.split(" ").map((n: string) => n[0]).join("") : "U";
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => { setActiveChatId(null); navigate('/messages', { replace: true }); }}><ArrowLeft className="w-5 h-5 text-foreground" /></button>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold bg-primary bg-gradient-to-br from-primary to-accent">
              {activeUser.avatar ? <img src={activeUser.avatar} className="w-full h-full rounded-full object-cover" /> : initials}
            </div>
            <div>
              <p className="font-semibold text-sm text-foreground">{activeUser.fullName}</p>
              <p className="text-[10px] text-success">{isConnected ? "Online" : "Connecting..."}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Video className="w-5 h-5 text-muted-foreground" />
            <Phone className="w-5 h-5 text-muted-foreground" />
          </div>
        </header>
        <div className="flex-1 p-4 space-y-2 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
          ) : (
            chatMessages.map(m => (
              <ChatBubble
                key={m.id}
                content={m.content}
                time={new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                isSent={m.senderId === currentUser.id}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="sticky bottom-0 bg-background border-t border-border p-3 flex items-center gap-2">
          <Paperclip className="w-5 h-5 text-muted-foreground shrink-0" />
          <input
            value={msgInput}
            onChange={e => setMsgInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            className="flex-1 bg-secondary rounded-full px-4 py-2 text-sm text-foreground outline-none border border-transparent focus:border-accent"
          />
          <Smile className="w-5 h-5 text-muted-foreground shrink-0" />
          <button onClick={handleSend} disabled={!isConnected || !msgInput.trim()} className={cn("w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors", msgInput.trim() ? "bg-accent hover:bg-accent/90" : "bg-muted")}>
            <Send className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    );
  }

  const filteredConvos = conversations.filter(c => !search || c.otherUser?.fullName?.toLowerCase().includes(search.toLowerCase()));

  return (
    <AppLayout title="Messages" showSearch={false} showNotifications={false}>
      <div className="px-4 py-3 space-y-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search messages..." />
        <div className="flex gap-1 bg-secondary rounded-lg p-1">
          {(["dm", "groups"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} className={cn("flex-1 py-2 text-xs font-medium rounded-md transition-all", tab === t ? "bg-card card-shadow text-foreground" : "text-muted-foreground")}>
              {t === "dm" ? "Direct Messages" : "Groups"}
            </button>
          ))}
        </div>

        {tab === "dm" && (
          <div className="space-y-2">
            {filteredConvos.length > 0 ? filteredConvos.map(c => {
              const u = c.otherUser || c.user || c.participant; // Depending on backend DTO structure
              if (!u) return null;
              const initials = u.fullName ? u.fullName.split(" ").map((n: string) => n[0]).join("") : "U";
              return (
                <button key={u.id} onClick={() => { setActiveChatId(u.id); navigate(`/messages/t/${u.id}`); }} className="w-full flex items-center gap-3 p-3 rounded-card hover:bg-secondary transition-colors">
                  <div className="relative shrink-0">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm bg-primary bg-gradient-to-br from-primary to-accent">
                      {u.avatar ? <img src={u.avatar} className="w-full h-full rounded-full object-cover" /> : initials}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex justify-between">
                      <span className="font-semibold text-sm text-foreground truncate">{u.fullName}</span>
                      <span className="text-[10px] text-muted-foreground">{c.lastMessageTime ? new Date(c.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{c.lastMessage?.content || "Say hi!"}</p>
                  </div>
                  {c.unreadCount > 0 && <span className="w-5 h-5 bg-accent text-accent-foreground text-[10px] font-bold rounded-full flex items-center justify-center">{c.unreadCount}</span>}
                </button>
              );
            }) : (
              <p className="text-center text-sm text-muted-foreground py-10">No messages yet.</p>
            )}
          </div>
        )}

        {tab === "groups" && (
          <p className="text-center text-sm text-muted-foreground py-10">Groups coming soon!</p>
        )}
      </div>
    </AppLayout>
  );
};

export default Messages;
