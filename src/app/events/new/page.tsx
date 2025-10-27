'use client';

import { useRouter } from 'next/navigation';
import { EventForm } from '@/components/events/EventForm';

export default function NewEventPage() {
  const router = useRouter();

  const handleSubmit = async (data: any) => {
    const response = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create event');
    }

    router.push('/events');
  };

  return (
    <div className="container">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Crear nuevo evento</h1>
        <div className="card p-6">
          <EventForm onSubmit={handleSubmit} onCancel={() => router.back()} />
        </div>
      </div>
    </div>
  );
}
