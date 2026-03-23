import { useNavigate } from "react-router-dom";
import { User, Lock, Bell, HelpCircle, LogOut, ChevronRight, Moon, Sun } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { useTheme } from "@/contexts/ThemeContext";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const Settings = () => {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr).user : null;
  const initials = user?.fullName ? user.fullName.split(" ").map((n: string) => n[0]).join("") : "U";

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    window.location.href = '/login'; // Force full reload to clear states/sockets
  };

  const sections = [
    {
      title: "Account", items: [
        { icon: User, label: "Edit Profile", action: () => navigate("/edit-profile") },
        { icon: Lock, label: "Change Password" },
        { icon: User, label: "Student Type" },
      ],
    },
    {
      title: "Privacy", items: [
        { icon: Lock, label: "Profile Visibility" },
        { icon: Lock, label: "Who Can Message Me" },
        { icon: Lock, label: "Blocked Users" },
      ],
    },
    {
      title: "Appearance", items: [
        { icon: theme === "dark" ? Sun : Moon, label: "Dark Mode", toggle: true },
      ],
    },
    {
      title: "About", items: [
        { icon: HelpCircle, label: "Help Center" },
        { icon: HelpCircle, label: "Report a Problem" },
        { icon: HelpCircle, label: "Terms of Service" },
        { icon: HelpCircle, label: "Privacy Policy" },
      ],
    },
  ];

  return (
    <AppLayout showBack title="Settings" showSearch={false} showNotifications={false}>
      <div className="px-4 py-4 space-y-6 max-w-lg mx-auto">
        {/* User */}
        {user && (
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center text-white font-bold text-lg">
              {user.avatar ? <img src={user.avatar} className="w-full h-full rounded-full object-cover" /> : initials}
            </div>
            <div>
              <p className="font-bold text-foreground">{user.fullName}</p>
              <p className="text-xs text-muted-foreground">{user.college?.name} · {user.branch?.shortName} · Batch {user.batchYear}</p>
            </div>
          </div>
        )}

        {sections.map(s => (
          <div key={s.title}>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{s.title}</h3>
            <div className="bg-card rounded-card card-shadow overflow-hidden">
              {s.items.map((item, i) => (
                <button key={item.label} onClick={item.action} className={cn("w-full flex items-center justify-between px-4 py-3 hover:bg-secondary transition-colors text-left", i > 0 && "border-t border-border")}>
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-foreground">{item.label}</span>
                  </div>
                  {item.toggle ? <Switch checked={theme === "dark"} onCheckedChange={toggle} /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                </button>
              ))}
            </div>
          </div>
        ))}

        <button onClick={handleLogout} className="w-full py-3 bg-destructive/10 text-destructive font-medium rounded-card flex items-center justify-center gap-2 hover:bg-destructive/20 transition-colors">
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </AppLayout>
  );
};

export default Settings;
