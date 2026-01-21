import { db } from "./db";
import * as schema from "@shared/schema";
import { eq, and } from "drizzle-orm";

import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // Users
  getUser(id: number): Promise<schema.User | undefined>;
  getUserByUsername(username: string): Promise<schema.User | undefined>;
  createUser(user: schema.InsertUser): Promise<schema.User>;

  sessionStore: session.Store;


  // Students
  getStudents(): Promise<(schema.Student & { user: schema.User })[]>;
  getStudent(id: number): Promise<(schema.Student & { user: schema.User }) | undefined>;
  createStudent(student: schema.InsertStudent): Promise<schema.Student>;
  updateStudent(id: number, student: Partial<schema.InsertStudent>): Promise<schema.Student | undefined>;
  deleteStudent(id: number): Promise<void>;

  // Teachers
  getTeachers(): Promise<(schema.Teacher & { user: schema.User })[]>;
  createTeacher(teacher: schema.InsertTeacher): Promise<schema.Teacher>;

  // Attendance
  markAttendance(attendance: schema.InsertAttendance): Promise<schema.Attendance>;
  getAttendanceByStudent(studentId: number): Promise<schema.Attendance[]>;

  // Marks
  addMark(mark: schema.InsertMark): Promise<schema.Mark>;
  getMarksByStudent(studentId: number): Promise<schema.Mark[]>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
  }

  async getUser(id: number): Promise<schema.User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<schema.User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.username, username));
    return user;
  }

  async createUser(user: schema.InsertUser): Promise<schema.User> {
    const [newUser] = await db.insert(schema.users).values(user).returning();
    return newUser;
  }

  async getStudents(): Promise<(schema.Student & { user: schema.User })[]> {
    const result = await db.select({
      student: schema.students,
      user: schema.users
    })
    .from(schema.students)
    .innerJoin(schema.users, eq(schema.students.userId, schema.users.id));
    
    return result.map(row => ({ ...row.student, user: row.user }));
  }

  async getStudent(id: number): Promise<(schema.Student & { user: schema.User }) | undefined> {
    const [result] = await db.select({
      student: schema.students,
      user: schema.users
    })
    .from(schema.students)
    .innerJoin(schema.users, eq(schema.students.userId, schema.users.id))
    .where(eq(schema.students.id, id));

    if (!result) return undefined;
    return { ...result.student, user: result.user };
  }

  async createStudent(student: schema.InsertStudent): Promise<schema.Student> {
    const [newStudent] = await db.insert(schema.students).values(student).returning();
    return newStudent;
  }

  async updateStudent(id: number, updates: Partial<schema.InsertStudent>): Promise<schema.Student | undefined> {
    const [updated] = await db.update(schema.students)
      .set(updates)
      .where(eq(schema.students.id, id))
      .returning();
    return updated;
  }

  async deleteStudent(id: number): Promise<void> {
    await db.delete(schema.students).where(eq(schema.students.id, id));
  }

  async getTeachers(): Promise<(schema.Teacher & { user: schema.User })[]> {
    const result = await db.select({
      teacher: schema.teachers,
      user: schema.users
    })
    .from(schema.teachers)
    .innerJoin(schema.users, eq(schema.teachers.userId, schema.users.id));

    return result.map(row => ({ ...row.teacher, user: row.user }));
  }

  async createTeacher(teacher: schema.InsertTeacher): Promise<schema.Teacher> {
    const [newTeacher] = await db.insert(schema.teachers).values(teacher).returning();
    return newTeacher;
  }

  async markAttendance(attendance: schema.InsertAttendance): Promise<schema.Attendance> {
    const [newAttendance] = await db.insert(schema.attendance).values(attendance).returning();
    return newAttendance;
  }

  async getAttendanceByStudent(studentId: number): Promise<schema.Attendance[]> {
    return db.select().from(schema.attendance).where(eq(schema.attendance.studentId, studentId));
  }

  async addMark(mark: schema.InsertMark): Promise<schema.Mark> {
    const [newMark] = await db.insert(schema.marks).values(mark).returning();
    return newMark;
  }

  async getMarksByStudent(studentId: number): Promise<schema.Mark[]> {
    return db.select().from(schema.marks).where(eq(schema.marks.studentId, studentId));
  }
}

export const storage = new DatabaseStorage();
