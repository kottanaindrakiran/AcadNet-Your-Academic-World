import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import PostCard from "@/components/shared/PostCard";
import { cn } from "@/lib/utils";
import { Loader2, GraduationCap, Users, Briefcase, MessagesSquare } from "lucide-react";
import api from "@/services/api";

const filters = ["All", "📸 College Days", "🚀 Career Updates", "🤝 Mentorship", "💻 Projects"];

const Alumni = () => {
    const [activeTab, setActiveTab] = useState("My College");
    const [activeFilter, setActiveFilter] = useState("All");
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAlumniFeed = async () => {
            setLoading(true);
            try {
                const typeParam = activeTab === "My College" ? "MY_COLLEGE" : "ALL_COLLEGES";
                const res = await api.get(`/feed/alumni?scope=${typeParam}&filter=${activeFilter.split(' ').pop()}&page=0&size=20`);
                setPosts(res.data?.content || res.data || []);
            } catch (error) {
                console.error("Failed to load alumni feed", error);
                setPosts([]);
            } finally {
                setLoading(false);
            }
        };
        fetchAlumniFeed();
    }, [activeTab, activeFilter]);

    return (
        <AppLayout title="Alumni Feed">
            <div className="px-4 py-3 space-y-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold text-foreground">Alumni Feed</h1>
                    <p className="text-sm text-muted-foreground">Connect with seniors & alumni</p>
                </div>

                {/* Tab Switcher */}
                <div className="flex gap-1 bg-secondary rounded-xl p-1">
                    {["My College", "All Colleges"].map(t => (
                        <button
                            key={t}
                            onClick={() => setActiveTab(t)}
                            className={cn(
                                "flex-1 py-2.5 text-xs font-bold rounded-lg transition-all",
                                activeTab === t ? "bg-card card-shadow text-foreground" : "text-muted-foreground"
                            )}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {/* Banner */}
                <div className="bg-gradient-to-br from-accent/10 to-primary/10 border border-border rounded-2xl p-5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                        <GraduationCap className="w-20 h-20" />
                    </div>
                    <div className="relative space-y-3">
                        <h3 className="text-lg font-bold text-foreground">Alumni Network</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed max-w-[80%]">
                            Connect & Grow. Get career guidance, mentorship, and valuable insights from seniors who walked the same path.
                        </p>
                        <button className="bg-primary text-primary-foreground text-xs font-bold px-4 py-2 rounded-lg hover:opacity-90 transition-all">
                            Find Mentors
                        </button>
                    </div>
                </div>

                {/* Categories */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {filters.map(f => (
                        <button
                            key={f}
                            onClick={() => setActiveFilter(f)}
                            className={cn(
                                "px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border",
                                activeFilter === f ? "bg-primary border-primary text-primary-foreground" : "bg-card border-border text-muted-foreground hover:border-primary/50"
                            )}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                {/* Feed */}
                <div className="space-y-4 pb-10">
                    {loading ? (
                        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>
                    ) : posts.length > 0 ? (
                        posts.map(p => <PostCard key={p.id} post={p} />)
                    ) : (
                        <div className="text-center py-16 space-y-3 opacity-70">
                            <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2">
                                <Users className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <p className="font-semibold text-foreground">No alumni posts yet</p>
                            <p className="text-xs text-muted-foreground max-w-[200px] mx-auto">
                                Check back soon to see updates from the alumni network.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
};

export default Alumni;
