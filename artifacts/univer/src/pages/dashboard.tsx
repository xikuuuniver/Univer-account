import React from "react";
import { Link } from "wouter";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, LayoutGrid, Activity, User, Lock, Eye, CheckCircle2 } from "lucide-react";

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  const settingsLinks = [
    { title: "Personal Information", description: "Manage your personal details and identity.", icon: User, href: "/dashboard/personal-info", color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Security & Sign-in", description: "Password, 2FA, and login settings.", icon: Lock, href: "/dashboard/security", color: "text-red-500", bg: "bg-red-500/10" },
    { title: "Data & Privacy", description: "Control how your information is used.", icon: Eye, href: "/dashboard/privacy", color: "text-green-500", bg: "bg-green-500/10" },
    { title: "Linked Apps", description: "Manage third-party app connections.", icon: LayoutGrid, href: "/dashboard/linked-apps", color: "text-purple-500", bg: "bg-purple-500/10" },
    { title: "Public Profile", description: "Customize how you appear to others.", icon: CheckCircle2, href: "/dashboard/profile", color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  return (
    <DashboardLayout
      title="Account Settings"
      subtitle="Manage your identity, security, and preferences across the Univer ecosystem."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
      ]}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <User className="w-4 h-4" /> Profile Completion
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-2 w-full" />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-3xl font-bold">{summary?.profileCompletion}%</div>
                <Progress value={summary?.profileCompletion} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Security Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-2 w-full" />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-3xl font-bold text-green-600">{summary?.securityScore}/100</div>
                <Progress value={summary?.securityScore} className="h-2" indicatorColor="bg-green-500" />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <LayoutGrid className="w-4 h-4" /> Connected Apps
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-3xl font-bold">{summary?.linkedAppsCount}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-medium mb-4">Settings Areas</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {settingsLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Card className="h-full hover:shadow-md transition-shadow cursor-pointer border-border/50 bg-white/80 hover:bg-white">
                  <CardHeader>
                    <div className={`w-10 h-10 rounded-xl ${link.bg} ${link.color} flex items-center justify-center mb-4`}>
                      <link.icon className="w-5 h-5" />
                    </div>
                    <CardTitle className="text-lg">{link.title}</CardTitle>
                    <CardDescription>{link.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <Card className="bg-white/50 border-border/50 shadow-sm h-full">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5" /> Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {summary?.recentActivity?.map((activity) => (
                    <div key={activity.id} className="flex gap-3 relative before:absolute before:left-4 before:top-8 before:bottom-[-24px] before:w-px before:bg-border last:before:hidden">
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center z-10 shrink-0 border-2 border-card">
                        <Activity className="w-3 h-3 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{activity.action}</p>
                        {activity.detail && <p className="text-xs text-muted-foreground mt-0.5">{activity.detail}</p>}
                        <p className="text-xs text-muted-foreground/60 mt-1">
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {(!summary?.recentActivity || summary.recentActivity.length === 0) && (
                    <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
