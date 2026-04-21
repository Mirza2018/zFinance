import { Outlet, useLocation, useParams } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Bell } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import NotificationsPanel from "@/components/NotificationsPanel";

function getPageTitle(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);

  // Remove first segment (role) and remove "dashboard"
  const filtered = segments
    .slice(1)
    .filter((segment) => segment !== "dashboard");

  // If nothing left → Overview
  if (filtered.length === 0) {
    return "Overview";
  }

  // Convert slug to readable format
  const formatSegment = (segment: string) =>
    segment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const formatted = filtered.map(formatSegment);

  // Join with breadcrumb separator
  return formatted.join(" > ");
}
const DashboardLayout = () => {
  const location = useLocation();
  // console.log(location.pathname);
  const title = getPageTitle(location.pathname);

  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showNotifs) return;
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showNotifs]);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between border-b border-border px-4 bg-card">
            <div className="flex items-center gap-3">
              <SidebarTrigger /> 
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Dashboards</span>
                <span>/</span>
                <span className="text-foreground font-medium">{title}</span>
              </div>
            </div>
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifs(!showNotifs)}
                className="relative p-2 rounded-lg hover:bg-muted transition-colors"
              >
                <Bell size={20} className="text-foreground" />
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-card" />
              </button>
              {showNotifs && (
                <NotificationsPanel onClose={() => setShowNotifs(false)} />
              )}
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;
