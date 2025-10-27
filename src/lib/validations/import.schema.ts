import { z } from 'zod';

export const importCsvSchema = z.object({
  file: z.instanceof(File).refine((file) => file.type === 'text/csv', {
    message: 'El archivo debe ser CSV',
  }),
  mapping: z
    .object({
      title: z.string(),
      datetime_start: z.string(),
      datetime_end: z.string().optional(),
      venue: z.string().optional(),
      category: z.string().optional(),
      notes: z.string().optional(),
    })
    .optional(),
});

export const importIcsSchema = z.object({
  file: z.instanceof(File).refine(
    (file) => file.type === 'text/calendar' || file.name.endsWith('.ics'),
    {
      message: 'El archivo debe ser ICS',
    }
  ),
  default_venue_id: z.string().uuid().nullable().optional(),
  auto_normalize: z.boolean().default(true),
});

export const parseTextSchema = z.object({
  text: z.string().min(1),
  source: z.enum(['whatsapp', 'telegram', 'manual']).default('manual'),
  context: z
    .object({
      parish_name: z.string().optional(),
      default_venue_id: z.string().uuid().optional(),
    })
    .optional(),
});

export type ImportCsvInput = z.infer<typeof importCsvSchema>;
export type ImportIcsInput = z.infer<typeof importIcsSchema>;
export type ParseTextInput = z.infer<typeof parseTextSchema>;
