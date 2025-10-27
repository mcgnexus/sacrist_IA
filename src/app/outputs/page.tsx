import { OutputList } from '@/components/outputs/OutputList';

export default function OutputsPage() {
  return (
    <div className="container">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Carteles generados</h1>
        <p className="text-gray-600 mt-2">
          Todos los carteles creados para tus eventos parroquiales
        </p>
      </div>

      <OutputList />
    </div>
  );
}
