import { z } from 'zod';

const IssueUserSchema = z.object({
  login: z.string(),
  id: z.number(),
});

export const IssueSchema = z.object({
  id: z.number(),
  number: z.number(),
  title: z.string(),
  body: z.string().nullable(),
  state: z.enum(['open', 'closed']),
  user: IssueUserSchema.nullable(),
  html_url: z.string().url(),
  created_at: z.string().datetime({ offset: true }),
  updated_at: z.string().datetime({ offset: true }),
  closed_at: z.string().datetime({ offset: true }).nullable(),
});

export type Issue = z.infer<typeof IssueSchema>;

export const CommentSchema = z.object({
  id: z.number(),
  body: z.string(),
  user: IssueUserSchema.nullable(),
  html_url: z.string().url(),
  created_at: z.string().datetime({ offset: true }),
  updated_at: z.string().datetime({ offset: true }),
});

export type Comment = z.infer<typeof CommentSchema>;
