import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function HomePage() {
  return (
    <div className="container">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Generador de Carteles Parroquiales
          </h1>
          <p className="text-xl text-gray-600">
            Crea carteles profesionales para tus eventos parroquiales con ayuda de IA
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="card p-6">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Gestión de Eventos</h2>
            <p className="text-gray-600 mb-4">
              Crea y organiza eventos parroquiales. Importa desde CSV, ICS o texto libre.
            </p>
            <Link href="/events/new">
              <Button>Crear evento</Button>
            </Link>
          </div>

          <div className="card p-6">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Generación Automática</h2>
            <p className="text-gray-600 mb-4">
              La IA genera el copy perfecto y crea carteles listos para imprimir o publicar.
            </p>
            <Link href="/outputs">
              <Button>Ver carteles</Button>
            </Link>
          </div>

          <div className="card p-6">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Plantillas Personalizables</h2>
            <p className="text-gray-600 mb-4">
              Usa plantillas profesionales o crea las tuyas con tu identidad parroquial.
            </p>
            <Link href="/templates">
              <Button variant="secondary">Ver plantillas</Button>
            </Link>
          </div>

          <div className="card p-6">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-orange-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Exportación Múltiple</h2>
            <p className="text-gray-600 mb-4">
              Descarga en PNG/PDF para imprimir (A4, A3) o publicar en redes sociales.
            </p>
            <Link href="/events">
              <Button variant="secondary">Ver eventos</Button>
            </Link>
          </div>
        </div>

        <div className="card p-8 text-center">
          <h2 className="text-2xl font-semibold mb-4">Cómo funciona</h2>
          <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-8 text-left">
            <div className="flex-1">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold mb-2">
                1
              </div>
              <h3 className="font-semibold mb-1">Crea o importa eventos</h3>
              <p className="text-gray-600 text-sm">
                Añade eventos manualmente o importa desde calendario
              </p>
            </div>
            <div className="flex-1">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold mb-2">
                2
              </div>
              <h3 className="font-semibold mb-1">Genera el copy con IA</h3>
              <p className="text-gray-600 text-sm">
                La IA crea textos atractivos y litúrgicamente correctos
              </p>
            </div>
            <div className="flex-1">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold mb-2">
                3
              </div>
              <h3 className="font-semibold mb-1">Descarga y publica</h3>
              <p className="text-gray-600 text-sm">
                Exporta en múltiples formatos listos para usar
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
