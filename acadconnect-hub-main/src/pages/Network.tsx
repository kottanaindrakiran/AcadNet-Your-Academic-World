import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { cn } from "@/lib/utils";
import UserCard from "@/components/shared/UserCard";
import SkeletonCard from "@/components/shared/SkeletonCard";
import { useEffect } from "react";
import api from "@/services/api";
import { Button } from "@/components/ui/button";
import { Search, Filter, X as CloseIcon } from "lucide-react";

const discTabs = ["All", "Students", "Alumni"];

const Network = () => {
    const [search, setSearch] = useState("");
    const [activeTab, setActiveTab] = useState("All");
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showFilter, setShowFilter] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            try {
                const type = activeTab === "Students" ? "STUDENT" : activeTab === "Alumni" ? "ALUMNI" : "";
                const res = await api.get(`/users/discover?q=${search}&type=${type}&page=0&size=20`).catch(() => ({ data: [] }));
                setUsers(res.data?.content || res.data || []);
            } catch {
                setUsers([]);
            } finally {
                setLoading(false);
            }
        };
        const timer = setTimeout(fetchUsers, 500);
        return () => clearTimeout(timer);
    }, [activeTab, search]);

    return (
        <AppLayout title="Find People">
            <div className="px-4 py-3 space-y-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold text-foreground">Find People</h1>
                    <p className="text-sm text-muted-foreground">Connect with students & alumni</p>
                </div>

                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        className="w-full h-12 pl-11 pr-4 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50">🔍</span>
                    <button
                        onClick={() => setShowFilter(true)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-secondary p-1.5 rounded-lg text-xs font-semibold"
                    >
                        Filter
                    </button>
                </div>

                {/* Tab switcher */}
                <div className="flex gap-2">
                    {discTabs.map(t => (
                        <button
                            key={t}
                            onClick={() => setActiveTab(t)}
                            className={cn(
                                "px-6 py-2 text-xs font-bold rounded-full transition-all border",
                                activeTab === t ? "bg-primary border-primary text-primary-foreground" : "bg-card border-border text-muted-foreground"
                            )}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {/* Filter Sidebar Placeholder / Modal would go here */}
                {showFilter && (
                    <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
                        <div className="w-80 h-full bg-card p-6 space-y-6 animate-in slide-in-from-right">
                            <div className="flex justify-between items-center">
                                <h2 className="text-xl font-bold">Filter People</h2>
                                <button onClick={() => setShowFilter(false)}>✕</button>
                            </div>
                            <p className="text-xs text-muted-foreground">Narrow down your search results.</p>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold">College</label>
                                    <select className="w-full p-3 bg-secondary rounded-xl text-sm border-none focus:ring-1 focus:ring-primary">
                                        <option>All Colleges</option>
                                        <option>SRM Institute of Science and Technology</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold">Branch</label>
                                    <select className="w-full p-3 bg-secondary rounded-xl text-sm border-none focus:ring-1 focus:ring-primary">
                                        <option>All Branches</option>
                                        <option>CSE</option>
                                        <option>ECE</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold">Passing Year</label>
                                    <select className="w-full p-3 bg-secondary rounded-xl text-sm border-none focus:ring-1 focus:ring-primary">
                                        <option>All Years</option>
                                        <option>2026</option>
                                        <option>2025</option>
                                    </select>
                                </div>
                            </div>
                            <Button className="w-full rounded-xl h-12 font-bold" onClick={() => setShowFilter(false)}>Show Results</Button>
                            <button className="w-full text-sm font-medium text-primary py-2" onClick={() => setShowFilter(false)}>Reset Filter</button>
                        </div>
                    </div>
                )}

                {/* User list */}
                <div className="space-y-3">
                    {loading ? (
                        <>
                            <SkeletonCard />
                            <SkeletonCard />
                            <SkeletonCard />
                        </>
                    ) : users.length > 0 ? (
                        users.map(u => <UserCard key={u.id} user={u} />)
                    ) : (
                        <div className="text-center py-16 space-y-2">
                            <p className="text-4xl">
                                {activeTab === "Old Students" ? "🎓" : "🏛️"}
                            </p>
                            <p className="font-semibold text-foreground">
                                {activeTab === "Old Students" ? "No alumni found yet" : "No students from other colleges yet"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {activeTab === "Old Students"
                                    ? "Alumni who graduated from your college will appear here."
                                    : "Students from other colleges who joined will appear here."}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
};

export default Network;
