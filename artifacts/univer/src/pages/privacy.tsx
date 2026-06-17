import React from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useGetPrivacySettings, useUpdatePrivacySettings } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function Privacy() {
  const { data: settings, isLoading, refetch } = useGetPrivacySettings();
  const updateSettings = useUpdatePrivacySettings();
  const { toast } = useToast();

  const handleUpdate = (updates: any) => {
    updateSettings.mutate({ data: updates }, {
      onSuccess: () => {
        toast({ title: "Privacy settings updated" });
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to update settings", variant: "destructive" });
      }
    });
  };

  return (
    <DashboardLayout
      title="Data & Privacy"
      subtitle="Control how your information is used and who can see it."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Data & Privacy" },
      ]}
    >
      <div className="space-y-8">
        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>Profile Visibility</CardTitle>
            <CardDescription>Choose who can see your public profile.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : (
              <RadioGroup 
                value={settings?.profileVisibility || 'public'} 
                onValueChange={(v) => handleUpdate({ profileVisibility: v })}
                className="space-y-4"
              >
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="public" id="public" />
                  <Label htmlFor="public" className="font-normal flex flex-col cursor-pointer">
                    <span className="text-base font-medium">Public</span>
                    <span className="text-sm text-muted-foreground">Anyone can view your profile</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="private" id="private" />
                  <Label htmlFor="private" className="font-normal flex flex-col cursor-pointer">
                    <span className="text-base font-medium">Private</span>
                    <span className="text-sm text-muted-foreground">Only you can view your profile</span>
                  </Label>
                </div>
              </RadioGroup>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>Data Usage</CardTitle>
            <CardDescription>Manage how we use your data to improve Univer.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-6">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between py-2">
                  <div className="space-y-0.5 max-w-[80%]">
                    <Label className="text-base">Analytics & Telemetry</Label>
                    <p className="text-sm text-muted-foreground">Allow us to collect anonymous usage data to help improve our products and services.</p>
                  </div>
                  <Switch 
                    checked={settings?.analyticsEnabled || false} 
                    onCheckedChange={(v) => handleUpdate({ analyticsEnabled: v })}
                    disabled={updateSettings.isPending}
                  />
                </div>
                
                <div className="flex items-center justify-between py-2 border-t border-border">
                  <div className="space-y-0.5 max-w-[80%]">
                    <Label className="text-base">Data Sharing with Partners</Label>
                    <p className="text-sm text-muted-foreground">Allow sharing of non-identifiable data with trusted partners for integrations.</p>
                  </div>
                  <Switch 
                    checked={settings?.dataSharing || false} 
                    onCheckedChange={(v) => handleUpdate({ dataSharing: v })}
                    disabled={updateSettings.isPending}
                  />
                </div>

                <div className="flex items-center justify-between py-2 border-t border-border">
                  <div className="space-y-0.5 max-w-[80%]">
                    <Label className="text-base">Marketing Communications</Label>
                    <p className="text-sm text-muted-foreground">Receive emails about new features, tips, and promotional offers.</p>
                  </div>
                  <Switch 
                    checked={settings?.marketingEmails || false} 
                    onCheckedChange={(v) => handleUpdate({ marketingEmails: v })}
                    disabled={updateSettings.isPending}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
