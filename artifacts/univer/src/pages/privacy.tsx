import React from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldOff } from "lucide-react";

export default function Privacy() {
  return (
    <DashboardLayout
      title="Data & Privacy"
      subtitle="Control how your information is used and who can see it."
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Data & Privacy" },
      ]}
    >
      <Card className="bg-white/50 border-border/50 shadow-sm">
        <CardContent className="py-20 flex flex-col items-center justify-center text-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
            <ShieldOff className="w-8 h-8 text-muted-foreground" />
          </div>
          <div className="space-y-2 max-w-sm">
            <h2 className="text-xl font-semibold text-foreground">Not Available</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              The Data &amp; Privacy section is currently under development and will be available in a future update. Check back soon.
            </p>
          </div>
          <span className="text-xs font-medium text-muted-foreground/60 uppercase tracking-widest border border-border rounded-full px-4 py-1">
            Coming Soon
          </span>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
