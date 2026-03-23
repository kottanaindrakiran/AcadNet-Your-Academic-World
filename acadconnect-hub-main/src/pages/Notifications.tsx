import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import NotificationItem from "@/components/shared/NotificationItem";
import { cn } from "@/lib/utils";
import api from "@/services/api";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { Loader2 } from "lucide-react";

const tabs = ["All", "Likes", "Comments", "Follows", "Projects", "Verification"];
const typeMap: Record<string, string> = { Likes: "LIKE", Comments: "COMMENT", Follows: "FOLLOW", Projects: "PROJECT", Verification: "VERIFICATION" };

const Notifications = () => {
  const [tab, setTab] = useState("All");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Real-time notifications from WebSocket
  const { notifications: liveNotifications, markNotificationsRead } = useWebSocket();

  useEffect(() => {
    markNotificationsRead();
  }, [markNotificationsRead]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setItems(res.data?.content || res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Combine fetched and live notifications
  const allNotifications = [...liveNotifications, ...items];

  // Deduplicate by ID
  const uniqueNotifications = Array.from(new Map(allNotifications.map(item => [item.id, item])).values())
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const filtered = tab === "All" ? uniqueNotifications : uniqueNotifications.filter(n => n.type === typeMap[tab]);

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setItems(items.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AppLayout title="Notifications" showSearch={false} rightElement={
      <button onClick={handleMarkAllRead} className="text-xs text-accent font-medium">Mark All Read</button>
    }>
      <div className="px-4 py-3 space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {tabs.map(t => (
            <button key={t} onClick={() => setTab(t)} className={cn("px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all", tab === t ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground")}>{t}</button>
          ))}
        </div>
        <div className="space-y-1">
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
          ) : filtered.length > 0 ? (
            filtered.map(n => <NotificationItem key={n.id} notification={n} />)
          ) : (
            <div className="text-center py-10 text-muted-foreground text-sm">No notifications found</div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Notifications;
