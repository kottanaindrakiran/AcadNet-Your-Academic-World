import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Building2, Sparkles, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { users } from "@/data/mockData";

const features = [
  { icon: Shield, title: "Verified Identity", desc: "Every student and alumni verified through official documents" },
  { icon: Building2, title: "Campus Network", desc: "Connect with peers from your college and beyond" },
  { icon: Sparkles, title: "AI Recommendations", desc: "Smart suggestions for connections, projects, and opportunities" },
  { icon: FolderOpen, title: "Project Sharing", desc: "Share and discover academic projects from students nationwide" },
];

const testimonials = [
  { name: "Rahul S.", campus: "SRM KTR", text: "AcadNet helped me find teammates for my final year project in just 2 days!" },
  { name: "Priya R.", campus: "VIT Vellore", text: "The verified profiles gave me confidence to collaborate with students from other colleges." },
  { name: "Arjun M.", campus: "Anna University", text: "As an alumni mentor, I love helping students navigate their career through AcadNet." },
];

const Landing = () => {
  const navigate = useNavigate();
  const fadeUp = { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border px-4 md:px-8 h-14 flex items-center justify-between">
        <span className="font-extrabold text-xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">AcadNet</span>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => navigate("/login")}>Login</Button>
          <Button size="sm" className="rounded-lg" onClick={() => navigate("/register")}>Connect</Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-4 md:px-8 py-16 md:py-24 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div {...fadeUp}>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight">
              Connect.<br /><span className="text-accent">Collaborate.</span><br />Grow.
            </h1>
            <p className="text-muted-foreground mt-4 text-lg max-w-md">The verified academic network for Indian college communities</p>
            <div className="flex gap-3 mt-8">
              <Button variant="outline" size="lg" className="rounded-lg" onClick={() => navigate("/login")}>Login</Button>
              <Button size="lg" className="rounded-lg" onClick={() => navigate("/register")}>Connect / Sign Up</Button>
            </div>
          </motion.div>
          <div className="hidden md:flex flex-col gap-4 items-end">
            {users.slice(0, 3).map((u, i) => (
              <motion.div key={u.id} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.2 }} className={`bg-card rounded-card card-shadow p-4 w-64 animate-float`} style={{ animationDelay: `${i * 0.5}s` }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ background: u.avatar }}>
                    {u.name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">{u.name}</p>
                    <p className="text-[10px] text-muted-foreground">{u.campus} · {u.branch}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 md:px-8 py-16 bg-secondary/30">
        <div className="max-w-6xl mx-auto">
          <motion.h2 {...fadeUp} className="text-2xl md:text-3xl font-bold text-foreground text-center mb-12">Why AcadNet?</motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} {...fadeUp} transition={{ delay: i * 0.1 }} className="bg-card rounded-card card-shadow p-6 text-center hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <f.icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-bold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 md:px-8 py-16 max-w-6xl mx-auto">
        <motion.h2 {...fadeUp} className="text-2xl md:text-3xl font-bold text-foreground text-center mb-12">What Students Say</motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div key={i} {...fadeUp} transition={{ delay: i * 0.1 }} className="bg-card rounded-card card-shadow p-6">
              <p className="text-sm text-foreground italic mb-4">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-white text-xs font-bold">{t.name[0]}</div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-[10px] text-muted-foreground">{t.campus}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-4 md:px-8 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="font-extrabold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">AcadNet</span>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <span className="hover:text-foreground cursor-pointer transition-colors">About</span>
            <span className="hover:text-foreground cursor-pointer transition-colors">Contact</span>
            <span className="hover:text-foreground cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-foreground cursor-pointer transition-colors">Terms</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
