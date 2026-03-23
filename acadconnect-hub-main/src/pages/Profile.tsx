import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Camera, Settings, Loader2 } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import PostCard from "@/components/shared/PostCard";
import ProjectCard from "@/components/shared/ProjectCard";
import VerificationBadge from "@/components/shared/VerificationBadge";
import AlumniTag from "@/components/shared/AlumniTag";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import api from "@/services/api";

const Profile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState("Posts");
  const [showShareModal, setShowShareModal] = useState(false);

  const [user, setUser] = useState<any>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [userProjects, setUserProjects] = useState<any[]>([]);
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Parse current user from localStorage (handles multiple possible structures)
  const currentUserStr = localStorage.getItem('user');
  const storedData = currentUserStr ? (() => { try { return JSON.parse(currentUserStr); } catch { return null; } })() : null;
  const currentUser = storedData?.user ?? storedData?.data ?? storedData ?? null;
  const currentUserId = currentUser?.userId ?? currentUser?.id ?? null;
  const isOwn = !userId || (currentUser && (currentUserId === userId || String(currentUserId) === String(userId)));
  const targetId = userId || currentUserId;

  useEffect(() => {
    if (!targetId) {
      setLoading(false);
      return;
    }

    const fetchProfileData = async () => {
      setLoading(true);
      try {
        const [userRes, postsRes, projectsRes] = await Promise.all([
          api.get(`/users/${targetId}`),
          api.get(`/users/${targetId}/posts`).catch(() => ({ data: [] })), // Assuming endpoints exist
          api.get(`/users/${targetId}/projects`).catch(() => ({ data: [] }))
        ]);

        setUser(userRes.data);
        setUserPosts(postsRes.data || []);
        setUserProjects(projectsRes.data?.content || projectsRes.data || []);
        // Check if current user follows this user
        setFollowing(userRes.data.isFollowedByMe || false);
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [targetId]);

  const toggleFollow = async () => {
    if (!user) return;
    const newFollowing = !following;
    setFollowing(newFollowing);
    // Optimistic update
    setUser((prev: any) => ({
      ...prev,
      followersCount: newFollowing ? (prev.followersCount || 0) + 1 : Math.max(0, (prev.followersCount || 0) - 1)
    }));

    try {
      if (newFollowing) {
        await api.post(`/users/${targetId}/follow`);
      } else {
        await api.delete(`/users/${targetId}/follow`);
      }
    } catch (err) {
      console.error(err);
      setFollowing(!newFollowing);
      // Revert optimism
      setUser((prev: any) => ({
        ...prev,
        followersCount: !newFollowing ? (prev.followersCount || 0) + 1 : Math.max(0, (prev.followersCount || 0) - 1)
      }));
    }
  };

  const handlePostDeleted = (id: string) => {
    setUserPosts(prev => prev.filter(p => p.id !== id));
  };

  const handleProjectDeleted = (id: string) => {
    setUserProjects(prev => prev.filter(p => p.id !== id));
  };

  if (loading) {
    return (
      <AppLayout showBack>
        <div className="flex justify-center items-center h-full pt-20">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout showBack>
        <div className="text-center py-20 text-muted-foreground">User not found.</div>
      </AppLayout>
    );
  }

  const initials = user.fullName ? user.fullName.split(" ").map((n: string) => n[0]).join("") : "U";

  return (
    <AppLayout showBack showSearch={false} showNotifications={false} rightElement={isOwn ? <button onClick={() => navigate("/settings")}><Settings className="w-5 h-5 text-foreground" /></button> : undefined}>
      <div className="space-y-4">
        {/* Cover */}
        <div className="h-32 bg-gradient-to-r from-primary to-accent relative overflow-hidden">
          {user.coverPhotoUrl && <img src={user.coverPhotoUrl} className="absolute inset-0 w-full h-full object-cover" />}
          {isOwn && <button onClick={() => navigate("/edit-profile")} className="absolute bottom-2 right-2 w-8 h-8 bg-card/80 backdrop-blur rounded-full flex items-center justify-center hover:bg-card transition-colors"><Camera className="w-4 h-4 text-foreground" /></button>}
        </div>

        {/* Avatar + Info */}
        <div className="px-4 -mt-12 space-y-3">
          <div className="relative w-20 h-20">
            <div className="w-20 h-20 rounded-full border-4 border-background flex items-center justify-center text-white text-2xl font-bold bg-primary bg-gradient-to-br from-primary to-accent overflow-hidden">
              {user.profilePictureUrl ? <img src={user.profilePictureUrl} className="w-full h-full object-cover" /> : initials}
            </div>
            {isOwn && <button onClick={() => navigate("/edit-profile")} className="absolute bottom-0 right-0 w-7 h-7 bg-accent rounded-full flex items-center justify-center border-2 border-background hover:bg-accent/90 transition-colors"><Camera className="w-3 h-3 text-accent-foreground" /></button>}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-xl font-bold text-foreground">{user.fullName || "User"}</h1>
              {user.isVerified && <VerificationBadge className="w-5 h-5" />}
              {user.userType === "ALUMNI" && <AlumniTag />}
            </div>
            <p className="text-sm font-medium text-muted-foreground mt-0.5">
              {user.branch?.shortName || user.branch?.name || user.branch || "CSE"} • {user.batchYear ? `${user.batchYear - 4}-${user.batchYear}` : "2022-2026"}
            </p>

            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <span>📍</span>
                <span>{user.campus?.name}, {user.campus?.college?.name || user.college?.name || "Institution"}</span>
              </div>
              {user.githubLink && (
                <a href={user.githubLink} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
                </a>
              )}
              {user.linkedinLink && (
                <a href={user.linkedinLink} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
                </a>
              )}
            </div>

            <p className="text-sm italic text-foreground mt-3">{user.bio || "Dream. Believe. Achieve."}</p>
          </div>

          {/* Stats */}
          <div className="flex justify-between max-w-sm py-2">
            {[
              { label: "Posts", value: user.postsCount || userPosts.length },
              { label: "Followers", value: user.followersCount || 0 },
              { label: "Following", value: user.followingCount || 0 }
            ].map(s => (
              <div key={s.label} className="flex flex-col items-center flex-1">
                <p className="text-lg font-bold text-foreground">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            {isOwn ? (
              <>
                <Button variant="default" className="flex-1 rounded-xl h-12 font-semibold" onClick={() => navigate("/edit-profile")}>Edit Profile</Button>
                <Button variant="secondary" className="px-6 rounded-xl h-12 font-semibold" onClick={() => setShowShareModal(true)}>Share</Button>
              </>
            ) : (
              <>
                <Button className="flex-1 rounded-xl h-12 font-semibold" variant={following ? "secondary" : "default"} onClick={toggleFollow}>
                  {following ? "Following" : "Follow"}
                </Button>
                <Button variant="outline" className="flex-1 rounded-xl h-12 font-semibold" onClick={() => navigate(`/messages/t/${user.id}`)}>Message</Button>
              </>
            )}
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border overflow-x-auto scrollbar-hide pt-2">
            {["Posts", "Videos", "Projects", "Saved"].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "flex-1 py-3 text-sm font-semibold transition-all border-b-2 whitespace-nowrap px-4",
                  tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground"
                )}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === "Posts" && <div className="space-y-4 pt-2 pb-10">{userPosts.length > 0 ? userPosts.map(p => <PostCard key={p.id} post={p} onDeleted={handlePostDeleted} />) : <p className="text-center text-sm text-muted-foreground py-12">No posts yet</p>}</div>}
          {tab === "Videos" && (
            <div className="space-y-4 pt-2 pb-10">
              {userPosts.filter(p => p.mediaTypes?.some((t: string) => t.startsWith('video'))).length > 0 ?
                userPosts.filter(p => p.mediaTypes?.some((t: string) => t.startsWith('video'))).map(p => <PostCard key={p.id} post={p} onDeleted={handlePostDeleted} />) :
                <p className="text-center text-sm text-muted-foreground py-12">No video posts yet</p>
              }
            </div>
          )}
          {tab === "Projects" && <div className="grid grid-cols-2 gap-3 pt-2 pb-10">{userProjects.length > 0 ? userProjects.map(p => <ProjectCard key={p.id} project={p} onDeleted={handleProjectDeleted} />) : <p className="text-center text-sm text-muted-foreground py-12">No projects yet</p>}</div>}
          {tab === "Saved" && (
            <div className="text-center space-y-2 py-12 pb-10">
              <p className="text-sm text-muted-foreground font-medium">Only you can see your saved items.</p>
              <p className="text-xs text-muted-foreground max-w-[200px] mx-auto opacity-70">Bookmark posts to find them here later.</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Profile;
