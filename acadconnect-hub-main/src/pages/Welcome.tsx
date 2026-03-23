import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import UserCard from "@/components/shared/UserCard";
import ProjectCard from "@/components/shared/ProjectCard";
import { users, projects } from "@/data/mockData";
import { Button } from "@/components/ui/button";

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background px-4 py-8 max-w-lg mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <h1 className="text-2xl font-extrabold text-foreground">Welcome, Rahul! 🎉</h1>
        <p className="text-muted-foreground mt-1">Your account is verified. Let's get you connected.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <h3 className="text-sm font-semibold text-foreground mb-3">People from your campus</h3>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {users.filter(u => u.id !== "u1").map(u => <UserCard key={u.id} user={u} />)}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
        <h3 className="text-sm font-semibold text-foreground mb-3">Projects in your branch</h3>
        <div className="grid grid-cols-2 gap-3">
          {projects.slice(0, 2).map(p => <ProjectCard key={p.id} project={p} />)}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
        <div className="bg-card rounded-card card-shadow p-4 space-y-3">
          <h3 className="font-semibold text-foreground">Complete Your Profile</h3>
          <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
            <div className="h-full w-1/3 bg-gradient-to-r from-primary to-accent rounded-full" />
          </div>
          <p className="text-xs text-muted-foreground">Add bio, skills, and interests to stand out</p>
        </div>
      </motion.div>

      <Button className="w-full rounded-lg" size="lg" onClick={() => navigate("/home", { replace: true })}>Continue to Feed</Button>
    </div>
  );
};

export default Welcome;
