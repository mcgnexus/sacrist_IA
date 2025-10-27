'use client';

import React from 'react';
import type { Output } from '@/types/database.types';
import { Button } from '@/components/ui/Button';

interface PosterPreviewProps {
  output: Output;
  onDownload?: (format: 'png' | 'pdf') => void;
  onApprove?: () => void;
}

export function PosterPreview({ output, onDownload, onApprove }: PosterPreviewProps) {
  const { copy_json, file_url_png, file_url_pdf, approved_by, version } = output;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div className="aspect-[3/4] bg-gray-100 relative">
        {file_url_png ? (
          <img
            src={file_url_png}
            alt="Poster preview"
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            Renderizando...
          </div>
        )}
        {approved_by && (
          <div className="absolute top-2 right-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
            Aprobado
          </div>
        )}
        <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
          v{version}
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Copy del cartel</h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium text-gray-700">Titular:</span>
              <p className="text-gray-600">{copy_json.headline}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Subtítulo:</span>
              <p className="text-gray-600">{copy_json.subtitle}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Cuerpo:</span>
              <p className="text-gray-600">{copy_json.body}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">CTA:</span>
              <p className="text-gray-600">{copy_json.cta}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          {file_url_png && onDownload && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onDownload('png')}
              className="flex-1"
            >
              Descargar PNG
            </Button>
          )}
          {file_url_pdf && onDownload && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onDownload('pdf')}
              className="flex-1"
            >
              Descargar PDF
            </Button>
          )}
        </div>

        {!approved_by && onApprove && (
          <Button onClick={onApprove} className="w-full">
            Aprobar cartel
          </Button>
        )}
      </div>
    </div>
  );
}
