"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function DashboardRootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/search");
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="gradient-primary rounded-full p-4 animate-bounce shadow-lg shadow-primary/20">
        <Loader2 className="h-8 w-8 text-primary-foreground animate-spin" />
      </div>
      <p className="text-muted-foreground animate-pulse font-medium">Loading your dashboard...</p>
    </div>
  );
}
