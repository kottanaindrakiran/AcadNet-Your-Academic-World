import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import SearchBar from "@/components/shared/SearchBar";
import UserCard from "@/components/shared/UserCard";
import PostCard from "@/components/shared/PostCard";
import ProjectCard from "@/components/shared/ProjectCard";
import { cn } from "@/lib/utils";
import { Clock, X, Loader2 } from "lucide-react";
import api from "@/services/api";
import { useLocation } from "react-router-dom";

const tabs = ["All Posts", "Academic", "Event", "Campus Life", "Project"];
const states = ["All States", "Telangana", "Andhra Pradesh", "Karnataka", "Tamil Nadu", "Maharashtra", "Delhi"];

const Explore = () => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [tab, setTab] = useState("All");
  const [recentSearches, setRecentSearches] = useState(["Machine Learning", "React projects", "SRM events"]);

  const [results, setResults] = useState<{ users: any[], projects: any[], posts: any[] }>({ users: [], projects: [], posts: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedSearch.trim()) {
        setResults({ users: [], projects: [], posts: [] });
        return;
      }

      setLoading(true);
      try {
        const typeParam = tab === "All" ? "" : `&type=${tab.toUpperCase()}`;
        const res = await api.get(`/search?q=${encodeURIComponent(debouncedSearch)}${typeParam}`);

        // Assume backend returns { users: [], projects: [], posts: [] }
        // If the backend returns a generic list or something else, handle accordingly.
        // As a fallback, try to extract them safely
        setResults({
          users: res.data.users || [],
          projects: res.data.projects || [],
          posts: res.data.posts || []
        });

      } catch (err) {
        console.error("Search failed", err);
      } finally {
        setLoading(false);
      }
    };

    performSearch();
  }, [debouncedSearch, tab]);

  const handleRecentSearch = (t: string) => {
    setSearch(t);
  };

  return (
    <AppLayout title="Explore" showSearch={false}>
      <div className="px-4 py-3 space-y-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-foreground">Other Colleges</h1>
          <p className="text-sm text-muted-foreground">Explore posts from other campuses</p>
        </div>

        {/* Banner */}
        <div className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-4 flex gap-4 items-start">
          <div className="bg-white/50 dark:bg-black/20 p-2 rounded-xl text-2xl">🏫</div>
          <div className="space-y-1">
            <h3 className="font-bold text-foreground">Cross-Campus Connect</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Discover what's happening at other colleges. Connect, collaborate, and learn from students across different institutions.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <select className="bg-card border border-border rounded-full px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary">
            {states.map(s => <option key={s}>{s}</option>)}
          </select>
          {tabs.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border",
                tab === t ? "bg-primary border-primary text-primary-foreground" : "bg-card border-border text-muted-foreground hover:border-primary/50"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Results / Feed */}
        <div className="space-y-4 pb-10">
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>
          ) : (
            <>
              {results.posts?.length > 0 ? (
                results.posts.map(p => <PostCard key={p.id} post={p} />)
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-sm font-medium">No posts found from other colleges yet.</p>
                  <p className="text-xs opacity-70 mt-1">Be the first to share something across institutions!</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Explore;
