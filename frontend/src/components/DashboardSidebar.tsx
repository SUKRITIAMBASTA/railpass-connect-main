"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Ticket, XCircle, LayoutDashboard, ChevronLeft, ChevronRight, CalendarDays, User, LogOut, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const menuItems = [
  {
    title: "Upcoming Journeys",
    href: "/dashboard/upcoming",
    icon: CalendarDays,
    color: "text-amber-500",
  },
  {
    title: "My Bookings",
    href: "/dashboard/bookings",
    icon: Ticket,
    color: "text-emerald-500",
  },
  {
    title: "Cancelled",
    href: "/dashboard/cancelled",
    icon: XCircle,
    color: "text-rose-500",
  },
  {
    title: "Profile",
    href: "/dashboard/profile",
    icon: User,
    color: "text-purple-500",
  },
];

const adminItems = [
  {
    title: "Manage Trains",
    href: "/dashboard/admin",
    icon: ShieldCheck,
    color: "text-rose-400",
  },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut, role } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    signOut();
    router.replace("/");
  };

  return (
    <div 
      className={cn(
        "relative h-[calc(100vh-4rem)] border-r border-white/10 glass-dark transition-all duration-300 ease-in-out",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="flex flex-col h-full py-6">
        <div className="flex flex-col space-y-2 px-3">
          {role !== "admin" && menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-primary/10 text-primary shadow-sm" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                <item.icon className={cn("h-5 w-5 shrink-0", collapsed ? "mx-auto" : "mr-3", isActive ? "text-primary" : item.color)} />
                {!collapsed && (
                  <span className="truncate">{item.title}</span>
                )}
                {!collapsed && isActive && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                )}
              </Link>
            );
          })}
        </div>

        {role === "admin" && (
          <div className="mt-8 flex flex-col space-y-2 px-3">
            <div className={cn("px-3 mb-2", collapsed ? "hidden" : "block")}>
              <h2 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Admin Suite</h2>
            </div>
            {adminItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-center rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200",
                    isActive 
                      ? "bg-primary/20 text-primary shadow-sm" 
                      : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("h-5 w-5 shrink-0", collapsed ? "mx-auto" : "mr-3", isActive ? "text-primary" : item.color)} />
                  {!collapsed && <span className="truncate">{item.title}</span>}
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-auto px-3 space-y-2">
          <Button
            variant="ghost"
            onClick={handleLogout}
            className={cn(
              "w-full rounded-xl justify-start px-3 py-6 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200",
              collapsed && "justify-center"
            )}
          >
            <LogOut className={cn("h-5 w-5", collapsed ? "m-0" : "mr-3")} />
            {!collapsed && <span className="font-bold uppercase tracking-widest text-xs">Sign Out</span>}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="w-full rounded-xl h-10 hover:bg-white/5 text-muted-foreground/40"
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
