import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useLoginUser } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { GeometricMosaic } from "@/components/geometric-mosaic";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { setUser } = useAuth();
  const [isPending, setIsPending] = useState(false);
  const loginMutation = useLoginUser();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    setIsPending(true);
    try {
      // Step 1: Sign in with Firebase Auth to get an ID token
      const credential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const token = await credential.user.getIdToken();

      // Step 2: Call our backend to log the activity and get full profile
      loginMutation.mutate(
        { data: { email: values.email, password: values.password } },
        {
          onSuccess: (data) => {
            setUser({
              userId: data.userId,
              email: data.email,
              username: data.username,
              firstName: data.firstName,
              lastName: data.lastName,
              avatarUrl: data.avatarUrl ?? null,
            });
            toast({ title: "Welcome back!" });
            setLocation("/dashboard");
          },
          onError: () => {
            // Profile fetch failed but Firebase auth succeeded — still navigate
            toast({ title: "Welcome back!" });
            setLocation("/dashboard");
          },
          onSettled: () => setIsPending(false),
        }
      );

      void token; // token is used via setAuthTokenGetter in use-auth
    } catch (err: unknown) {
      setIsPending(false);
      const code = (err as any)?.code ?? "";
      const message =
        code === "auth/invalid-credential" || code === "auth/wrong-password"
          ? "Invalid email or password"
          : code === "auth/user-not-found"
          ? "No account found with this email"
          : code === "auth/too-many-requests"
          ? "Too many failed attempts. Please try again later."
          : "Login failed. Please try again.";
      toast({ title: "Login failed", description: message, variant: "destructive" });
    }
  };

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col">
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Form */}
        <div className="w-full lg:w-1/2 bg-white flex flex-col justify-center px-8 sm:px-16 md:px-24 lg:px-32">
          <div className="max-w-md w-full mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Sign In</h1>
              <p className="mt-2 text-sm text-zinc-500">Welcome back to Univer. Please enter your details.</p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-zinc-700">Email Address</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="hello@univer.app"
                          {...field}
                          className="bg-zinc-50/50 border-zinc-200"
                          data-testid="input-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel className="text-zinc-700">Password</FormLabel>
                        <Link href="/forgot-password" className="text-xs font-medium text-zinc-500 hover:text-zinc-900">
                          Forgot password?
                        </Link>
                      </div>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          {...field}
                          className="bg-zinc-50/50 border-zinc-200"
                          data-testid="input-password"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-zinc-900 text-white hover:bg-zinc-800"
                  disabled={isPending}
                  data-testid="button-submit-login"
                >
                  {isPending ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </Form>

            <div className="text-center text-sm text-zinc-500">
              Don't have an account?{" "}
              <Link href="/register" className="font-medium text-zinc-900 hover:underline">
                Create account
              </Link>
            </div>
          </div>
        </div>

        {/* Right Panel - Art */}
        <div className="hidden lg:block lg:w-1/2 relative bg-zinc-950">
          <GeometricMosaic />
        </div>
      </div>

      <div className="bg-white border-t border-zinc-100 shrink-0">
        <p className="text-xs text-zinc-400 text-center py-3 select-none">
          © All rights reserved by The Univer Corporation
        </p>
      </div>
    </div>
  );
}
