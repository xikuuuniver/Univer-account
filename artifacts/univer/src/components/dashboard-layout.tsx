import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLogoutUser } from "@workspace/api-client-react";
import { 
  Home, 
  MessageSquare, 
  Grid, 
  Rocket, 
  Bell, 
  Settings, 
  LogOut,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface DashboardLayoutProps {
  children: React.ReactNode;
  breadcrumbs: { label: string; href?: string }[];
  title: string;
  subtitle?: string;
}

export function DashboardLayout({ children, breadcrumbs, title, subtitle }: DashboardLayoutProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const logoutMutation = useLogoutUser();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        logout();
      }
    });
  };

  const navItems = [
    { icon: Home, href: "/dashboard", label: "Home" },
    { icon: MessageSquare, href: "/dashboard/messages", label: "Messages" },
    { icon: Grid, href: "/dashboard/linked-apps", label: "Apps" },
    { icon: Rocket, href: "/dashboard/rocket", label: "Rocket" },
    { icon: Bell, href: "/dashboard/notifications", label: "Notifications" },
    { icon: Settings, href: "/dashboard/personal-info", label: "Settings", isActive: location.includes("/dashboard") && location !== "/dashboard" },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <div className="w-20 md:w-24 border-r border-border flex flex-col items-center py-8 gap-8 bg-card shrink-0">
        <div className="w-10 h-10 bg-primary/20 text-primary font-bold flex items-center justify-center rounded-xl mb-4">
          U
        </div>
        
        <nav className="flex flex-col gap-6 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.isActive !== undefined ? item.isActive : location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div 
                  className={cn(
                    "p-3 rounded-xl cursor-pointer transition-colors",
                    active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"
                  )}
                  title={item.label}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  <Icon className="w-6 h-6" strokeWidth={active ? 2.5 : 2} />
                </div>
              </Link>
            );
          })}
        </nav>

        <button 
          onClick={handleLogout}
          className="p-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors mt-auto"
          title="Logout"
          data-testid="nav-logout"
        >
          <LogOut className="w-6 h-6" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 border-b border-border flex items-center px-8 justify-between bg-card">
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.map((bc, idx) => (
                <React.Fragment key={bc.label}>
                  <BreadcrumbItem>
                    {bc.href ? (
                      <BreadcrumbLink asChild>
                        <Link href={bc.href}>{bc.label}</Link>
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>{bc.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                  {idx < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-muted-foreground hover:bg-muted rounded-full">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full"></span>
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-muted-foreground">@{user?.username}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border-2 border-background shadow-sm">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-primary font-medium">{user?.firstName?.[0]}</span>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-auto p-8 lg:p-12">
          <div className="max-w-4xl mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
              {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
            </div>
            
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
