import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useStudentSuggestions } from "@/hooks/use-students";
import { BrainCircuit, Sparkles, TrendingUp, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudents } from "@/hooks/use-students";

export default function AiInsight() {
  const { user } = useAuth();
  // Hacky: finding student ID from user list since auth/me doesn't return it
  const { data: allStudents } = useStudents();
  const studentId = allStudents?.find(s => s.user.id === user?.id)?.id;
  
  const { data: suggestions, isLoading } = useStudentSuggestions(studentId || 0);

  if (!studentId && !allStudents) return <div>Loading...</div>;

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <PageHeader 
        title="AI Academic Advisor" 
        description="Personalized insights powered by Artificial Intelligence."
      />

      {isLoading ? (
         <div className="space-y-4">
           <Skeleton className="h-48 w-full rounded-xl" />
           <Skeleton className="h-48 w-full rounded-xl" />
         </div>
      ) : suggestions ? (
        <div className="grid gap-6">
          <Card className="border-purple-200 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-900/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                <Sparkles className="w-5 h-5" /> Personalized Suggestion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg leading-relaxed">{suggestions.suggestion}</p>
            </CardContent>
          </Card>

          <Card className="border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-900/10">
             <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                <TrendingUp className="w-5 h-5" /> Performance Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg leading-relaxed whitespace-pre-line">{suggestions.performanceAnalysis}</p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed border-muted-foreground/30">
          <BrainCircuit className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No data available yet for AI analysis. Check back later.</p>
        </div>
      )}
    </div>
  );
}
