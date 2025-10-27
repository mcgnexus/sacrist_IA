'use client';

import React, { useState, useEffect } from 'react';
import type { OutputWithRelations } from '@/types/database.types';
import { PosterPreview } from '@/components/posters/PosterPreview';

interface OutputListProps {
  eventId?: string;
}

export function OutputList({ eventId }: OutputListProps) {
  const [outputs, setOutputs] = useState<OutputWithRelations[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOutputs();
  }, [eventId]);

  const fetchOutputs = async () => {
    try {
      setIsLoading(true);
      const url = eventId ? `/api/outputs?event_id=${eventId}` : '/api/outputs';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch outputs');
      const { data } = await response.json();
      setOutputs(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (output: OutputWithRelations, format: 'png' | 'pdf') => {
    const url = format === 'png' ? output.file_url_png : output.file_url_pdf;
    if (!url) return;

    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `cartel-${output.event?.title || 'evento'}-v${output.version}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  const handleApprove = async (outputId: string) => {
    try {
      const response = await fetch(`/api/outputs/${outputId}/approve`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Failed to approve output');
      await fetchOutputs();
    } catch (err: any) {
      console.error('Approve error:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        Error: {error}
      </div>
    );
  }

  if (outputs.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No hay carteles generados todavía
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {outputs.map((output) => (
        <PosterPreview
          key={output.id}
          output={output}
          onDownload={(format) => handleDownload(output, format)}
          onApprove={() => handleApprove(output.id)}
        />
      ))}
    </div>
  );
}
