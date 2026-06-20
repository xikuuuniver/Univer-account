import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/components/protected-route";

// Pages
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import PersonalInfo from "@/pages/personal-info";
import Security from "@/pages/security";
import Privacy from "@/pages/privacy";
import LinkedApps from "@/pages/linked-apps";
import Profile from "@/pages/profile";
import Activity from "@/pages/activity";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedDashboardRoutes() {
  return (
    <ProtectedRoute>
      <Switch>
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/dashboard/personal-info" component={PersonalInfo} />
        <Route path="/dashboard/security" component={Security} />
        <Route path="/dashboard/privacy" component={Privacy} />
        <Route path="/dashboard/linked-apps" component={LinkedApps} />
        <Route path="/dashboard/profile" component={Profile} />
        <Route path="/dashboard/activity" component={Activity} />
        <Route component={NotFound} />
      </Switch>
    </ProtectedRoute>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <Redirect to="/login" />
      </Route>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard/*" component={ProtectedDashboardRoutes} />
      <Route path="/dashboard" component={ProtectedDashboardRoutes} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
