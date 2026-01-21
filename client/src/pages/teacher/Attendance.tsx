import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useStudents } from "@/hooks/use-students";
import { useMarkAttendance } from "@/hooks/use-academic";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function AttendancePage() {
  const { data: students, isLoading } = useStudents();
  const markAttendance = useMarkAttendance();
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [attendanceState, setAttendanceState] = useState<Record<number, boolean>>({});

  // Get unique classes
  const classes = Array.from(new Set(students?.map(s => s.class) || [])).sort();

  const filteredStudents = students?.filter(s => s.class === selectedClass);

  const handleCheckboxChange = (studentId: number, checked: boolean) => {
    setAttendanceState(prev => ({ ...prev, [studentId]: checked }));
  };

  const handleSubmit = async () => {
    if (!filteredStudents) return;

    // In a real app, we might batch this or have a bulk endpoint
    // For now, we'll just loop (not ideal for large datasets but works for this scope)
    const promises = filteredStudents.map(student => 
      markAttendance.mutateAsync({
        studentId: student.id,
        date: new Date().toISOString(),
        present: attendanceState[student.id] ?? false
      })
    );

    try {
      await Promise.all(promises);
      // Reset or show success
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader 
        title="Mark Attendance" 
        description={`Date: ${format(new Date(), "PPP")}`} 
      />

      <div className="flex items-center gap-4">
        <div className="w-64">
          <Select onValueChange={setSelectedClass} value={selectedClass}>
            <SelectTrigger>
              <SelectValue placeholder="Select Class" />
            </SelectTrigger>
            <SelectContent>
              {classes.map(c => (
                <SelectItem key={c} value={c}>Class {c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedClass && (
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Present</TableHead>
                    <TableHead>Roll No</TableHead>
                    <TableHead>Name</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents?.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <Checkbox 
                          checked={attendanceState[student.id] ?? false}
                          onCheckedChange={(checked) => handleCheckboxChange(student.id, checked as boolean)}
                        />
                      </TableCell>
                      <TableCell>{student.rollNumber}</TableCell>
                      <TableCell className="font-medium">{student.user.name}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {selectedClass && filteredStudents && filteredStudents.length > 0 && (
        <div className="flex justify-end">
          <Button size="lg" onClick={handleSubmit} disabled={markAttendance.isPending}>
            {markAttendance.isPending ? "Saving..." : "Submit Attendance"}
          </Button>
        </div>
      )}
    </div>
  );
}
