import { z } from 'zod';
import { insertUserSchema, insertStudentSchema, insertTeacherSchema, insertAttendanceSchema, insertMarkSchema } from './schema';
import * as schema from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login',
      input: z.object({
        username: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<schema.User>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout',
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/user',
      responses: {
        200: z.custom<schema.User>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  students: {
    list: {
      method: 'GET' as const,
      path: '/api/students',
      responses: {
        200: z.array(z.custom<schema.Student & { user: schema.User }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/students/:id',
      responses: {
        200: z.custom<schema.Student & { user: schema.User; marks: schema.Mark[]; attendance: schema.Attendance[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/students',
      input: insertStudentSchema.extend({
        username: z.string(),
        password: z.string(),
        name: z.string()
      }),
      responses: {
        201: z.custom<schema.Student>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/students/:id',
      input: insertStudentSchema.partial(),
      responses: {
        200: z.custom<schema.Student>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/students/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  teachers: {
    list: {
      method: 'GET' as const,
      path: '/api/teachers',
      responses: {
        200: z.array(z.custom<schema.Teacher & { user: schema.User }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/teachers',
      input: insertTeacherSchema.extend({
        username: z.string(),
        password: z.string(),
        name: z.string()
      }),
      responses: {
        201: z.custom<schema.Teacher>(),
        400: errorSchemas.validation,
      },
    },
  },
  attendance: {
    mark: {
      method: 'POST' as const,
      path: '/api/attendance',
      input: insertAttendanceSchema,
      responses: {
        201: z.custom<schema.Attendance>(),
        400: errorSchemas.validation,
      },
    },
    getByStudent: {
      method: 'GET' as const,
      path: '/api/students/:id/attendance',
      responses: {
        200: z.array(z.custom<schema.Attendance>()),
      },
    },
  },
  marks: {
    add: {
      method: 'POST' as const,
      path: '/api/marks',
      input: insertMarkSchema,
      responses: {
        201: z.custom<schema.Mark>(),
        400: errorSchemas.validation,
      },
    },
    getByStudent: {
      method: 'GET' as const,
      path: '/api/students/:id/marks',
      responses: {
        200: z.array(z.custom<schema.Mark>()),
      },
    },
  },
  ai: {
    getSuggestions: {
      method: 'POST' as const,
      path: '/api/students/:id/suggestions',
      responses: {
        200: z.object({
          suggestion: z.string(),
          performanceAnalysis: z.string(), // Rule-based text
        }),
        404: errorSchemas.notFound,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
