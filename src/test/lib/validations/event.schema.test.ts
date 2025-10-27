import { describe, it, expect } from 'vitest';
import { createEventSchema, updateEventSchema } from '@/lib/validations/event.schema';

describe('Event Schema Validation', () => {
  describe('createEventSchema', () => {
    it('should validate a valid event', () => {
      const validEvent = {
        title: 'Santa Misa Dominical',
        category: 'misa',
        datetime_start: '2025-12-08T12:00:00Z',
        datetime_end: '2025-12-08T13:00:00Z',
        timezone: 'Europe/Madrid',
        audience: 'todos',
        notes_liturgical: 'Segundo domingo de Adviento',
        tags: ['domingo', 'adviento'],
        status: 'draft',
      };

      const result = createEventSchema.safeParse(validEvent);
      expect(result.success).toBe(true);
    });

    it('should fail without title', () => {
      const invalidEvent = {
        datetime_start: '2025-12-08T12:00:00Z',
      };

      const result = createEventSchema.safeParse(invalidEvent);
      expect(result.success).toBe(false);
    });

    it('should use default values', () => {
      const minimalEvent = {
        title: 'Test Event',
        datetime_start: '2025-12-08T12:00:00Z',
      };

      const result = createEventSchema.parse(minimalEvent);
      expect(result.timezone).toBe('Europe/Madrid');
      expect(result.status).toBe('draft');
      expect(result.tags).toEqual([]);
    });
  });

  describe('updateEventSchema', () => {
    it('should allow partial updates', () => {
      const partialUpdate = {
        title: 'Updated Title',
      };

      const result = updateEventSchema.safeParse(partialUpdate);
      expect(result.success).toBe(true);
    });

    it('should validate datetime format', () => {
      const invalidDateTime = {
        datetime_start: 'not-a-date',
      };

      const result = updateEventSchema.safeParse(invalidDateTime);
      expect(result.success).toBe(false);
    });
  });
});
