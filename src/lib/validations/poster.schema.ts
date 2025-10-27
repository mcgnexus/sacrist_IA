import { z } from 'zod';

export const copyVariantSchema = z.object({
  tone: z.enum(['solemn', 'neutral', 'youth']),
  headline: z.string().max(60),
  subtitle: z.string().max(100),
  body: z.string().max(300),
  cta: z.string().max(50),
});

export const posterCopySchema = z.object({
  headline: z.string().max(60),
  subtitle: z.string().max(100),
  body: z.string().max(300),
  cta: z.string().max(50),
  variants: z.array(copyVariantSchema).default([]),
});

export const generatePosterSchema = z.object({
  event_id: z.string().uuid(),
  template_id: z.string().uuid(),
  format: z.enum(['A4_300dpi', 'A3_300dpi', 'instagram_square', 'instagram_story']),
  copy_json: posterCopySchema.optional(),
  brand_profile_id: z.string().uuid().optional(),
});

export const normalizationSchema = z.object({
  raw_text: z.string(),
  context: z
    .object({
      parish_name: z.string().optional(),
      default_venue: z.string().optional(),
    })
    .optional(),
});

export const generateCopySchema = z.object({
  event_id: z.string().uuid(),
  tone: z.enum(['solemn', 'neutral', 'youth']).default('neutral'),
  max_headline_length: z.number().default(60),
  max_body_length: z.number().default(300),
});

export type GeneratePosterInput = z.infer<typeof generatePosterSchema>;
export type PosterCopyInput = z.infer<typeof posterCopySchema>;
export type NormalizationInput = z.infer<typeof normalizationSchema>;
export type GenerateCopyInput = z.infer<typeof generateCopySchema>;
