import React from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useGetLinkedApps, useUnlinkApp } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Globe, ShieldAlert } from "lucide-react";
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

export default function LinkedApps() {
  const { data: apps, isLoading, refetch } = useGetLinkedApps();
  const unlinkApp = useUnlinkApp();
  const { toast } = useToast();

  const handleUnlink = (id: number) => {
    unlinkApp.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "App unlinked successfully" });
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to unlink app", variant: "destructive" });
      }
    });
  };

  return (
    <DashboardLayout
      title="Linked Apps"
      subtitle="Manage third-party applications connected to your Univer account."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Linked Apps" },
      ]}
    >
      <div className="space-y-6">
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
        ) : apps && apps.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {apps.map((app) => (
              <Card key={app.id} className="bg-white/50 border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center border border-border">
                        {app.appIcon ? (
                          <img src={app.appIcon} alt={app.appName} className="w-8 h-8 rounded" />
                        ) : (
                          <Globe className="w-6 h-6 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{app.appName}</h3>
                        <p className="text-xs text-muted-foreground mt-1">Connected {new Date(app.connectedAt).toLocaleDateString()}</p>
                        {app.permissions && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {app.permissions.split(',').map(p => (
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
                          <AlertDialogAction onClick={() => handleUnlink(app.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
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
            <Globe className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-foreground mb-1">No linked apps</h3>
            <p className="text-sm text-muted-foreground">You haven't connected any third-party applications to your account yet.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
