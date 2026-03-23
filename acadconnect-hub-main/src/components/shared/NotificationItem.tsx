import { Heart, UserPlus, CheckCircle, MessageCircle, Folder } from "lucide-react";
import { Notification, getUserById } from "@/data/mockData";
import { cn } from "@/lib/utils";

const iconMap: Record<string, { icon: React.ElementType; color: string }> = {
  like: { icon: Heart, color: "bg-destructive/20 text-destructive" },
  follow: { icon: UserPlus, color: "bg-accent/20 text-accent" },
  verification: { icon: CheckCircle, color: "bg-success/20 text-success" },
  comment: { icon: MessageCircle, color: "bg-warning/20 text-warning" },
  project: { icon: Folder, color: "bg-primary/20 text-primary" },
};

const NotificationItem = ({ notification }: { notification: Notification }) => {
  const { icon: Icon, color } = iconMap[notification.type];
  const user = notification.userId ? getUserById(notification.userId) : null;
  const initials = user ? user.name.split(" ").map(n => n[0]).join("") : "";

  return (
    <div className={cn("flex items-center gap-3 p-3 rounded-card transition-colors", !notification.read && "bg-accent/5")}>
      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0", color)}>
        <Icon className="w-5 h-5" />
      </div>
      {user && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0" style={{ background: user.avatar }}>
          {initials}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">{notification.text}</p>
      </div>
      <span className="text-[10px] text-muted-foreground whitespace-nowrap">{notification.timeAgo}</span>
    </div>
  );
};

export default NotificationItem;
