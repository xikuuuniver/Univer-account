import React from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useGetSecuritySettings, useUpdateSecuritySettings, useChangePassword } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
  confirmPassword: z.string()
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function Security() {
  const { data: settings, isLoading, refetch } = useGetSecuritySettings();
  const updateSettings = useUpdateSecuritySettings();
  const changePassword = useChangePassword();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onPasswordSubmit = (values: z.infer<typeof passwordSchema>) => {
    changePassword.mutate({
      data: {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword
      }
    }, {
      onSuccess: () => {
        toast({ title: "Password updated successfully" });
        form.reset();
      },
      onError: (error) => {
        toast({ title: "Failed to update password", description: (error as any).error, variant: "destructive" });
      }
    });
  };

  const handleToggle = (key: 'twoFactorEnabled' | 'loginNotifications', value: boolean) => {
    updateSettings.mutate({
      data: { [key]: value }
    }, {
      onSuccess: () => {
        toast({ title: "Settings updated" });
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to update settings", variant: "destructive" });
      }
    });
  };

  return (
    <DashboardLayout
      title="Security & Sign-in"
      subtitle="Manage your password and how you secure your account."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Security & Sign-in" },
      ]}
    >
      <div className="space-y-8">
        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>We recommend changing your password every few months.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onPasswordSubmit)} className="space-y-6 max-w-xl">
                <FormField control={form.control} name="currentPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Password</FormLabel>
                    <FormControl><Input type="password" {...field} className="bg-white" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="newPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl><Input type="password" {...field} className="bg-white" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="confirmPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm New Password</FormLabel>
                    <FormControl><Input type="password" {...field} className="bg-white" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" disabled={changePassword.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  {changePassword.isPending ? "Updating..." : "Update Password"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>Security Preferences</CardTitle>
            <CardDescription>Extra layers of security to keep your account safe.</CardDescription>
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
                  <div className="space-y-0.5">
                    <Label className="text-base">Two-Factor Authentication (2FA)</Label>
                    <p className="text-sm text-muted-foreground">Add an extra layer of security to your account.</p>
                  </div>
                  <Switch 
                    checked={settings?.twoFactorEnabled || false} 
                    onCheckedChange={(v) => handleToggle('twoFactorEnabled', v)}
                    disabled={updateSettings.isPending}
                  />
                </div>
                
                <div className="flex items-center justify-between py-2 border-t border-border">
                  <div className="space-y-0.5">
                    <Label className="text-base">Login Notifications</Label>
                    <p className="text-sm text-muted-foreground">Get notified when someone logs into your account from a new device.</p>
                  </div>
                  <Switch 
                    checked={settings?.loginNotifications || false} 
                    onCheckedChange={(v) => handleToggle('loginNotifications', v)}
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
