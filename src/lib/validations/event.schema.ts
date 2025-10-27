import { z } from 'zod';

export const eventStatusSchema = z.enum([
  'draft',
  'pending_review',
  'approved',
  'published',
  'archived',
]);

export const createEventSchema = z.object({
  title: z.string().min(1, 'El título es requerido').max(200),
  category: z.string().nullable().optional(),
  datetime_start: z.string().datetime(),
  datetime_end: z.string().datetime().nullable().optional(),
  timezone: z.string().default('Europe/Madrid'),
  venue_id: z.string().uuid().nullable().optional(),
  celebrant_ids: z.array(z.string().uuid()).default([]),
  audience: z.string().nullable().optional(),
  notes_liturgical: z.string().nullable().optional(),
  tags: z.array(z.string()).default([]),
  status: eventStatusSchema.default('draft'),
});

export const updateEventSchema = createEventSchema.partial();

export const eventQuerySchema = z.object({
  status: eventStatusSchema.optional(),
  category: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventQueryInput = z.infer<typeof eventQuerySchema>;
