import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import NotFound from "@/pages/not-found";
import { useAuth } from "@/hooks/use-auth";

// Auth
import Login from "@/pages/Login";

// Admin
import AdminDashboard from "@/pages/admin/Dashboard";
import ManageStudents from "@/pages/admin/ManageStudents";
import ManageTeachers from "@/pages/admin/ManageTeachers";

// Teacher
import TeacherDashboard from "@/pages/teacher/Dashboard";
import AttendancePage from "@/pages/teacher/Attendance";
import MarksPage from "@/pages/teacher/Marks";

// Student
import StudentDashboard from "@/pages/student/Dashboard";
import AiInsight from "@/pages/student/AiInsight";

// Simple wrapper to protect routes based on role
function ProtectedRoute({ component: Component, allowedRoles }: { component: React.ComponentType, allowedRoles: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return null; // Layout handles loading spinner

  if (!user) return <Redirect to="/login" />;
  
  if (!allowedRoles.includes(user.role)) {
    return <Redirect to="/" />; // Or unauthorized page
  }

  return <Component />;
}

function Router() {
  return (
    <Layout>
      <Switch>
        {/* Public */}
        <Route path="/login" component={Login} />
        
        {/* Admin Routes */}
        <Route path="/admin">
          <ProtectedRoute component={AdminDashboard} allowedRoles={['admin']} />
        </Route>
        <Route path="/admin/students">
          <ProtectedRoute component={ManageStudents} allowedRoles={['admin']} />
        </Route>
        <Route path="/admin/teachers">
          <ProtectedRoute component={ManageTeachers} allowedRoles={['admin']} />
        </Route>

        {/* Teacher Routes */}
        <Route path="/teacher">
          <ProtectedRoute component={TeacherDashboard} allowedRoles={['teacher']} />
        </Route>
        <Route path="/teacher/attendance">
          <ProtectedRoute component={AttendancePage} allowedRoles={['teacher']} />
        </Route>
        <Route path="/teacher/marks">
          <ProtectedRoute component={MarksPage} allowedRoles={['teacher']} />
        </Route>

        {/* Student Routes */}
        <Route path="/student">
          <ProtectedRoute component={StudentDashboard} allowedRoles={['student']} />
        </Route>
        <Route path="/student/ai-insight">
          <ProtectedRoute component={AiInsight} allowedRoles={['student']} />
        </Route>
        
        {/* Root Redirect Logic */}
        <Route path="/">
          {() => {
             const { user, isLoading } = useAuth();
             if (isLoading) return null;
             if (!user) return <Redirect to="/login" />;
             if (user.role === 'admin') return <Redirect to="/admin" />;
             if (user.role === 'teacher') return <Redirect to="/teacher" />;
             if (user.role === 'student') return <Redirect to="/student" />;
             return <Redirect to="/login" />;
          }}
        </Route>

        {/* Fallback */}
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
