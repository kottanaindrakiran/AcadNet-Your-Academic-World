import { useState } from "react";
import { Download, Heart, MessageCircle, Folder, Trash2 } from "lucide-react";
import VerificationBadge from "./VerificationBadge";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import api from "@/services/api";
import { toast } from "sonner";

const catColors: Record<string, string> = {
  "AI/ML": "from-accent to-primary",
  "Web Dev": "from-success to-accent",
  "Mobile": "from-warning to-destructive",
  "IoT": "from-primary to-success",
  "Data Science": "from-accent to-success",
  "Cyber Security": "from-destructive to-warning",
};

const ProjectCard = ({ project, onDeleted }: { project: any; onDeleted?: (id: string) => void }) => {
  const user = project.owner || project.user; // Backend likely returns 'owner' or 'user' for project
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false); // Can be initialized if backend returns `isLikedByMe`
  const [likeCount, setLikeCount] = useState(project.likes?.length || project.likesCount || 0);
  const [animating, setAnimating] = useState(false);

  if (!user) return null;

  const currentUserStr = localStorage.getItem('user');
  const storedData = currentUserStr ? (() => { try { return JSON.parse(currentUserStr); } catch { return null; } })() : null;
  const currentUserObj = storedData?.user ?? storedData?.data ?? storedData ?? null;
  const currentUserIdStr = String(currentUserObj?.userId ?? currentUserObj?.id ?? "");
  const isOwner = String(user.id) === currentUserIdStr;

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
      await api.delete(`/projects/${project.id}`);
      toast.success("Project deleted");
      if (onDeleted) onDeleted(project.id);
    } catch (err) {
      toast.error("Failed to delete project");
    }
  };

  const initials = user.fullName ? user.fullName.split(" ").map((n: string) => n[0]).join("") : "U";
  const gradClass = catColors[project.category] || "from-accent to-primary";

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setAnimating(true);
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount((c: number) => newLiked ? c + 1 : Math.max(0, c - 1));
    setTimeout(() => setAnimating(false), 400);

    try {
      if (newLiked) {
        // Assume API endpoint exists, ignore errors to keep UI snappy
        await api.post(`/projects/${project.id}/like`);
      } else {
        await api.delete(`/projects/${project.id}/like`);
      }
    } catch (err) {
      console.error("Like failed", err);
      setLiked(!newLiked);
      setLikeCount((c: number) => (!newLiked ? c + 1 : Math.max(0, c - 1)));
    }
  };

  return (
    <div onClick={() => navigate(`/project/${project.id}`)} className="bg-card rounded-card card-shadow overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-1 relative">
      {isOwner && (
        <button onClick={handleDelete} className="absolute top-2 right-2 p-1.5 bg-black/40 backdrop-blur rounded-full text-white hover:bg-destructive transition-colors z-10">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
      <div className={cn("h-32 bg-gradient-to-br flex items-center justify-center", gradClass)}>
        <Folder className="w-10 h-10 text-white/60" />
      </div>
      <div className="p-3 space-y-2">
        <h3 className="font-bold text-sm text-foreground truncate pr-6">{project.title}</h3>
        <p className="text-[11px] text-muted-foreground line-clamp-2">{project.description}</p>        <div className="flex flex-wrap gap-1">
          {project.tags?.slice(0, 3).map((tag: string) => (
            <span key={tag} className="text-[10px] bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">{tag}</span>
          ))}
        </div>
        <div className="flex items-center gap-2 pt-1">
          <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[8px] font-bold bg-primary bg-gradient-to-br from-primary to-accent">{initials}</div>
          <span className="text-[11px] text-foreground truncate">{user.fullName}</span>
          {user.isVerified && <VerificationBadge className="w-3 h-3" />}
        </div>
        <div className="flex items-center justify-between pt-1 border-t border-border">
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1"><Download className="w-3 h-3" />{project.downloadsCount || 0}</span>
            <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{likeCount}</span>
            <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{project.comments?.length || 0}</span>
          </div>
          <button onClick={handleLike} className="transition-colors">
            <Heart className={cn("w-4 h-4", liked ? "fill-destructive text-destructive" : "text-muted-foreground", animating && "animate-heart-bounce")} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
