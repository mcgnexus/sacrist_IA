import { z } from 'zod';

const zoneStyleSchema = z.object({
  font: z.string().optional(),
  size: z.number().optional(),
  weight: z.number().optional(),
  align: z.enum(['left', 'center', 'right', 'justify']).optional(),
  color: z.string().optional(),
  lineHeight: z.number().optional(),
  letterSpacing: z.number().optional(),
  transform: z.enum(['none', 'uppercase', 'lowercase', 'capitalize']).optional(),
});

const zoneSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  type: z.enum(['text', 'image']),
  fit: z.enum(['contain', 'cover', 'fill']).optional(),
  style: zoneStyleSchema.optional(),
  minSize: z.number().optional(),
  maxLines: z.number().optional(),
});

const canvasSchema = z.object({
  w: z.number().positive(),
  h: z.number().positive(),
  dpi: z.number().default(300),
  bg: z.string().default('#FFFFFF'),
});

const layersJsonSchema = z.object({
  canvas: canvasSchema,
  zones: z.array(zoneSchema),
});

export const createTemplateSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  format: z.string(),
  layers_json: layersJsonSchema,
  font_family: z.string().default('Inter'),
  color_scheme: z.record(z.string()).default({}),
  preview_url: z.string().url().nullable().optional(),
  is_active: z.boolean().default(true),
});

export const updateTemplateSchema = createTemplateSchema.partial();

export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type TemplateLayersJson = z.infer<typeof layersJsonSchema>;
