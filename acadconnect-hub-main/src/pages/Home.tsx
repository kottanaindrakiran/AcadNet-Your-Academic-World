import { useState, useEffect, useRef } from "react";
import { Plus, X, Image, Video, FolderGit2, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import PostCard from "@/components/shared/PostCard";
import StoryCircle from "@/components/shared/StoryCircle";
import SkeletonCard from "@/components/shared/SkeletonCard";
import { users } from "@/data/mockData";
import { cn } from "@/lib/utils";
import api from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const filters = ["All", "Academic", "Events", "Campus Life", "Achievements", "Discussions"];
const POST_CATEGORIES = ["ACADEMIC", "EVENTS", "CAMPUS_LIFE", "ACHIEVEMENTS", "DISCUSSIONS"];

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [activeFilter, setActiveFilter] = useState("All");
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Department filter from query param
  const queryParams = new URLSearchParams(location.search);
  const dept = queryParams.get('dept');

  // FAB bottom sheet
  const [fabOpen, setFabOpen] = useState(false);
  // Create post modal
  const [createOpen, setCreateOpen] = useState(false);
  const [postContent, setPostContent] = useState("");
  const [postCategory, setPostCategory] = useState("ACADEMIC");
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchFeed = async () => {
      setLoading(true);
      try {
        const typeParam = activeFilter === "All" ? "ALL" : activeFilter.toUpperCase().replace(" ", "_");
        const deptParam = dept ? `&branch=${dept}` : "";
        const res = await api.get(`/feed?type=${typeParam}&page=0&size=20${deptParam}`);
        setPosts(res.data?.content || res.data || []);
      } catch (error) {
        console.error("Failed to load feed", error);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeed();
  }, [activeFilter, dept]);

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setMediaFiles(prev => [...prev, ...files].slice(0, 6)); // max 6 files
    files.forEach(f => {
      const url = URL.createObjectURL(f);
      setMediaPreviews(prev => [...prev, url].slice(0, 6));
    });
  };

  const removeMedia = (idx: number) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== idx));
    setMediaPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const submitPost = async () => {
    if (!postContent.trim() && mediaFiles.length === 0) return;
    setSubmitting(true);
    try {
      // Send as JSON; media URLs would be added once storage is set up
      await api.post('/posts', {
        content: postContent,
        category: postCategory,
        mediaUrls: [], // placeholder — actual Supabase upload can be added later
      });
      toast({ title: "Posted!", description: "Your post is live." });
      setCreateOpen(false);
      setPostContent("");
      setMediaFiles([]);
      setMediaPreviews([]);
      // Refresh feed
      const typeParam = activeFilter === "All" ? "ALL" : activeFilter.toUpperCase().replace(" ", "_");
      const res = await api.get(`/feed?type=${typeParam}&page=0&size=20`);
      setPosts(res.data?.content || res.data || []);
    } catch (err: any) {
      toast({ title: "Error", description: err.response?.data?.error || "Failed to post", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="px-4 py-3 space-y-4">
        {/* Stories */}
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          <StoryCircle name="Your Story" gradient="" isAdd />
          {users.map((u: any) => (
            <StoryCircle key={u.id} name={u.campus} gradient={u.avatar} initials={u.name.split(" ").map((n: string) => n[0]).join("")} />
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
          {filters.map(f => (
            <button key={f} onClick={() => setActiveFilter(f)} className={cn("px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0", activeFilter === f ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground")}>
              {f}
            </button>
          ))}
        </div>

        {/* Feed */}
        <div className="space-y-4">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : posts.length > 0 ? (
            posts.map(p => <PostCard key={p.id} post={p} />)
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              No posts yet. Be the first to share!
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={() => setFabOpen(true)}
        className="fixed bottom-24 right-4 w-14 h-14 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center shadow-lg z-40 transition-transform active:scale-90"
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      {/* FAB Bottom Sheet */}
      <AnimatePresence>
        {fabOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setFabOpen(false)} />
            <motion.div
              className="relative bg-card rounded-t-2xl p-6 pb-24 space-y-4 shadow-xl"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <div className="w-10 h-1 bg-border rounded-full mx-auto mb-2" />
              <p className="text-sm font-semibold text-muted-foreground text-center mb-2">Create</p>

              <button
                onClick={() => { setFabOpen(false); setCreateOpen(true); }}
                className="flex items-center gap-4 w-full p-4 rounded-xl bg-secondary hover:bg-accent/10 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Image className="w-5 h-5 text-blue-500" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-sm text-foreground">Photo / Video Post</p>
                  <p className="text-xs text-muted-foreground">Share photos, videos, or text</p>
                </div>
              </button>

              <button
                onClick={() => { setFabOpen(false); navigate("/upload"); }}
                className="flex items-center gap-4 w-full p-4 rounded-xl bg-secondary hover:bg-accent/10 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center">
                  <FolderGit2 className="w-5 h-5 text-violet-500" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-sm text-foreground">Share Project</p>
                  <p className="text-xs text-muted-foreground">Showcase your project with files</p>
                </div>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Post Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setCreateOpen(false)} />
            <motion.div
              className="relative bg-card rounded-t-2xl shadow-xl flex flex-col max-h-[90vh]"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <button onClick={() => setCreateOpen(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
                <p className="font-bold text-sm text-foreground">New Post</p>
                <Button size="sm" className="rounded-full px-4 h-8" onClick={submitPost} disabled={submitting || (!postContent.trim() && mediaFiles.length === 0)}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post"}
                </Button>
              </div>

              <div className="overflow-y-auto flex-1 p-4 pb-24 space-y-4">
                {/* Category chips */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {POST_CATEGORIES.map(c => (
                    <button key={c} onClick={() => setPostCategory(c)}
                      className={cn("px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all",
                        postCategory === c ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground")}>
                      {c.replace("_", " ")}
                    </button>
                  ))}
                </div>

                {/* Text area */}
                <Textarea
                  placeholder="What's on your mind?"
                  value={postContent}
                  onChange={e => setPostContent(e.target.value)}
                  className="min-h-[120px] border-none focus-visible:ring-0 resize-none text-foreground text-base bg-transparent"
                />

                {/* Media previews */}
                {mediaPreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {mediaPreviews.map((src, i) => (
                      <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-secondary">
                        {mediaFiles[i]?.type.startsWith("video") ? (
                          <video src={src} className="w-full h-full object-cover" />
                        ) : (
                          <img src={src} className="w-full h-full object-cover" />
                        )}
                        <button onClick={() => removeMedia(i)} className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center">
                          <X className="w-3 h-3 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Media add buttons */}
                <div className="flex gap-3 pt-2 border-t border-border">
                  <input ref={fileInputRef} type="file" accept="image/*,video/*" multiple className="hidden"
                    onChange={handleMediaSelect} />
                  <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 text-sm text-accent font-medium">
                    <Image className="w-5 h-5" /> Photo
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 text-sm text-accent font-medium">
                    <Video className="w-5 h-5" /> Video
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
};

export default Home;
