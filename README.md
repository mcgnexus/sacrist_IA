# Generador de Carteles Parroquiales

Sistema completo de generación automática de carteles para eventos parroquiales utilizando inteligencia artificial.

## Características

- **CRUD de eventos parroquiales**: Gestión completa de eventos con categorías, fechas, lugares y celebrantes
- **Importación múltiple**: Soporta CSV, ICS y texto libre desde WhatsApp/Telegram
- **Normalización con IA**: Corrección automática de ortografía y formato usando LLMs
- **Generación de copy**: La IA crea titulares, subtítulos, cuerpo y CTAs adaptados al tono (solemne, neutro, juvenil)
- **Plantillas personalizables**: Sistema de capas y zonas configurable con tu branding parroquial
- **Renderizado profesional**: Exportación a PNG y PDF en múltiples formatos (A4, A3, redes sociales)
- **Sistema de colas**: Procesamiento asíncrono con BullMQ y Redis
- **Versionado y aprobación**: Control de versiones y flujo de aprobación de carteles

## Stack Tecnológico

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes
- **Base de datos**: Supabase (PostgreSQL + Auth + Storage)
- **Cola de trabajos**: Redis + BullMQ
- **Renderizado**: Playwright (HTML/CSS → PNG/PDF)
- **LLM**: Proveedor configurable (OpenAI, Anthropic, etc.)
- **Tests**: Vitest + Playwright
- **Despliegue**: Vercel (frontend) + Railway/Fly.io (workers + Redis)

## Arquitectura

```
┌─────────────┐
│   Next.js   │ ← Frontend + API Routes
│   App       │
└──────┬──────┘
       │
       ├─────→ ┌──────────────┐
       │       │   Supabase   │ ← PostgreSQL + Auth + Storage
       │       └──────────────┘
       │
       ├─────→ ┌──────────────┐
       │       │     Redis    │ ← BullMQ Queues
       │       └──────┬───────┘
       │              │
       └─────→ ┌──────┴───────┐
               │   Workers    │ ← Procesamiento asíncrono
               │ (Normalize,  │
               │  Copy, Render)│
               └──────────────┘
```

## Inicio Rápido

### Requisitos previos

- Node.js 18+
- pnpm 8+
- Docker y Docker Compose (opcional, recomendado)
- Cuenta de Supabase
- API key de proveedor LLM (OpenAI, Anthropic, etc.)

### Instalación local

1. **Clonar el repositorio**

```bash
git clone <repository-url>
cd parish-poster-generator
```

2. **Instalar dependencias**

```bash
pnpm install
```

3. **Configurar variables de entorno**

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Redis
REDIS_URL=redis://localhost:6379

# LLM Configuration
LLM_PROVIDER=openai
LLM_MODEL=gpt-4-turbo-preview
LLM_API_KEY=your-api-key
```

4. **Configurar Supabase**

- Crea un proyecto en [Supabase](https://supabase.com)
- Ejecuta las migraciones:

```bash
# Opción 1: Usar Supabase CLI
supabase db push

# Opción 2: Copiar y ejecutar el SQL manualmente
# Copia el contenido de supabase/migrations/20250101000000_initial_schema.sql
# y ejecútalo en el SQL Editor de Supabase
```

5. **Seed de la base de datos**

```bash
pnpm db:seed
```

6. **Iniciar servicios**

**Opción A: Con Docker Compose (recomendado)**

```bash
docker-compose up
```

**Opción B: Manualmente**

Terminal 1 - Redis:
```bash
docker run -p 6379:6379 redis:7-alpine
```

Terminal 2 - Aplicación Next.js:
```bash
pnpm dev
```

Terminal 3 - Workers:
```bash
pnpm worker
```

7. **Abrir la aplicación**

Navega a [http://localhost:3000](http://localhost:3000)

## Uso

### 1. Crear un evento

```bash
POST /api/events
Content-Type: application/json

{
  "title": "Santa Misa Dominical",
  "category": "misa",
  "datetime_start": "2025-12-08T12:00:00Z",
  "datetime_end": "2025-12-08T13:00:00Z",
  "audience": "todos",
  "notes_liturgical": "Segundo domingo de Adviento"
}
```

### 2. Generar copy con IA

```bash
POST /api/llm/copy
Content-Type: application/json

{
  "event_id": "uuid",
  "tone": "neutral"
}
```

### 3. Generar cartel

```bash
POST /api/posters/generate
Content-Type: application/json

{
  "event_id": "uuid",
  "template_id": "uuid",
  "format": "A4_300dpi",
  "copy_json": { ... }
}
```

### 4. Descargar resultados

Los carteles generados están disponibles en:
- PNG: `file_url_png`
- PDF: `file_url_pdf`

## API Endpoints

### Eventos

- `GET /api/events` - Listar eventos
- `POST /api/events` - Crear evento
- `GET /api/events/:id` - Obtener evento
- `PATCH /api/events/:id` - Actualizar evento
- `DELETE /api/events/:id` - Eliminar evento

### Importación

- `POST /api/import/csv` - Importar desde CSV
- `POST /api/import/ics` - Importar desde ICS

### LLM

- `POST /api/llm/normalize` - Normalizar texto
- `POST /api/llm/copy` - Generar copy

### Carteles

- `POST /api/posters/generate` - Generar cartel
- `GET /api/outputs` - Listar carteles generados

Ver [API.md](./docs/API.md) para documentación completa.

## Modelo de Datos

### Tablas principales

- **events**: Eventos parroquiales
- **venues**: Lugares/parroquias
- **persons**: Celebrantes y organizadores
- **brand_profiles**: Configuración de branding
- **templates**: Plantillas de carteles
- **outputs**: Carteles generados
- **jobs**: Trabajos de procesamiento

Ver [DATABASE.md](./docs/DATABASE.md) para el schema completo.

## Desarrollo

### Ejecutar tests

```bash
# Tests unitarios
pnpm test

# Tests con coverage
pnpm test:coverage

# Tests E2E
pnpm test:e2e
```

### Linting y formato

```bash
# Lint
pnpm lint

# Format
pnpm format

# Type check
pnpm type-check
```

### Crear nueva migración

```bash
# Con Supabase CLI
supabase migration new migration_name

# O crear archivo manualmente en supabase/migrations/
```

## Despliegue

### Vercel (Frontend + API)

1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno
3. Deploy automático en cada push

### Railway (Workers + Redis)

1. Crea un servicio Redis en Railway
2. Crea un servicio para workers:
   - Build Command: `pnpm install`
   - Start Command: `pnpm worker`
3. Configura variables de entorno

Ver [DEPLOYMENT.md](./docs/DEPLOYMENT.md) para guía detallada.

## Estructura del Proyecto

```
parish-poster-generator/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/                # API Routes
│   │   ├── events/             # Páginas de eventos
│   │   ├── outputs/            # Páginas de carteles
│   │   └── templates/          # Páginas de plantillas
│   ├── components/             # Componentes React
│   │   ├── ui/                 # Componentes UI base
│   │   ├── events/             # Componentes de eventos
│   │   ├── templates/          # Componentes de plantillas
│   │   └── posters/            # Componentes de carteles
│   ├── lib/                    # Servicios y utilidades
│   │   ├── supabase/           # Cliente Supabase
│   │   ├── llm/                # Cliente LLM
│   │   ├── render/             # Renderizado de carteles
│   │   ├── queue/              # Gestión de colas
│   │   └── validations/        # Schemas Zod
│   ├── types/                  # Tipos TypeScript
│   ├── scripts/                # Scripts (seed, migrations)
│   ├── worker/                 # Workers de BullMQ
│   └── test/                   # Tests
├── supabase/                   # Configuración Supabase
│   └── migrations/             # Migraciones SQL
├── docker-compose.yml          # Docker Compose
├── package.json
└── README.md
```

## Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/amazing-feature`)
3. Commit tus cambios (`git commit -m 'Add amazing feature'`)
4. Push a la rama (`git push origin feature/amazing-feature`)
5. Abre un Pull Request

## Licencia

MIT

## Soporte

Para issues y preguntas, abre un issue en GitHub.

---

Desarrollado con ❤️ para comunidades parroquiales
