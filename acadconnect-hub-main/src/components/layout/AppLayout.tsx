import { useState } from "react";
import TopNavBar from "./TopNavBar";
import BottomNavBar from "./BottomNavBar";
import Sidebar from "./Sidebar";

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  showSearch?: boolean;
  showNotifications?: boolean;
  showTopBar?: boolean;
  rightElement?: React.ReactNode;
}

const AppLayout = ({ children, title, showBack, showSearch, showNotifications, showTopBar = true, rightElement }: AppLayoutProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar for Desktop / Mobile Drawer */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-h-screen lg:pl-64 transition-all duration-300">
        {showTopBar && (
          <TopNavBar
            title={title}
            showBack={showBack}
            showSearch={showSearch}
            showNotifications={showNotifications}
            rightElement={rightElement}
            onMenuClick={() => setIsSidebarOpen(true)}
          />
        )}
        <main className="flex-1 pb-20">{children}</main>
        <BottomNavBar />
      </div>
    </div>
  );
};

export default AppLayout;
