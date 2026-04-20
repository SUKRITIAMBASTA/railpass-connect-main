"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Train, LogOut, LayoutDashboard, Shield } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { user, role, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = () => {
    signOut();
    router.push("/");
  };

  if (user) return null;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/20 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="rounded-lg overflow-hidden shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform bg-white">
              <img 
                src="/logo.png" 
                alt="RailPass Connect" 
                className="h-8 w-8 object-contain"
              />
            </div>
            <span className="text-xl font-bold tracking-tight text-gradient">RailPass</span>
          </Link>

          <div className="hidden lg:flex items-center gap-1 ml-8">
            <Button variant="ghost" asChild className="rounded-full h-9 text-sm font-medium hover:bg-white/5">
              <Link href="/">Trains</Link>
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              {role === "admin" ? (
                <Button variant="ghost" asChild className="rounded-full gap-2">
                  <Link href="/admin">
                    <Shield className="h-4 w-4" /> Admin
                  </Link>
                </Button>
              ) : (
                <Button variant="ghost" asChild className="rounded-full gap-2">
                  <Link href="/dashboard">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                </Button>
              )}
              <div className="h-6 w-px bg-white/20 mx-1" />
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleSignOut}
                className="rounded-full hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild className="rounded-full">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild className="rounded-full gradient-primary border-0 px-6 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                <Link href="/signup">Get Started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
