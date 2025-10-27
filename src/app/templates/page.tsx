import { Button } from '@/components/ui/Button';

export default function TemplatesPage() {
  return (
    <div className="container">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Plantillas</h1>
        <Button>Nueva plantilla</Button>
      </div>

      <div className="card p-6">
        <p className="text-gray-600">
          Gestión de plantillas próximamente. Las plantillas se pueden crear mediante el script
          de seed.
        </p>
      </div>
    </div>
  );
}
