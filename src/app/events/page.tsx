import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function EventsPage() {
  return (
    <div className="container">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Eventos</h1>
        <Link href="/events/new">
          <Button>Crear evento</Button>
        </Link>
      </div>

      <div className="card p-6">
        <p className="text-gray-600">
          Lista de eventos próximamente. Usa la API en /api/events para gestionar eventos.
        </p>
      </div>
    </div>
  );
}
