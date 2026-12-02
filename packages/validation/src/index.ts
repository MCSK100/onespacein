import { z } from "zod";

export const organizationCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80)
});

export const employeeCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email().optional(),
  employeeCode: z.string().trim().min(1).max(40),
  departmentId: z.string().uuid().optional(),
  designationId: z.string().uuid().optional(),
  reportingManagerId: z.string().uuid().optional(),
  employmentType: z.enum(["full_time", "part_time", "contract", "intern"]).default("full_time")
});
