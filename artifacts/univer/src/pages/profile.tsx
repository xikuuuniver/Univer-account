import React from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useGetProfile, useUpdateProfile, useUploadAvatar } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";

const profileSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").regex(/^[a-zA-Z0-9_.]+$/, "Only letters, numbers, underscores, and periods allowed"),
  bio: z.string().optional().nullable(),
  website: z.string().url("Must be a valid URL").optional().or(z.literal('')).nullable(),
  socialLinks: z.string().optional().nullable(), // For simplicity, kept as a string field
});

export default function Profile() {
  const { data: profile, isLoading, refetch } = useGetProfile();
  const updateProfile = useUpdateProfile();
  const uploadAvatarMutation = useUploadAvatar();
  const { toast } = useToast();
  const { user, setUser } = useAuth();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: "",
      bio: "",
      website: "",
      socialLinks: "",
    },
  });

  React.useEffect(() => {
    if (profile) {
      form.reset({
        username: profile.username,
        bio: profile.bio || "",
        website: profile.website || "",
        socialLinks: profile.socialLinks || "",
      });
    }
  }, [profile, form]);

  const onSubmit = (values: z.infer<typeof profileSchema>) => {
    updateProfile.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Profile updated successfully" });
        refetch();
        if (user) {
          setUser({ ...user, username: values.username });
        }
      },
      onError: (error) => {
        toast({ title: "Failed to update profile", description: (error as any).error, variant: "destructive" });
      }
    });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      uploadAvatarMutation.mutate({ data: { imageBase64: base64 } }, {
        onSuccess: (res) => {
          toast({ title: "Avatar updated successfully." });
          if (user) {
            setUser({ ...user, avatarUrl: res.avatarUrl });
          }
          refetch();
        },
        onError: () => {
          toast({ title: "Failed to upload avatar", variant: "destructive" });
        }
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <DashboardLayout
      title="Public Profile"
      subtitle="Customize how you appear to others."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Public Profile" },
      ]}
    >
      <Card className="bg-white/50 border-border/50 shadow-sm">
        <CardContent className="p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-10 pb-10 border-b border-border">
            <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border-4 border-white shadow-sm shrink-0">
              {user?.avatarUrl || profile?.avatarUrl ? (
                <img src={user?.avatarUrl || profile?.avatarUrl || ''} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl text-primary font-medium">{user?.firstName?.[0] || 'U'}</span>
              )}
            </div>
            <div className="space-y-3">
              <div>
                <h3 className="text-lg font-medium">Profile Picture</h3>
                <p className="text-sm text-muted-foreground">PNG, JPG up to 5MB. This will be displayed on your profile.</p>
              </div>
              <div className="flex gap-3">
                <div className="relative">
                  <Button variant="outline" size="sm" className="bg-white relative">
                    Upload an Image
                  </Button>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    onChange={handleAvatarUpload}
                    disabled={uploadAvatarMutation.isPending}
                  />
                </div>
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                  Delete
                </Button>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField control={form.control} name="username" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">univer.app/</span>
                      <FormControl><Input {...field} className="bg-white pl-24" /></FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="bio" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl><Textarea {...field} value={field.value || ''} className="bg-white min-h-[100px]" placeholder="Tell us a little bit about yourself" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="website" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website</FormLabel>
                      <FormControl><Input type="url" {...field} value={field.value || ''} className="bg-white" placeholder="https://example.com" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="socialLinks" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Social Links</FormLabel>
                      <FormControl><Input {...field} value={field.value || ''} className="bg-white" placeholder="Twitter, LinkedIn, etc." /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="pt-6 border-t border-border flex justify-end">
                  <Button type="submit" disabled={updateProfile.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    {updateProfile.isPending ? "Saving..." : "Save Profile"}
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
