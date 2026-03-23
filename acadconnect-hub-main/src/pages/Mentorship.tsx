import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import SearchBar from "@/components/shared/SearchBar";
import MentorCard from "@/components/shared/MentorCard";
import { cn } from "@/lib/utils";
import api from "@/services/api";
import { Loader2 } from "lucide-react";

const Mentorship = () => {
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const [branches, setBranches] = useState<string[]>([]);

  const [mentors, setMentors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Optimally, fetch branches from API, here we just hardcode or extract from mentors
    const fetchMentors = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (search) queryParams.append("q", search);
        if (branchFilter !== "All") queryParams.append("branch", branchFilter);

        const res = await api.get(`/mentors?${queryParams.toString()}`);
        const mentorData = res.data?.content || res.data || [];
        setMentors(mentorData);

        // Extract unique branches from fetched mentors if branches list is empty
        if (branches.length === 0 && mentorData.length > 0) {
          const uniqueBranches = Array.from(new Set(mentorData.map((m: any) => m.branch?.shortName).filter(Boolean))) as string[];
          setBranches(uniqueBranches);
        }
      } catch (err) {
        console.error("Failed to fetch mentors", err);
      } finally {
        setLoading(false);
      }
    };

    // Simple debounce for search
    const timer = setTimeout(() => {
      fetchMentors();
    }, 400);

    return () => clearTimeout(timer);
  }, [search, branchFilter]);

  return (
    <AppLayout title="Find a Mentor" showSearch={false}>
      <div className="px-4 py-3 space-y-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search mentors by name, company, or skills..." />

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
          <button onClick={() => setBranchFilter("All")} className={cn("px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all", branchFilter === "All" ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground")}>All</button>

          {(branches.length > 0 ? branches : ["CSE", "ECE", "IT", "EEE"]).map(b => (
            <button key={b} onClick={() => setBranchFilter(b)} className={cn("px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all", branchFilter === b ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground")}>{b}</button>
          ))}
        </div>

        <div className="space-y-3">
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
          ) : mentors.length > 0 ? (
            mentors.map(u => <MentorCard key={u.id} user={u} />)
          ) : (
            <div className="text-center py-10 text-muted-foreground text-sm">
              No mentors found matching your criteria.
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Mentorship;
