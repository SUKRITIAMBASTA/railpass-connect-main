"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SearchRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/bookings");
  }, [router]);

  return (
    <div className="flex items-center justify-center py-32">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-muted-foreground font-medium animate-pulse">Redirecting to My Bookings...</p>
      </div>
    </div>
  );
}
