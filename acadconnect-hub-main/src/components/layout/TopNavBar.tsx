import { ArrowLeft, Bell, Search, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface TopNavBarProps {
  title?: string;
  showBack?: boolean;
  showSearch?: boolean;
  showNotifications?: boolean;
  rightElement?: React.ReactNode;
  onMenuClick?: () => void;
}

const TopNavBar = ({ title, showBack, showSearch = true, showNotifications = true, rightElement, onMenuClick }: TopNavBarProps) => {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-4 h-14 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {onMenuClick && (
          <button onClick={onMenuClick} className="lg:hidden text-foreground hover:text-accent transition-colors mr-1">
            <Menu className="w-5 h-5" />
          </button>
        )}
        {showBack && (
          <button onClick={() => navigate(-1)} className="text-foreground hover:text-accent transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        {title ? (
          <h1 className="font-bold text-lg text-foreground">{title}</h1>
        ) : (
          <span className="font-extrabold text-xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">AcadNet</span>
        )}
      </div>
      <div className="flex items-center gap-3">
        {rightElement}
        {showSearch && (
          <button onClick={() => navigate("/explore")} className="text-foreground hover:text-accent transition-colors">
            <Search className="w-5 h-5" />
          </button>
        )}
        {showNotifications && (
          <button onClick={() => navigate("/notifications")} className="relative text-foreground hover:text-accent transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground text-[9px] font-bold rounded-full flex items-center justify-center">3</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default TopNavBar;
