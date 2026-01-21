import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ClipboardCheck,
  BookOpen,
  BrainCircuit,
  LogOut,
  School
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  if (!user) return null;

  const roleColors = {
    admin: "text-blue-600 dark:text-blue-400",
    teacher: "text-green-600 dark:text-green-400",
    student: "text-orange-600 dark:text-orange-400",
  };

  const links = {
    admin: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/students", label: "Manage Students", icon: GraduationCap },
      { href: "/admin/teachers", label: "Manage Teachers", icon: Users },
    ],
    teacher: [
      { href: "/teacher", label: "Dashboard", icon: LayoutDashboard },
      { href: "/teacher/attendance", label: "Attendance", icon: ClipboardCheck },
      { href: "/teacher/marks", label: "Enter Marks", icon: BookOpen },
    ],
    student: [
      { href: "/student", label: "Overview", icon: LayoutDashboard },
      { href: "/student/attendance", label: "My Attendance", icon: ClipboardCheck },
      { href: "/student/marks", label: "My Marks", icon: BookOpen },
      { href: "/student/ai-insight", label: "AI Suggestions", icon: BrainCircuit },
    ],
  };

  const currentLinks = links[user.role as keyof typeof links] || [];

  return (
    <div className="h-screen w-64 bg-card border-r border-border flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-xl bg-primary/10", roleColors[user.role as keyof typeof roleColors])}>
            <School className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-none">EduSmart</h1>
            <p className="text-xs text-muted-foreground mt-1 capitalize">{user.role} Portal</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {currentLinks.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          return (
            <Link key={link.href} href={link.href} className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group font-medium",
              isActive 
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 translate-x-1" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground hover:translate-x-1"
            )}>
              <Icon className={cn("w-5 h-5", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/50 bg-muted/30">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-semibold truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 border-red-200 dark:border-red-900/30"
          onClick={() => logout()}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
