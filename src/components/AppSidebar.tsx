import {
  LayoutDashboard,
  Users,
  Hash,
  BookOpen,
  HelpCircle,
  CreditCard,
  DollarSign,
  Megaphone,
  Settings,
  LogOut,
  ChevronDown,
  User,
  Lock,
  Info,
  Shield,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import logo from "../assets/logo.svg";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useDispatch, useSelector } from "react-redux";
import { getImageUrl } from "@/redux/getBaseUrl";
import { clearAuth } from "@/redux/slices/authSlice";

const navItems = [
  { title: "Overview", url: "/dashboard/overview", icon: LayoutDashboard },
  { title: "User's", url: "/dashboard/users", icon: Users },
  { title: "Topics", url: "/dashboard/topics", icon: Hash },
  { title: "Manage Lesson", url: "/dashboard/lessons", icon: BookOpen },
  { title: "Manage Quiz", url: "/dashboard/quizzes", icon: HelpCircle },
  { title: "Subscription", url: "/dashboard/subscription", icon: CreditCard },
  { title: "Earnings", url: "/dashboard/earnings", icon: DollarSign },
  { title: "Announcements", url: "/dashboard/announcements", icon: Megaphone },
];

const settingsItems = [
  { title: "Profile", url: "/dashboard/settings/profile" },
  { title: "Change Password", url: "/dashboard/settings/change-password" },
  { title: "About Us", url: "/dashboard/settings/about-us" },
  { title: "Privacy Policy", url: "/dashboard/settings/privacy-policy" },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const dispatch = useDispatch();
  const navagate = useNavigate();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const isSettingsActive = location.pathname.startsWith("/dashboard/settings");
  const [settingsOpen, setSettingsOpen] = useState(isSettingsActive);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const userInfo = useSelector((state: any) => state.auth?.userInfo);
  const handleLogout = () => {
    dispatch(clearAuth());
    navagate("/login");
  };
  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <div
        className="p-4 cursor-pointer "
        onClick={() => navagate("/dashboard/overview")}
      >
        {/* {!collapsed && ( */}

        <div className="flex justify-center items-center">
          <img src={logo} />
        </div>
        {/* )} */}
      </div>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                      activeClassName="text-sidebar-accent-foreground font-medium border-l-4 border-primary pl-2 rounded "
                    >
                      <item.icon size={20} />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              {/* Settings with submenu */}
              <SidebarMenuItem>
                {collapsed ? (
                  <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                    <PopoverTrigger asChild>
                      <SidebarMenuButton asChild>
                        <button
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-sidebar-accent transition-colors w-full ${isSettingsActive ? "text-sidebar-accent-foreground font-medium border-l-4 rounded-s border-primary pl-2" : "text-sidebar-foreground"}`}
                        >
                          <Settings size={20} />
                        </button>
                      </SidebarMenuButton>
                    </PopoverTrigger>
                    <PopoverContent
                      side="right"
                      align="start"
                      className="w-48 p-1"
                    >
                      <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase">
                        Settings
                      </p>
                      {settingsItems.map((item) => (
                        <NavLink
                          key={item.title}
                          to={item.url}
                          end
                          onClick={() => setPopoverOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-md text-sm text-foreground hover:bg-muted transition-colors"
                          activeClassName="text-primary font-medium"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                          <span>{item.title}</span>
                        </NavLink>
                      ))}
                    </PopoverContent>
                  </Popover>
                ) : (
                  <SidebarMenuButton asChild>
                    <button
                      onClick={() => setSettingsOpen(!settingsOpen)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-sidebar-accent transition-colors w-full ${isSettingsActive ? "text-sidebar-accent-foreground font-medium border-l-4 rounded-s border-primary pl-2" : "text-sidebar-foreground"}`}
                    >
                      <Settings size={20} />
                      <span>Settings</span>
                      <ChevronDown
                        size={16}
                        className={`ml-auto transition-transform ${settingsOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
              {settingsOpen &&
                !collapsed &&
                settingsItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end
                        className="flex items-center gap-3 pl-10 pr-3 py-2 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors text-sm"
                        activeClassName="text-primary font-medium"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                        <span>{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter
        className={` border-t border-sidebar-border ${collapsed ? "p-1" : "p-4"}`}
      >
        <div className="flex items-center gap-3">
          {/* <div className="size-9 aspect-square  rounded-full bg-muted flex items-center justify-center text-sm font-semibold text-foreground">
            EA
          </div> */}

          <Avatar className="size-9">
            <AvatarImage
              src={getImageUrl(userInfo?.profileImage)}
              alt="Profile Image"
            />
            <AvatarFallback> {userInfo?.fullName?.charAt(0)}</AvatarFallback>
            {/* <AvatarBadge className="bg-green-600 dark:bg-green-800" /> */}
          </Avatar>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {userInfo?.fullName}
                </p>
                <p className="text-xs text-muted-foreground">Admin</p>
              </div>
              <p
                onClick={handleLogout}
                className="text-destructive hover:text-destructive/80 cursor-pointer"
              >
                <LogOut size={20} />
              </p>
            </>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
