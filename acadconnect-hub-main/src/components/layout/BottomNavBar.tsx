import { Home, Search, Users, MessageCircle, User } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const tabs = [
  { icon: Home, label: "Home", path: "/home" },
  { icon: Search, label: "Explore", path: "/explore" },
  { icon: MessageCircle, label: "Messages", path: "/messages" },
  { icon: User, label: "Profile", path: "/profile" },
];

const BottomNavBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleProfileNav = () => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        const data = JSON.parse(stored);
        const userId = data?.user?.id ?? data?.userId ?? data?.id ?? null;
        if (userId) { navigate(`/profile/${userId}`); return; }
      } catch { }
    }
    navigate('/profile');
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-lg border-t border-border h-16 flex items-center justify-around px-2 safe-bottom">
      {tabs.map(({ icon: Icon, label, path }) => {
        const isActive = location.pathname.startsWith(path);
        return (
          <button
            key={label}
            onClick={() => label === "Profile" ? handleProfileNav() : navigate(path)}
            className="flex flex-col items-center gap-0.5 transition-all duration-200 relative"
          >
            <Icon className={cn("w-5 h-5 transition-all duration-200", isActive ? "text-accent scale-110" : "text-muted-foreground")} />
            <span className={cn("text-[10px]", isActive ? "text-accent font-semibold" : "text-muted-foreground")}>{label}</span>
            {isActive && <span className="absolute -bottom-1 w-1 h-1 bg-accent rounded-full" />}
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNavBar;
