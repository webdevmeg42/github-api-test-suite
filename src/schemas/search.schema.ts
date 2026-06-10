import { z } from 'zod';

const searchResult = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    total_count: z.number(),
    incomplete_results: z.boolean(),
    items: z.array(item),
  });

const SearchRepoItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  full_name: z.string(),
  description: z.string().nullable(),
  html_url: z.string().url(),
  stargazers_count: z.number(),
});

export const SearchReposResultSchema = searchResult(SearchRepoItemSchema);
export type SearchReposResult = z.infer<typeof SearchReposResultSchema>;

const SearchIssueItemSchema = z.object({
  id: z.number(),
  number: z.number(),
  title: z.string(),
  state: z.string(),
  html_url: z.string().url(),
});

export const SearchIssuesResultSchema = searchResult(SearchIssueItemSchema);
export type SearchIssuesResult = z.infer<typeof SearchIssuesResultSchema>;
