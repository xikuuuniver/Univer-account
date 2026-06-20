import React, { useState } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useGetSecuritySettings, useUpdateSecuritySettings, useChangePassword } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, KeyRound, Phone, Mail, Hash, Fingerprint, AlertCircle } from "lucide-react";

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const recoverySchema = z.object({
  recoveryEmail: z.string().email("Must be a valid email").optional().or(z.literal("")),
  recoveryPhone: z.string().optional().or(z.literal("")),
});

export default function Security() {
  const { data: settings, isLoading, refetch } = useGetSecuritySettings();
  const updateSettings = useUpdateSecuritySettings();
  const changePassword = useChangePassword();
  const { toast } = useToast();
  const [generatingCodes, setGeneratingCodes] = useState(false);

  const form = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const recoveryForm = useForm<z.infer<typeof recoverySchema>>({
    resolver: zodResolver(recoverySchema),
    defaultValues: { recoveryEmail: "", recoveryPhone: "" },
  });

  React.useEffect(() => {
    if (settings) {
      recoveryForm.reset({
        recoveryEmail: settings.recoveryEmail ?? "",
        recoveryPhone: settings.recoveryPhone ?? "",
      });
    }
  }, [settings, recoveryForm]);

  const onPasswordSubmit = (values: z.infer<typeof passwordSchema>) => {
    changePassword.mutate({ data: { currentPassword: values.currentPassword, newPassword: values.newPassword } }, {
      onSuccess: () => {
        toast({ title: "Password updated successfully" });
        form.reset();
      },
      onError: (error) => {
        toast({ title: "Failed to update password", description: (error as any).error, variant: "destructive" });
      },
    });
  };

  const onRecoverySubmit = (values: z.infer<typeof recoverySchema>) => {
    updateSettings.mutate({ data: { recoveryEmail: values.recoveryEmail || null, recoveryPhone: values.recoveryPhone || null } }, {
      onSuccess: () => {
        toast({ title: "Recovery options saved" });
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to save recovery options", variant: "destructive" });
      },
    });
  };

  const handleToggle = (key: "twoFactorEnabled" | "loginNotifications", value: boolean) => {
    updateSettings.mutate({ data: { [key]: value } }, {
      onSuccess: () => {
        toast({ title: "Settings updated" });
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to update settings", variant: "destructive" });
      },
    });
  };

  const handleGenerateBackupCodes = () => {
    setGeneratingCodes(true);
    setTimeout(() => {
      updateSettings.mutate({ data: { backupCodesGenerated: true } }, {
        onSuccess: () => {
          toast({ title: "Backup codes generated", description: "Store them in a safe place." });
          refetch();
        },
        onError: () => {
          toast({ title: "Failed to generate codes", variant: "destructive" });
        },
        onSettled: () => setGeneratingCodes(false),
      });
    }, 800);
  };

  return (
    <DashboardLayout
      title="Security & Sign-in"
      subtitle="Manage your password, two-step verification, and account recovery options."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Security & Sign-in" },
      ]}
    >
      <div className="space-y-8">

        {/* Password */}
        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="w-5 h-5" /> Password Management
            </CardTitle>
            <CardDescription>We recommend changing your password every few months to keep your account secure.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onPasswordSubmit)} className="space-y-5 max-w-xl">
                <FormField control={form.control} name="currentPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Password</FormLabel>
                    <FormControl><Input type="password" {...field} className="bg-white" autoComplete="current-password" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="newPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl><Input type="password" {...field} className="bg-white" autoComplete="new-password" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="confirmPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm New Password</FormLabel>
                    <FormControl><Input type="password" {...field} className="bg-white" autoComplete="new-password" /></FormControl>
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

        {/* Two-step verification & Notifications */}
        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" /> Two-Step Verification
            </CardTitle>
            <CardDescription>Add extra layers of protection to your account.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-5">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <div className="space-y-0.5">
                    <Label className="text-base font-medium">Two-Factor Authentication (2FA)</Label>
                    <p className="text-sm text-muted-foreground">Require a code from your authenticator app at sign-in.</p>
                  </div>
                  <Switch
                    checked={settings?.twoFactorEnabled ?? false}
                    onCheckedChange={(v) => handleToggle("twoFactorEnabled", v)}
                    disabled={updateSettings.isPending}
                  />
                </div>

                <div className="flex items-center justify-between py-3 border-b border-border">
                  <div className="space-y-0.5">
                    <Label className="text-base font-medium">Login Notifications</Label>
                    <p className="text-sm text-muted-foreground">Get notified when someone logs in from a new device.</p>
                  </div>
                  <Switch
                    checked={settings?.loginNotifications ?? false}
                    onCheckedChange={(v) => handleToggle("loginNotifications", v)}
                    disabled={updateSettings.isPending}
                  />
                </div>

                {/* Passkeys — UI only, informational */}
                <div className="flex items-center justify-between py-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Label className="text-base font-medium">Passkeys &amp; Security Keys</Label>
                      <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Sign in without a password using your device biometrics or a hardware key.</p>
                  </div>
                  <Fingerprint className="w-6 h-6 text-muted-foreground/40" />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recovery Options */}
        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" /> Account Recovery
            </CardTitle>
            <CardDescription>Set up ways to recover your account if you lose access.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <Form {...recoveryForm}>
                <form onSubmit={recoveryForm.handleSubmit(onRecoverySubmit)} className="space-y-5 max-w-xl">
                  <FormField control={recoveryForm.control} name="recoveryEmail" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Mail className="w-4 h-4" /> Recovery Email
                      </FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="backup@example.com" {...field} className="bg-white" />
                      </FormControl>
                      <p className="text-xs text-muted-foreground">Used to verify your identity if you forget your password.</p>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={recoveryForm.control} name="recoveryPhone" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Phone className="w-4 h-4" /> Recovery Phone
                      </FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="+1 555 000 0000" {...field} className="bg-white" />
                      </FormControl>
                      <p className="text-xs text-muted-foreground">A secondary number to receive verification codes.</p>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="submit" disabled={updateSettings.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    {updateSettings.isPending ? "Saving..." : "Save Recovery Options"}
                  </Button>
                </form>
              </Form>
            )}
          </CardContent>
        </Card>

        {/* Backup Codes */}
        <Card className="bg-white/50 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Hash className="w-5 h-5" /> Backup Codes
            </CardTitle>
            <CardDescription>
              Generate one-time backup codes to use when you can't access your primary two-factor method.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-12 w-48" />
            ) : (
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  className="bg-white"
                  onClick={handleGenerateBackupCodes}
                  disabled={generatingCodes || updateSettings.isPending}
                >
                  {generatingCodes ? "Generating..." : settings?.backupCodesGenerated ? "Regenerate Codes" : "Generate Backup Codes"}
                </Button>
                {settings?.backupCodesGenerated && (
                  <p className="text-sm text-green-600 font-medium flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Backup codes are active
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
