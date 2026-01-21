import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { useAuth } from "@/hooks/use-auth";
import { useStudent } from "@/hooks/use-students";
import { BrainCircuit, BookOpen, Clock, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Loader2 } from "lucide-react";

export default function StudentDashboard() {
  const { user } = useAuth();
  
  // In a real app, user.id is the User ID, we need to find the Student ID related to it.
  // For simplicity, we assume we fetch the student profile that matches the user.
  // Since we don't have a direct "getMyStudentProfile" endpoint in the minimal spec, 
  // we'll assume a workaround or that fetching /api/students filters by user automatically in backend logic,
  // OR we fetch all and find the match (inefficient but works for this demo scope).
  
  // NOTE: Ideally backend /api/user should return studentId if role is student.
  
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <PageHeader 
        title={`Hi, ${user?.name}!`} 
        description="Here is your academic overview." 
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Attendance"
          value="92%"
          icon={Clock}
          trend="Good"
          trendUp={true}
          className="border-blue-100"
          iconClassName="bg-blue-100 text-blue-600"
        />
        <StatCard
          title="Avg. Score"
          value="85%"
          icon={Trophy}
          className="border-yellow-100"
          iconClassName="bg-yellow-100 text-yellow-600"
        />
        <Card className="bg-gradient-to-br from-purple-600 to-indigo-600 text-white border-none shadow-xl">
          <CardContent className="p-6 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BrainCircuit className="w-6 h-6" />
                <h3 className="font-bold text-lg">AI Insight</h3>
              </div>
              <p className="text-purple-100 text-sm">
                You're doing great in Math! Consider focusing more on Physics this week.
              </p>
            </div>
            <Link href="/student/ai-insight">
              <Button size="sm" variant="secondary" className="mt-4 w-full text-indigo-600">
                View Full Analysis
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Recent Marks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { subject: "Mathematics", score: "92/100", date: "2 days ago" },
                { subject: "English", score: "88/100", date: "5 days ago" },
                { subject: "Science", score: "76/100", date: "1 week ago" },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-background rounded-md">
                      <BookOpen className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{item.subject}</p>
                      <p className="text-xs text-muted-foreground">{item.date}</p>
                    </div>
                  </div>
                  <span className="font-bold text-sm">{item.score}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Placeholder for Schedule/Calendar */}
        <Card>
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
               <div className="flex gap-4 items-start pb-4 border-b border-border/50 last:border-0 last:pb-0">
                 <span className="text-sm font-bold w-16 text-muted-foreground">09:00</span>
                 <div>
                   <p className="font-medium text-sm">Mathematics</p>
                   <p className="text-xs text-muted-foreground">Room 302 • Mr. Anderson</p>
                 </div>
               </div>
               <div className="flex gap-4 items-start pb-4 border-b border-border/50 last:border-0 last:pb-0">
                 <span className="text-sm font-bold w-16 text-muted-foreground">10:30</span>
                 <div>
                   <p className="font-medium text-sm">Physics</p>
                   <p className="text-xs text-muted-foreground">Lab 2 • Mrs. Davis</p>
                 </div>
               </div>
               <div className="flex gap-4 items-start pb-4 border-b border-border/50 last:border-0 last:pb-0">
                 <span className="text-sm font-bold w-16 text-muted-foreground">12:00</span>
                 <div>
                   <p className="font-medium text-sm">Lunch Break</p>
                   <p className="text-xs text-muted-foreground">Cafeteria</p>
                 </div>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
