import { z } from "zod";

export const dailySentenceSchema = z.object({
  sentence: z.string().min(1).max(80),
  phonetic: z.string().optional().nullable(),
  translation: z.string().min(1),
  usage: z.string().optional().nullable(),
});

export type DailySentence = z.infer<typeof dailySentenceSchema>;
