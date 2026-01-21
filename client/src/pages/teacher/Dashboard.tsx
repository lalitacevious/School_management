import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { ClipboardCheck, BookOpen, Clock, Users } from "lucide-react";
import { Link } from "wouter";

export default function TeacherDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <PageHeader 
        title={`Welcome, ${user?.name}`} 
        description="Manage your classes and students efficiently." 
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-xl hover:scale-[1.01] transition-transform cursor-pointer">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="w-6 h-6" /> Mark Attendance
            </CardTitle>
            <CardDescription className="text-blue-100">Record daily attendance for your classes.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/teacher/attendance">
              <Button variant="secondary" className="w-full text-blue-600 hover:text-blue-700">Go to Attendance</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-none shadow-xl hover:scale-[1.01] transition-transform cursor-pointer">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-6 h-6" /> Enter Marks
            </CardTitle>
            <CardDescription className="text-emerald-100">Update exam scores and grading.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/teacher/marks">
              <Button variant="secondary" className="w-full text-emerald-600 hover:text-emerald-700">Go to Marks</Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming Classes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-muted-foreground mt-1">Next: Math 10-A at 10:00 AM</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Students Present</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">142/150</div>
            <p className="text-xs text-green-600 mt-1 font-medium">94% Attendance Today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground mt-1">Exam papers to grade</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
