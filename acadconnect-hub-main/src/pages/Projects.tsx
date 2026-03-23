import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import SearchBar from "@/components/shared/SearchBar";
import ProjectCard from "@/components/shared/ProjectCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import api from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const projectCategories = ["AI/ML", "Web Dev", "Mobile", "IoT", "Data Science", "Cyber Security"];

const Projects = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        queryParams.append("page", "0");
        queryParams.append("size", "50");
        if (cat !== "All") queryParams.append("category", cat);
        // Backend search might be handled, but if not we filter locally below

        const res = await api.get(`/projects?${queryParams.toString()}`);
        setProjects(res.data?.content || res.data || []);
      } catch (err) {
        console.error(err);
        toast({ title: "Error", description: "Failed to load projects", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [cat, toast]);

  // Local search filtering if the backend hasn't implemented `q` properly
  const filtered = projects.filter(p => !search || p.title?.toLowerCase().includes(search.toLowerCase()));

  return (
    <AppLayout title="Projects" rightElement={<Button size="sm" className="rounded-lg text-xs" onClick={() => navigate("/upload")}>Upload</Button>}>
      <div className="px-4 py-3 space-y-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search projects..." />
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
          <button onClick={() => setCat("All")} className={cn("px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all", cat === "All" ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground")}>All</button>
          {projectCategories.map(c => (
            <button key={c} onClick={() => setCat(c)} className={cn("px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all", cat === c ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground")}>{c}</button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center p-10"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {filtered.map(p => <ProjectCard key={p.id} project={p} />)}
          </div>
        ) : (
          <div className="text-center py-10 text-muted-foreground">
            No projects found. Be the first to upload one!
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Projects;
