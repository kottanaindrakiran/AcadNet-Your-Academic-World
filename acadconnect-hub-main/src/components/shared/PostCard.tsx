import { useState, useRef, useEffect } from "react";
import { Heart, MessageCircle, Share2, Bookmark, Trash2, MoreHorizontal, Volume2, VolumeX } from "lucide-react";
import VerificationBadge from "./VerificationBadge";
import AlumniTag from "./AlumniTag";
import { cn } from "@/lib/utils";
import api from "@/services/api";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

const typeColors: Record<string, string> = {
  Event: "bg-accent/20 text-accent",
  Academic: "bg-primary/20 text-primary",
  Achievement: "bg-success/20 text-success",
  Discussion: "bg-warning/20 text-warning",
};

const VideoPlayer = ({ src }: { src: string }) => {
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(console.warn);
    }
  }, [src]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      const nextMuted = !isMuted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  };

  return (
    <div className="relative aspect-[4/5] w-full bg-black rounded-md overflow-hidden flex items-center justify-center group cursor-pointer" onClick={toggleMute}>
      <video
        ref={videoRef}
        src={src}
        loop
        playsInline
        className="w-full h-full object-contain"
      />
      <div className="absolute bottom-3 right-3 p-1.5 bg-black/60 rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        {isMuted ? (
          <VolumeX className="w-4 h-4 text-white" />
        ) : (
          <Volume2 className="w-4 h-4 text-white" />
        )}
      </div>
    </div>
  );
};

const PostCard = ({ post, onDeleted }: { post: any; onDeleted?: (id: string) => void }) => {
  const user = post.user;
  const [liked, setLiked] = useState(post.isLikedByMe || false);
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [saved, setSaved] = useState(post.isBookmarkedByMe || false);
  const [animating, setAnimating] = useState(false);
  const commentCount = post.comments?.length || 0;

  if (!user) return null;

  const currentUserStr = localStorage.getItem('user');
  const storedData = currentUserStr ? (() => { try { return JSON.parse(currentUserStr); } catch { return null; } })() : null;
  const currentUserObj = storedData?.user ?? storedData?.data ?? storedData ?? null;
  const currentUserIdStr = String(currentUserObj?.userId ?? currentUserObj?.id ?? "");
  const isOwner = String(user.id) === currentUserIdStr;

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
      await api.delete(`/posts/${post.id}`);
      toast.success("Post deleted");
      if (onDeleted) onDeleted(post.id);
    } catch (err) {
      toast.error("Failed to delete post");
    }
  };

  const handleLike = async () => {
    setAnimating(true);
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount((c: number) => (newLiked ? c + 1 : Math.max(0, c - 1)));
    setTimeout(() => setAnimating(false), 400);

    try {
      if (newLiked) {
        await api.post(`/posts/${post.id}/like`);
      } else {
        await api.delete(`/posts/${post.id}/like`); // Assuming there's a delete or toggle
      }
    } catch (err) {
      console.error("Like failed", err);
      // Revert optimism if fail
      setLiked(!newLiked);
      setLikeCount((c: number) => (!newLiked ? c + 1 : Math.max(0, c - 1)));
    }
  };

  const handleBookmark = async () => {
    const newSaved = !saved;
    setSaved(newSaved);
    try {
      if (newSaved) {
        await api.post(`/posts/${post.id}/bookmark`);
      } else {
        await api.delete(`/posts/${post.id}/bookmark`);
      }
    } catch (err) {
      console.error("Bookmark failed", err);
      setSaved(!newSaved);
    }
  };

  const initials = user.fullName ? user.fullName.split(" ").map((n: string) => n[0]).join("") : "U";

  // Create a relative time string safely
  let timeAgo = "Just now";
  try {
    if (post.createdAt) {
      timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });
    }
  } catch (e) {
    // fallback to provided string or default
    timeAgo = post.timeAgo || "Just now";
  }

  // Capitalize format type string for valid object key map
  const typeKey = post.postType ? post.postType.charAt(0).toUpperCase() + post.postType.slice(1).toLowerCase() : "Academic";
  const displayType = typeKey;

  return (
    <div className="bg-card rounded-card card-shadow p-4 space-y-3 transition-all duration-200 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold bg-primary bg-gradient-to-br from-primary to-accent overflow-hidden shrink-0">
            {user.profilePictureUrl ? (
              <img src={user.profilePictureUrl} alt={user.fullName} className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-sm text-foreground">{user.fullName || "Unknown User"}</span>
              {user.isVerified && <VerificationBadge />}
              {user.userType === "ALUMNI" && <AlumniTag />}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {user.branch?.name || user.branch || "Branch"} • {user.batchYear ? `${user.batchYear}-${user.batchYear + 4}` : "Batch"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isOwner ? (
            <button onClick={handleDelete} className="p-1 text-muted-foreground hover:text-destructive transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          ) : (
            <button className="p-1 text-muted-foreground hover:text-foreground transition-colors">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center">
        <span className={cn("text-[10px] font-medium px-2 py-1 rounded-full", typeColors[typeKey] || typeColors["Academic"])}>
          {displayType}
        </span>
      </div>

      <p className="text-sm text-foreground leading-relaxed">{post.content}</p>

      {/* Media Rendering */}
      {post.mediaUrls && post.mediaUrls.length > 0 && (
        <div className={cn(
          "grid gap-2 mt-3 rounded-lg overflow-hidden",
          post.mediaUrls.length === 1 ? "grid-cols-1" :
            post.mediaUrls.length === 2 ? "grid-cols-2" :
              "grid-cols-2 lg:grid-cols-3"
        )}>
          {post.mediaUrls.map((url: string, idx: number) => {
            const hasMediaType = post.mediaTypes && post.mediaTypes.length > idx && post.mediaTypes[idx];
            const isVideo = hasMediaType
              ? post.mediaTypes[idx].startsWith('video')
              : !!url.match(/\.(mp4|webm|ogg|mov|avchd|mkv)(\?|$)/i) || url.toLowerCase().includes('video');

            if (isVideo) {
              return <VideoPlayer key={idx} src={url} />;
            }

            return (
              <div key={idx} className="relative aspect-[4/5] overflow-hidden rounded-md">
                <img
                  src={url}
                  alt={`Post media ${idx + 1}`}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  loading="lazy"
                />
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-5">
          <button onClick={handleLike} className="flex items-center gap-1.5 text-sm transition-colors group">
            <Heart className={cn("w-4 h-4 transition-all group-hover:scale-110", liked ? "fill-destructive text-destructive" : "text-muted-foreground", animating && "animate-heart-bounce")} />
            <span className={cn("text-[12px] font-medium", liked ? "text-destructive" : "text-muted-foreground")}>{likeCount}</span>
          </button>
          <button className="flex items-center gap-1.5 text-muted-foreground hover:text-accent transition-colors group">
            <MessageCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span className="text-[12px] font-medium">{commentCount}</span>
          </button>
          <button className="flex items-center gap-1 text-muted-foreground hover:text-accent transition-colors group">
            <Share2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </button>
        </div>
        <button onClick={handleBookmark} className="transition-colors">
          <Bookmark className={cn("w-4 h-4", saved ? "fill-accent text-accent" : "text-muted-foreground")} />
        </button>
      </div>

      <div className="text-[10px] text-muted-foreground mt-2">
        {timeAgo}
      </div>
    </div>
  );
};

export default PostCard;
