import { z } from 'zod';

export const ReelSchema = z.object({
  igMediaId: z.string(),
  permalink: z.string(),
  caption: z.string(),
  publishedAt: z.string(),
  views: z.number(),
  reach: z.number().optional(),
  avgWatchTimeS: z.number().optional(),
  skipRate: z.number().optional(),
  retention3s: z.number().optional(),
  likes: z.number().optional(),
  comments: z.number().optional(),
  shares: z.number().optional(),
  saved: z.number().optional(),
  durationS: z.number().optional(),
  hookText: z.string(),
  metricsUpdatedAt: z.string().optional(),
});
export type Reel = z.infer<typeof ReelSchema>;

export const WeekSchema = z.object({
  weekStart: z.string(),
  posts: z.number(),
  totalViews: z.number(),
  medianRetention3s: z.number(),
  bestHook: z.string(),
  notes: z.string().optional(),
});
export type Week = z.infer<typeof WeekSchema>;
