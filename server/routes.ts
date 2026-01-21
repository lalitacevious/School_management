import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { setupAuth } from "./auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { registerAudioRoutes } from "./replit_integrations/audio";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Integrations
  registerChatRoutes(app);
  registerImageRoutes(app);
  registerAudioRoutes(app);

  // Auth setup
  setupAuth(app);

  // Seed Data if empty
  const existingUsers = await storage.getUserByUsername("admin");
  if (!existingUsers) {
    console.log("Seeding database...");
    const adminPassword = await hashPassword("admin");
    await storage.createUser({
      username: "admin",
      password: adminPassword,
      role: "admin",
      name: "Principal Skinner"
    });

    const teacherPassword = await hashPassword("teacher");
    const teacherUser = await storage.createUser({
      username: "teacher",
      password: teacherPassword,
      role: "teacher",
      name: "Edna Krabappel"
    });
    await storage.createTeacher({
      userId: teacherUser.id,
      subject: "Mathematics"
    });

    const studentPassword = await hashPassword("student");
    const studentUser = await storage.createUser({
      username: "student",
      password: studentPassword,
      role: "student",
      name: "Bart Simpson"
    });
    await storage.createStudent({
      userId: studentUser.id,
      class: "4",
      section: "A",
      rollNumber: "101",
      attendancePercentage: "85",
      performanceStatus: "Good"
    });
    console.log("Database seeded!");
  }

  // Students
  app.get(api.students.list.path, async (req, res) => {
    // In a real app, check roles here
    const students = await storage.getStudents();
    res.json(students);
  });

  app.get(api.students.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const student = await storage.getStudent(id);
    if (!student) return res.status(404).json({ message: "Student not found" });

    const marks = await storage.getMarksByStudent(id);
    const attendance = await storage.getAttendanceByStudent(id);

    res.json({ ...student, marks, attendance });
  });

  app.post(api.students.create.path, async (req, res) => {
    try {
      const input = api.students.create.input.parse(req.body);
      
      // Create user first
      const user = await storage.createUser({
        username: input.username,
        password: input.password, // In real app, hash this!
        role: "student",
        name: input.name
      });

      const student = await storage.createStudent({
        userId: user.id,
        class: input.class,
        section: input.section,
        rollNumber: input.rollNumber,
        attendancePercentage: "0",
        performanceStatus: "Unknown"
      });

      res.status(201).json(student);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.students.update.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const input = api.students.update.input.parse(req.body);
    const updated = await storage.updateStudent(id, input);
    if (!updated) return res.status(404).json({ message: "Student not found" });
    res.json(updated);
  });

  app.delete(api.students.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteStudent(id);
    res.status(204).send();
  });

  // Teachers
  app.get(api.teachers.list.path, async (req, res) => {
    const teachers = await storage.getTeachers();
    res.json(teachers);
  });

  app.post(api.teachers.create.path, async (req, res) => {
    try {
      const input = api.teachers.create.input.parse(req.body);
      
      const user = await storage.createUser({
        username: input.username,
        password: input.password,
        role: "teacher",
        name: input.name
      });

      const teacher = await storage.createTeacher({
        userId: user.id,
        subject: input.subject
      });

      res.status(201).json(teacher);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Attendance
  app.post(api.attendance.mark.path, async (req, res) => {
    const input = api.attendance.mark.input.parse(req.body);
    const result = await storage.markAttendance(input);
    res.status(201).json(result);
  });

  app.get(api.attendance.getByStudent.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const results = await storage.getAttendanceByStudent(id);
    res.json(results);
  });

  // Marks
  app.post(api.marks.add.path, async (req, res) => {
    const input = api.marks.add.input.parse(req.body);
    const result = await storage.addMark(input);
    res.status(201).json(result);
  });

  app.get(api.marks.getByStudent.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const results = await storage.getMarksByStudent(id);
    res.json(results);
  });

  // AI
  app.post(api.ai.getSuggestions.path, async (req, res) => {
    const id = parseInt(req.params.id);
    
    // Fetch data for AI context
    const student = await storage.getStudent(id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    const marks = await storage.getMarksByStudent(id);
    const attendance = await storage.getAttendanceByStudent(id);

    // Rule-based Logic
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(a => a.present).length;
    const attendancePct = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;
    
    let avgMarks = 0;
    if (marks.length > 0) {
      avgMarks = marks.reduce((acc, m) => acc + (m.score / m.total) * 100, 0) / marks.length;
    }

    let performanceStatus = "Good Performance";
    if (attendancePct < 60) performanceStatus = "High Risk Student (Low Attendance)";
    else if (avgMarks < 40) performanceStatus = "Needs Improvement";

    const ruleBasedAnalysis = `Attendance: ${attendancePct.toFixed(1)}%, Avg Marks: ${avgMarks.toFixed(1)}%. Status: ${performanceStatus}`;

    // OpenAI Suggestion
    let aiSuggestion = "Keep up the good work!";
    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are an academic counselor. Provide brief, encouraging advice to a student based on their performance metrics." },
          { role: "user", content: `Student: ${student.user.name}. Class: ${student.class}. Attendance: ${attendancePct.toFixed(1)}%. Average Marks: ${avgMarks.toFixed(1)}%. Status: ${performanceStatus}.` }
        ],
        max_tokens: 100,
      });
      aiSuggestion = completion.choices[0].message.content || aiSuggestion;
    } catch (e) {
      console.error("OpenAI Error:", e);
      aiSuggestion = "AI service temporarily unavailable. Please focus on attending classes and reviewing your notes.";
    }

    res.json({
      performanceAnalysis: ruleBasedAnalysis,
      suggestion: aiSuggestion
    });
  });

  return httpServer;
}
