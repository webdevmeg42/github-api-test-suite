import { z } from 'zod';

export const ActorSchema = z.object({
  login: z.string(),
  id: z.number(),
});
