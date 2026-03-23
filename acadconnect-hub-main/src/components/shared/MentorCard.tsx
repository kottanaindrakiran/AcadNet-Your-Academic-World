import { useState } from "react";
import VerificationBadge from "./VerificationBadge";
import AlumniTag from "./AlumniTag";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/services/api";

const MentorCard = ({ user }: { user: any }) => {
  const [connected, setConnected] = useState(user.isFollowedByMe || false);
  const navigate = useNavigate();
  const initials = user.fullName ? user.fullName.split(" ").map((n: string) => n[0]).join("") : "M";

  const handleConnect = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const newConnected = !connected;
    setConnected(newConnected);
    try {
      if (newConnected) {
        await api.post(`/users/${user.id}/follow`); // Adjust if connect endpoint differs
      } else {
        await api.delete(`/users/${user.id}/follow`);
      }
    } catch (err) {
      console.error("Connect failed", err);
      setConnected(!newConnected);
    }
  };

  return (
    <div onClick={() => navigate(`/profile/${user.id}`)} className="bg-card rounded-card card-shadow p-4 space-y-3 transition-all duration-200 hover:shadow-lg cursor-pointer">
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg bg-primary bg-gradient-to-br from-primary to-accent">
          {user.avatar ? <img src={user.avatar} className="w-full h-full rounded-full object-cover" /> : initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-bold text-foreground truncate">{user.fullName}</span>
            {user.isVerified && <VerificationBadge />}
            <AlumniTag />
          </div>
          <p className="text-sm text-accent font-medium truncate">{user.customTitle || user.role || "Alumni"} {user.company ? `at ${user.company}` : ""}</p>
          <p className="text-xs text-muted-foreground truncate">{user.college?.name} {user.branch ? `· ${user.branch.shortName}` : ""} · Batch {user.batchYear}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1">
        {user.skills?.slice(0, 4).map((s: string) => (
          <span key={s} className="text-[10px] bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">{s}</span>
        ))}
        {(!user.skills || user.skills.length === 0) && (
          <span className="text-[10px] text-muted-foreground italic">No skills listed</span>
        )}
      </div>
      <div className="flex gap-2 mt-2">
        <Button size="sm" variant={connected ? "secondary" : "default"} className="flex-1 text-xs rounded-lg" onClick={handleConnect}>
          {connected ? "Connected" : "Connect"}
        </Button>
        <Button size="sm" variant="outline" className="text-xs rounded-lg" onClick={(e) => { e.stopPropagation(); navigate(`/messages/t/${user.id}`); }}>
          <MessageCircle className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default MentorCard;
