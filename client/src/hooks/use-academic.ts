import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

type MarkAttendanceData = z.infer<typeof api.attendance.mark.input>;
type AddMarkData = z.infer<typeof api.marks.add.input>;

export function useMarkAttendance() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: MarkAttendanceData) => {
      const res = await fetch(api.attendance.mark.path, {
        method: api.attendance.mark.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to mark attendance");
      return api.attendance.mark.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate relevant queries - maybe student details
      toast({ title: "Saved", description: "Attendance recorded" });
    },
    onError: (err: Error) => {
      toast({ variant: "destructive", title: "Error", description: err.message });
    },
  });
}

export function useAddMark() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: AddMarkData) => {
      const res = await fetch(api.marks.add.path, {
        method: api.marks.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to add marks");
      return api.marks.add.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      toast({ title: "Saved", description: "Marks recorded successfully" });
    },
    onError: (err: Error) => {
      toast({ variant: "destructive", title: "Error", description: err.message });
    },
  });
}

export function useStudentMarks(studentId: number) {
  return useQuery({
    queryKey: [api.marks.getByStudent.path, studentId],
    queryFn: async () => {
      const url = buildUrl(api.marks.getByStudent.path, { id: studentId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch marks");
      return api.marks.getByStudent.responses[200].parse(await res.json());
    },
    enabled: !!studentId,
  });
}
