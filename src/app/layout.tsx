import type { Metadata } from 'next';
import { Inter, Cormorant } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const cormorant = Cormorant({
  subsets: ['latin'],
  variable: '--font-cormorant',
});

export const metadata: Metadata = {
  title: 'Generador de Carteles Parroquiales',
  description: 'Sistema de generación automática de carteles para eventos parroquiales con IA',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${cormorant.variable}`}>
      <body>
        <div className="min-h-screen flex flex-col">
          <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="container py-4">
              <nav className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-blue-600">
                  Generador de Carteles
                </h1>
                <div className="flex items-center space-x-6">
                  <a href="/" className="text-gray-700 hover:text-blue-600 transition-colors">
                    Dashboard
                  </a>
                  <a
                    href="/events"
                    className="text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    Eventos
                  </a>
                  <a
                    href="/outputs"
                    className="text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    Carteles
                  </a>
                  <a
                    href="/templates"
                    className="text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    Plantillas
                  </a>
                </div>
              </nav>
            </div>
          </header>

          <main className="flex-1 py-8">{children}</main>

          <footer className="bg-white border-t border-gray-200 mt-auto">
            <div className="container py-6 text-center text-gray-600 text-sm">
              Generador de Carteles Parroquiales &copy; {new Date().getFullYear()}
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
