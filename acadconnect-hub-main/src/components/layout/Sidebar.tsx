import { useNavigate, useLocation } from "react-router-dom";
import { Home, Zap, Users, BookOpen, Cpu, Settings, MessageSquare, GraduationCap, User } from "lucide-react";
import { cn } from "@/lib/utils";

const Sidebar = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleNav = (path: string) => {
        navigate(path);
        onClose();
    };

    const menuItems = [
        { icon: Home, label: "Home", path: "/home" },
        { icon: Users, label: "Find People", path: "/network" },
        { icon: GraduationCap, label: "Alumni Feed", path: "/alumni" },
    ];

    const departments = [
        { label: "CSE", path: "/home?dept=CSE" },
        { label: "ECE", path: "/home?dept=ECE" },
        { label: "EEE", path: "/home?dept=EEE" },
        { label: "Civil", path: "/home?dept=Civil" },
        { label: "Mechanical", path: "/home?dept=Mechanical" },
    ];

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Content */}
            <aside className={cn(
                "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transition-transform duration-300 transform lg:translate-x-0",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex flex-col h-full">
                    <div className="p-6">
                        <span className="text-2xl font-extrabold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">AcadNet</span>
                    </div>

                    <nav className="flex-1 px-4 space-y-8 overflow-y-auto scrollbar-hide">
                        {/* Main Menu */}
                        <div className="space-y-1">
                            <p className="px-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Menu</p>
                            {menuItems.map(item => (
                                <button
                                    key={item.label}
                                    onClick={() => handleNav(item.path)}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all hover:bg-secondary",
                                        location.pathname === item.path ? "bg-primary/10 text-primary" : "text-muted-foreground"
                                    )}
                                >
                                    <item.icon className="w-5 h-5" />
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        {/* Departments */}
                        <div className="space-y-1">
                            <p className="px-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Departments</p>
                            {departments.map(dept => (
                                <button
                                    key={dept.label}
                                    onClick={() => handleNav(dept.path)}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all hover:bg-secondary",
                                        location.search.includes(dept.label) ? "bg-primary/10 text-primary" : "text-muted-foreground"
                                    )}
                                >
                                    <div className="w-5 h-5 flex items-center justify-center font-bold text-[10px] bg-secondary rounded-md">
                                        {dept.label.charAt(0)}
                                    </div>
                                    {dept.label}
                                </button>
                            ))}
                        </div>
                    </nav>

                    <div className="p-4 border-t border-border">
                        <button
                            onClick={() => handleNav("/settings")}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:bg-secondary transition-all"
                        >
                            <Settings className="w-5 h-5" />
                            Settings
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
