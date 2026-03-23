import { useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Download, Heart, MessageCircle, Share2, Folder } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { projects, getUserById } from "@/data/mockData";
import VerificationBadge from "@/components/shared/VerificationBadge";
import AlumniTag from "@/components/shared/AlumniTag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ProjectDetail = () => {
  const { id } = useParams();
  const project = projects.find(p => p.id === id);
  const [liked, setLiked] = useState(false);
  const [comment, setComment] = useState("");

  if (!project) return <AppLayout showBack title="Project"><div className="p-8 text-center text-muted-foreground">Project not found</div></AppLayout>;

  const user = getUserById(project.userId);
  if (!user) return null;
  const initials = user.name.split(" ").map(n => n[0]).join("");
  const gradients: Record<string, string> = { "AI/ML": "from-accent to-primary", "Web Dev": "from-success to-accent", "Mobile": "from-warning to-destructive", "IoT": "from-primary to-success" };

  return (
    <AppLayout showBack title={project.title} showSearch={false} showNotifications={false}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
        {/* Hero */}
        <div className={cn("h-48 bg-gradient-to-br flex items-center justify-center", gradients[project.category] || "from-accent to-primary")}>
          <Folder className="w-16 h-16 text-white/40" />
        </div>

        <div className="px-4 space-y-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">{project.title}</h1>
            <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full">{project.category}</span>
          </div>

          <p className="text-sm text-foreground leading-relaxed">{project.description}</p>

          <div className="flex flex-wrap gap-1">
            {project.tags.map(t => <span key={t} className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">{t}</span>)}
          </div>

          {/* Author */}
          <div className="bg-card rounded-card card-shadow p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ background: user.avatar }}>{initials}</div>
            <div className="flex-1">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-foreground">{user.name}</span>
                {user.verified && <VerificationBadge />}
                {user.type === "alumni" && <AlumniTag />}
              </div>
              <p className="text-xs text-muted-foreground">{user.campus} · {user.branch}</p>
            </div>
            <Button size="sm" variant="outline" className="rounded-lg text-xs">Follow</Button>
          </div>

          {/* Stats */}
          <div className="flex gap-6 text-center">
            {[
              { label: "Downloads", value: project.downloads },
              { label: "Likes", value: project.likes },
              { label: "Comments", value: project.comments },
            ].map(s => (
              <div key={s.label}>
                <p className="font-bold text-foreground">{s.value}</p>
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button className="flex-1 rounded-lg"><Download className="w-4 h-4 mr-1" />Download</Button>
            <Button variant={liked ? "secondary" : "outline"} className="rounded-lg" onClick={() => setLiked(!liked)}>
              <Heart className={cn("w-4 h-4", liked && "fill-destructive text-destructive")} />
            </Button>
            <Button variant="outline" className="rounded-lg"><Share2 className="w-4 h-4" /></Button>
          </div>

          {/* Comments */}
          <div className="space-y-3 pb-4">
            <h3 className="font-semibold text-foreground">Comments</h3>
            <div className="flex gap-2">
              <Input value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a comment..." className="rounded-lg flex-1" />
              <Button className="rounded-lg" disabled={!comment}>Post</Button>
            </div>
            <div className="bg-card rounded-card p-3 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-white text-[8px] font-bold">RS</div>
                <span className="text-sm font-medium text-foreground">Rahul Sharma</span>
                <span className="text-[10px] text-muted-foreground">2h ago</span>
              </div>
              <p className="text-sm text-foreground">Great project! The face recognition accuracy is impressive.</p>
            </div>
          </div>
        </div>
      </motion.div>
    </AppLayout>
  );
};

export default ProjectDetail;
