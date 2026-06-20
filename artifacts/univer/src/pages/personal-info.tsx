import React from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useGetPersonalInfo, useUpdatePersonalInfo, useUploadAvatar } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";

const formSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phoneNumber: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  gender: z.string().optional().nullable(),
  birthday: z.string().optional().nullable(),
  language: z.string().optional().nullable(),
  timezone: z.string().optional().nullable(),
  homeAddress: z.string().optional().nullable(),
  workAddress: z.string().optional().nullable(),
  otherAddresses: z.string().optional().nullable(),
});

export default function PersonalInfo() {
  const { data: info, isLoading } = useGetPersonalInfo();
  const updateMutation = useUpdatePersonalInfo();
  const uploadAvatarMutation = useUploadAvatar();
  const { toast } = useToast();
  const { user, setUser } = useAuth();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      country: "",
      gender: "",
      birthday: "",
      language: "",
      timezone: "",
      homeAddress: "",
      workAddress: "",
      otherAddresses: "",
    },
  });

  React.useEffect(() => {
    if (info) {
      form.reset({
        firstName: info.firstName,
        lastName: info.lastName,
        email: info.email,
        phoneNumber: info.phoneNumber,
        country: info.country,
        gender: info.gender,
        birthday: info.birthday,
        language: info.language,
        timezone: info.timezone,
        homeAddress: info.homeAddress,
        workAddress: info.workAddress,
        otherAddresses: info.otherAddresses,
      });
    }
  }, [info, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    updateMutation.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Personal info updated successfully." });
        if (user) {
          setUser({
            ...user,
            firstName: values.firstName,
            lastName: values.lastName,
          });
        }
      },
      onError: () => {
        toast({ title: "Failed to update info", variant: "destructive" });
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
      title="Personal Information"
      subtitle="Manage your personal details and identity."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Personal Information" },
      ]}
    >
      <Card className="bg-white/50 border-border/50 shadow-sm">
        <CardContent className="p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-10 pb-10 border-b border-border">
            <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border-4 border-white shadow-sm shrink-0">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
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
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="firstName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl><Input {...field} className="bg-white" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="lastName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl><Input {...field} className="bg-white" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl><Input type="email" {...field} className="bg-white" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl><Input {...field} value={field.value || ''} className="bg-white" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <Select value={field.value || ""} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="bg-white">
                            <SelectValue placeholder="Select country" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="US">United States</SelectItem>
                          <SelectItem value="UK">United Kingdom</SelectItem>
                          <SelectItem value="CA">Canada</SelectItem>
                          <SelectItem value="AU">Australia</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="gender" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select value={field.value || ""} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="bg-white">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Male">Male</SelectItem>
                          <SelectItem value="Female">Female</SelectItem>
                          <SelectItem value="Non-binary">Non-binary</SelectItem>
                          <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="birthday" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Birthday</FormLabel>
                      <FormControl><Input type="date" {...field} value={field.value || ''} className="bg-white" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="language" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language</FormLabel>
                      <Select value={field.value || ""} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="bg-white">
                            <SelectValue placeholder="Select language" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="es">Spanish</SelectItem>
                          <SelectItem value="fr">French</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="space-y-6 pt-6 border-t border-border">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Address Information</h3>
                  <FormField control={form.control} name="homeAddress" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Home Address</FormLabel>
                      <FormControl><Input {...field} value={field.value || ''} className="bg-white" placeholder="123 Main St, City, Country" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="workAddress" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Work Address</FormLabel>
                      <FormControl><Input {...field} value={field.value || ''} className="bg-white" placeholder="456 Office Ave, City, Country" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="otherAddresses" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Other Addresses</FormLabel>
                      <FormControl><Input {...field} value={field.value || ''} className="bg-white" placeholder="Additional addresses (comma separated)" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="pt-6 border-t border-border flex justify-end">
                  <Button type="submit" disabled={updateMutation.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    {updateMutation.isPending ? "Saving..." : "Save Changes"}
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
