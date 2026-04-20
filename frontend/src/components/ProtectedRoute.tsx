"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

type ProtectedRouteProps = {
  children: React.ReactNode;
  requiredRole?: "admin" | "customer";
};

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        console.log("ProtectedRoute: No user found, redirecting to login");
        router.push("/login");
      } else if (requiredRole && role !== requiredRole && role !== "admin") {
        console.log(`ProtectedRoute: Role mismatch. Required: ${requiredRole}, Found: ${role}. Redirecting to home`);
        router.push("/");
      }
    }
  }, [user, role, loading, requiredRole, router]);

  const isAuthorized = !requiredRole || role === requiredRole || role === "admin";

  // If loading, ALWAYS show spinner
  // If not loading and unauthorized, show spinner while redirecting
  if (loading || !user || !isAuthorized) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-background/50 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent shadow-lg shadow-primary/20" />
          <p className="text-sm font-medium text-muted-foreground animate-pulse">Verifying Access...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
