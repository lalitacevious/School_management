import { Sidebar } from "./Sidebar";
import { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export function Layout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  // If on login page, don't show sidebar
  if (location === "/login") {
    return <>{children}</>;
  }

  // If not authenticated and not on login, redirect happens in pages or routes usually, 
  // but for layout purposes we render children (which might redirect)
  if (!user) return <>{children}</>;

  return (
    <div className="min-h-screen bg-muted/20">
      <Sidebar />
      <main className="pl-64 min-h-screen transition-all duration-300">
        <div className="max-w-7xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
