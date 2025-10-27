'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { Event } from '@/types/database.types';

interface EventFormProps {
  event?: Event;
  onSubmit: (data: any) => Promise<void>;
  onCancel?: () => void;
}

const CATEGORY_OPTIONS = [
  { value: '', label: 'Seleccionar categoría' },
  { value: 'misa', label: 'Santa Misa' },
  { value: 'bautismo', label: 'Bautismo' },
  { value: 'boda', label: 'Boda' },
  { value: 'catequesis', label: 'Catequesis' },
  { value: 'reunion', label: 'Reunión' },
  { value: 'celebracion_especial', label: 'Celebración Especial' },
];

const AUDIENCE_OPTIONS = [
  { value: '', label: 'Seleccionar audiencia' },
  { value: 'todos', label: 'Todos' },
  { value: 'jovenes', label: 'Jóvenes' },
  { value: 'ninos', label: 'Niños' },
  { value: 'adultos', label: 'Adultos' },
  { value: 'familias', label: 'Familias' },
];

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Borrador' },
  { value: 'pending_review', label: 'Pendiente de revisión' },
  { value: 'approved', label: 'Aprobado' },
  { value: 'published', label: 'Publicado' },
  { value: 'archived', label: 'Archivado' },
];

export function EventForm({ event, onSubmit, onCancel }: EventFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get('title') as string,
      category: formData.get('category') as string || null,
      datetime_start: formData.get('datetime_start') as string,
      datetime_end: formData.get('datetime_end') as string || null,
      timezone: 'Europe/Madrid',
      audience: formData.get('audience') as string || null,
      notes_liturgical: formData.get('notes_liturgical') as string || null,
      status: formData.get('status') as string || 'draft',
      tags: [],
    };

    try {
      await onSubmit(data);
    } catch (error: any) {
      setErrors({ _form: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors._form && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {errors._form}
        </div>
      )}

      <Input
        name="title"
        label="Título del evento *"
        placeholder="Ej: Santa Misa Dominical"
        defaultValue={event?.title}
        required
        error={errors.title}
      />

      <Select
        name="category"
        label="Categoría"
        options={CATEGORY_OPTIONS}
        defaultValue={event?.category || ''}
        error={errors.category}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          name="datetime_start"
          label="Fecha y hora de inicio *"
          type="datetime-local"
          defaultValue={
            event?.datetime_start
              ? new Date(event.datetime_start).toISOString().slice(0, 16)
              : ''
          }
          required
          error={errors.datetime_start}
        />

        <Input
          name="datetime_end"
          label="Fecha y hora de fin"
          type="datetime-local"
          defaultValue={
            event?.datetime_end ? new Date(event.datetime_end).toISOString().slice(0, 16) : ''
          }
          error={errors.datetime_end}
        />
      </div>

      <Select
        name="audience"
        label="Audiencia"
        options={AUDIENCE_OPTIONS}
        defaultValue={event?.audience || ''}
        error={errors.audience}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notas litúrgicas
        </label>
        <textarea
          name="notes_liturgical"
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ej: Segundo domingo de Adviento, color litúrgico: morado"
          defaultValue={event?.notes_liturgical || ''}
        />
      </div>

      <Select
        name="status"
        label="Estado"
        options={STATUS_OPTIONS}
        defaultValue={event?.status || 'draft'}
        error={errors.status}
      />

      <div className="flex justify-end space-x-3">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" isLoading={isSubmitting}>
          {event ? 'Actualizar evento' : 'Crear evento'}
        </Button>
      </div>
    </form>
  );
}
