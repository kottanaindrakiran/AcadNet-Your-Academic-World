import { useState } from "react";
import VerificationBadge from "./VerificationBadge";
import AlumniTag from "./AlumniTag";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { useNavigate } from "react-router-dom";

const UserCard = ({ user }: { user: any }) => {
  const [following, setFollowing] = useState(user.isFollowedByMe || false);
  const navigate = useNavigate();
  const initials = user.fullName ? user.fullName.split(" ").map((n: string) => n[0]).join("") : "U";

  const toggleFollow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const newFollowing = !following;
    setFollowing(newFollowing);
    try {
      if (newFollowing) {
        await api.post(`/users/${user.id}/follow`);
      } else {
        await api.delete(`/users/${user.id}/follow`);
      }
    } catch (err) {
      console.error("Follow failed", err);
      setFollowing(!newFollowing);
    }
  };

  return (
    <div onClick={() => navigate(`/profile/${user.id}`)} className="bg-card rounded-card card-shadow p-4 flex flex-col items-center gap-2 min-w-[150px] transition-all duration-200 hover:shadow-lg cursor-pointer">
      <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold bg-primary bg-gradient-to-br from-primary to-accent">
        {user.avatar ? <img src={user.avatar} className="w-full h-full rounded-full object-cover" /> : initials}
      </div>
      <div className="text-center w-full">
        <div className="flex items-center gap-1 justify-center">
          <span className="font-semibold text-sm text-foreground truncate max-w-[100px]">{user.fullName}</span>
          {user.isVerified && <VerificationBadge className="w-3 h-3 shrink-0" />}
        </div>
        <p className="text-[10px] text-muted-foreground truncate">{user.college?.name || "College"} {user.branch ? `· ${user.branch.shortName}` : ""}</p>
        {user.userType === "ALUMNI" && <div className="mt-1"><AlumniTag /></div>}
      </div>
      <Button size="sm" variant={following ? "secondary" : "default"} className="w-full text-xs rounded-lg mt-1" onClick={toggleFollow}>
        {following ? "Following" : "Follow"}
      </Button>
    </div>
  );
};

export default UserCard;
