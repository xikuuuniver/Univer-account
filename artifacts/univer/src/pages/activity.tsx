import React from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useGetActivityLog } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Monitor, MapPin, Wifi, Clock } from "lucide-react";

function timeAgo(isoDate: string): string {
  const now = new Date();
  const then = new Date(isoDate);
  const diff = Math.floor((now.getTime() - then.getTime()) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return then.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const ACTION_COLORS: Record<string, string> = {
  "Signed in": "bg-blue-100 text-blue-700",
  "Account created": "bg-green-100 text-green-700",
  "Password changed": "bg-amber-100 text-amber-700",
  "Personal information updated": "bg-purple-100 text-purple-700",
  "Security settings updated": "bg-red-100 text-red-700",
  "Profile updated": "bg-indigo-100 text-indigo-700",
};

export default function Activity() {
  const { data, isLoading } = useGetActivityLog();

  return (
    <DashboardLayout
      title="My Activity"
      subtitle="A complete log of actions taken on your Univer account — including device and location details."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "My Activity" },
      ]}
    >
      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))
        ) : !data?.items || data.items.length === 0 ? (
          <div className="text-center py-16 bg-white/50 rounded-xl border border-dashed border-border">
            <Clock className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
            <p className="text-muted-foreground">No activity recorded yet.</p>
          </div>
        ) : (
          data.items.map((item) => {
            const colorClass = ACTION_COLORS[item.action] ?? "bg-zinc-100 text-zinc-700";
            return (
              <Card key={item.id} className="bg-white/60 border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${colorClass}`}>
                          {item.action}
                        </span>
                        {item.detail && (
                          <span className="text-sm text-muted-foreground">{item.detail}</span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                        {item.deviceName && (
                          <span className="flex items-center gap-1.5">
                            <Monitor className="w-3.5 h-3.5 shrink-0" />
                            {item.deviceName}
                          </span>
                        )}
                        {item.ipAddress && (
                          <span className="flex items-center gap-1.5">
                            <Wifi className="w-3.5 h-3.5 shrink-0" />
                            {item.ipAddress}
                          </span>
                        )}
                        {item.location && (
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            {item.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-medium text-muted-foreground">{timeAgo(item.timestamp)}</p>
                      <p className="text-xs text-muted-foreground/60 mt-0.5">
                        {new Date(item.timestamp).toLocaleDateString("en-US", {
                          month: "short", day: "numeric", year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </DashboardLayout>
  );
}
