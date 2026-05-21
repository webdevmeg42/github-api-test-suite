import { z } from 'zod';

const RepoOwnerSchema = z.object({
  login: z.string(),
  id: z.number(),
});

export const RepoSchema = z.object({
  id: z.number(),
  name: z.string(),
  full_name: z.string(),
  private: z.boolean(),
  owner: RepoOwnerSchema,
  description: z.string().nullable(),
  html_url: z.string().url(),
  clone_url: z.string().url(),
  default_branch: z.string(),
  visibility: z.enum(['public', 'private', 'internal']),
  created_at: z.string().datetime({ offset: true }),
  updated_at: z.string().datetime({ offset: true }),
  pushed_at: z.string().datetime({ offset: true }).nullable(),
});

export type Repo = z.infer<typeof RepoSchema>;
