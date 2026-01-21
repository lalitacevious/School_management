import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStudents } from "@/hooks/use-students";
import { useAddMark } from "@/hooks/use-academic";

export default function MarksPage() {
  const { data: students } = useStudents();
  const addMark = useAddMark();
  
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [formData, setFormData] = useState({
    subject: "",
    score: "",
    total: "",
    gradingPeriod: "Term 1"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    addMark.mutate({
      studentId: parseInt(selectedStudentId),
      subject: formData.subject,
      score: parseInt(formData.score),
      total: parseInt(formData.total),
      gradingPeriod: formData.gradingPeriod
    });

    setFormData({ subject: "", score: "", total: "", gradingPeriod: "Term 1" });
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <PageHeader title="Enter Marks" description="Record exam results for students." />

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Select Student</Label>
              <Select onValueChange={setSelectedStudentId} value={selectedStudentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Search student..." />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {students?.map(s => (
                    <SelectItem key={s.id} value={s.id.toString()}>
                      {s.user.name} (Roll: {s.rollNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input 
                  placeholder="e.g. Mathematics"
                  value={formData.subject}
                  onChange={e => setFormData({...formData, subject: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Grading Period</Label>
                <Select 
                  value={formData.gradingPeriod} 
                  onValueChange={v => setFormData({...formData, gradingPeriod: v})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Term 1">Term 1</SelectItem>
                    <SelectItem value="Term 2">Term 2</SelectItem>
                    <SelectItem value="Final">Final</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Score</Label>
                <Input 
                  type="number" 
                  placeholder="Obtained marks"
                  value={formData.score}
                  onChange={e => setFormData({...formData, score: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Total Marks</Label>
                <Input 
                  type="number" 
                  placeholder="Total marks"
                  value={formData.total}
                  onChange={e => setFormData({...formData, total: e.target.value})}
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={addMark.isPending}>
              {addMark.isPending ? "Saving..." : "Save Marks"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
