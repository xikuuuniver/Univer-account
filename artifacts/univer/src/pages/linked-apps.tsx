import React from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useGetLinkedApps, useUnlinkApp } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Globe, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const TRUSTED_APPS = [
  {
    key: "wallet",
    name: "Univer Wallet",
    description: "Manage payments, transactions, and your digital balance across the Univer ecosystem.",
    icon: "💳",
    permissions: "Payments, Balance, History",
  },
  {
    key: "quickride",
    name: "QuickRide",
    description: "Book rides and deliveries seamlessly using your Univer account.",
    icon: "🚗",
    permissions: "Location, Profile, Bookings",
  },
  {
    key: "clouddrive",
    name: "CloudDrive",
    description: "Store, sync, and share files across all your devices securely.",
    icon: "☁️",
    permissions: "Files, Storage, Sharing",
  },
  {
    key: "cloudy",
    name: "Cloudy",
    description: "Collaborative workspace for teams — notes, boards, and projects.",
    icon: "🌤️",
    permissions: "Profile, Workspaces, Notifications",
  },
];

export default function LinkedApps() {
  const { data: apps, isLoading, refetch } = useGetLinkedApps();
  const unlinkApp = useUnlinkApp();
  const { toast } = useToast();

  const handleUnlink = (id: number, name: string) => {
    unlinkApp.mutate({ id }, {
      onSuccess: () => {
        toast({ title: `${name} unlinked successfully` });
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to unlink app", variant: "destructive" });
      },
    });
  };

  const thirdPartyApps = apps?.filter((a) =>
    !["Google", "GitHub"].includes(a.appName) &&
    !TRUSTED_APPS.some((t) => t.name === a.appName)
  ) ?? [];

  const knownThirdParty = apps?.filter((a) =>
    ["Google", "GitHub"].includes(a.appName)
  ) ?? [];

  const combinedThirdParty = [...knownThirdParty, ...thirdPartyApps];

  return (
    <DashboardLayout
      title="Linked Apps"
      subtitle="Manage applications connected to your Univer account."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Linked Apps" },
      ]}
    >
      <div className="space-y-8">
        {/* Trusted Apps */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-semibold">Trusted Apps</h2>
          </div>
          <p className="text-sm text-muted-foreground -mt-2">
            Official Univer platform apps with full account integration and verified security.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TRUSTED_APPS.map((app) => (
              <Card key={app.key} className="bg-white/70 border-green-100 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center text-2xl shrink-0">
                      {app.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">{app.name}</h3>
                        <span className="text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">Trusted</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{app.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {app.permissions.split(", ").map((p) => (
                          <span key={p} className="px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded-full">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Third-party Apps */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold">Third-party Apps</h2>
          </div>
          <p className="text-sm text-muted-foreground -mt-2">
            External applications you've connected to your account. Review and remove any you no longer use.
          </p>

          <Card className="bg-amber-50/50 border-amber-200 shadow-sm">
            <CardContent className="p-4 flex items-start gap-3 text-amber-800">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium mb-1">Be careful what you link</p>
                <p>Connected apps can access the information specified in their permissions. Regularly review and remove apps you no longer use.</p>
              </div>
            </CardContent>
          </Card>

          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : combinedThirdParty.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {combinedThirdParty.map((app) => (
                <Card key={app.id} className="bg-white/50 border-border/50 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center border border-border">
                          <Globe className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">{app.appName}</h3>
                          <p className="text-xs text-muted-foreground mt-1">
                            Connected {new Date(app.connectedAt).toLocaleDateString()}
                          </p>
                          {app.permissions && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {app.permissions.split(",").map((p) => (
                                <span key={p} className="px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded-full">
                                  {p.trim()}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                            Unlink
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Unlink {app.appName}?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will revoke the app's access to your Univer account. Some features in {app.appName} may stop working.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleUnlink(app.id, app.appName)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Unlink App
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-4 bg-white/50 rounded-xl border border-dashed border-border">
              <Globe className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
              <h3 className="text-base font-medium text-foreground mb-1">No third-party apps</h3>
              <p className="text-sm text-muted-foreground">You haven't connected any external applications yet.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
