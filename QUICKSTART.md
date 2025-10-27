# Guía de Inicio Rápido

Esta guía te permite ejecutar el proyecto en **menos de 10 minutos**.

## Prerrequisitos

Asegúrate de tener instalado:
- [Node.js 18+](https://nodejs.org/)
- [pnpm](https://pnpm.io/installation)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (recomendado)

## Paso 1: Clonar e instalar

```bash
git clone <repository-url>
cd parish-poster-generator
pnpm install
```

## Paso 2: Configurar Supabase

### 2.1. Crear proyecto Supabase

1. Ve a [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Clic en "New Project"
3. Completa el formulario:
   - Name: `parish-posters`
   - Database Password: (guarda este password)
   - Region: Elige la más cercana
4. Espera ~2 minutos a que se cree

### 2.2. Obtener credenciales

En tu proyecto Supabase:
1. Settings → API
2. Copia:
   - `URL` (Project URL)
   - `anon public` (Anon key)
   - `service_role` (Service role key)

### 2.3. Ejecutar migraciones

1. En Supabase: SQL Editor
2. Copia todo el contenido de `supabase/migrations/20250101000000_initial_schema.sql`
3. Pega y ejecuta (Run)
4. Deberías ver: "Success. No rows returned"

## Paso 3: Configurar variables de entorno

Crea archivo `.env`:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales de Supabase:

```env
# Supabase (pegar tus valores aquí)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Redis (OK por defecto)
REDIS_URL=redis://localhost:6379

# LLM - Obtener API key en https://platform.openai.com/api-keys
LLM_PROVIDER=openai
LLM_MODEL=gpt-4-turbo-preview
LLM_API_KEY=sk-...
```

## Paso 4: Iniciar servicios

### Opción A: Docker (Recomendado - Más Fácil)

```bash
docker-compose up
```

Esto inicia:
- ✅ Redis
- ✅ Next.js App (puerto 3000)
- ✅ Workers

### Opción B: Manual (3 terminales)

**Terminal 1 - Redis:**
```bash
docker run -p 6379:6379 redis:7-alpine
```

**Terminal 2 - App:**
```bash
pnpm dev
```

**Terminal 3 - Workers:**
```bash
pnpm worker
```

## Paso 5: Seed de datos de ejemplo

En una nueva terminal:

```bash
pnpm db:seed
```

Esto crea:
- ✅ 2 venues de ejemplo
- ✅ 3 celebrantes
- ✅ 1 brand profile
- ✅ 3 templates (A4, Instagram Square, Instagram Story)
- ✅ 2 eventos de ejemplo

## Paso 6: Abrir la aplicación

Abre tu navegador en: **[http://localhost:3000](http://localhost:3000)**

¡Listo! 🎉

## Verificar que todo funciona

### Test 1: API está funcionando

```bash
curl http://localhost:3000/api/events
```

Deberías ver JSON con los eventos de ejemplo.

### Test 2: Crear un evento

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Santa Misa de Prueba",
    "category": "misa",
    "datetime_start": "2025-12-25T12:00:00Z",
    "timezone": "Europe/Madrid",
    "audience": "todos",
    "status": "draft"
  }'
```

### Test 3: Generar copy con IA

Primero obtén un `event_id` de la respuesta anterior, luego:

```bash
curl -X POST http://localhost:3000/api/llm/copy \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": "TU_EVENT_ID_AQUI",
    "tone": "neutral"
  }'
```

Si todo va bien, recibirás un JSON con el copy generado.

## Flujo Completo de Generación de Cartel

### 1. Crear evento
```bash
EVENT=$(curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Santa Misa Navideña",
    "category": "misa",
    "datetime_start": "2025-12-25T00:00:00Z",
    "audience": "todos",
    "status": "approved"
  }')
EVENT_ID=$(echo $EVENT | jq -r '.data.id')
```

### 2. Generar copy
```bash
COPY=$(curl -X POST http://localhost:3000/api/llm/copy \
  -H "Content-Type: application/json" \
  -d "{\"event_id\": \"$EVENT_ID\", \"tone\": \"neutral\"}")
```

### 3. Obtener template ID
```bash
TEMPLATES=$(curl http://localhost:3000/api/templates)
TEMPLATE_ID=$(echo $TEMPLATES | jq -r '.data[0].id')
```

### 4. Generar cartel
```bash
curl -X POST http://localhost:3000/api/posters/generate \
  -H "Content-Type: application/json" \
  -d "{
    \"event_id\": \"$EVENT_ID\",
    \"template_id\": \"$TEMPLATE_ID\",
    \"format\": \"A4_300dpi\",
    \"copy_json\": $(echo $COPY | jq '.data')
  }"
```

El cartel se generará de forma asíncrona. Verifica el progreso en los logs del worker.

## Troubleshooting

### Error: "Missing Supabase environment variables"

→ Verifica que `.env` tiene las variables correctas y reinicia el servidor

### Error: "Failed to connect to Redis"

→ Asegúrate que Redis está corriendo:
```bash
docker ps | grep redis
```

### Workers no procesan jobs

→ Verifica logs:
```bash
# Si usas Docker:
docker-compose logs worker

# Si manual:
# Revisa la terminal 3
```

### Error de LLM: "Invalid API key"

→ Verifica que `LLM_API_KEY` en `.env` es correcta

### Port 3000 ya está en uso

→ Cambia el puerto:
```bash
PORT=3001 pnpm dev
```

## Próximos Pasos

1. **Personaliza templates**: Edita `src/scripts/seed.ts` y ejecuta `pnpm db:seed` de nuevo
2. **Configura branding**: Actualiza `brand_profiles` en Supabase
3. **Sube logos**: Usa Supabase Storage → `logos` bucket
4. **Explora la interfaz**: Navega por `/events`, `/templates`, `/outputs`
5. **Lee la documentación completa**: Ver [README.md](./README.md)

## Comandos Útiles

```bash
# Development
pnpm dev              # Iniciar Next.js
pnpm worker           # Iniciar workers
pnpm db:seed          # Seed datos de ejemplo

# Testing
pnpm test             # Unit tests
pnpm test:e2e         # E2E tests
pnpm test:coverage    # Coverage report

# Code Quality
pnpm lint             # ESLint
pnpm type-check       # TypeScript
pnpm format           # Prettier

# Production
pnpm build            # Build para producción
pnpm start            # Ejecutar build
```

## Recursos

- 📖 [Documentación completa](./README.md)
- 🚀 [Guía de despliegue](./docs/DEPLOYMENT.md)
- 🔌 [API Reference](./docs/API.md)
- 💬 [Issues](https://github.com/your-repo/issues)

---

¿Problemas? Abre un issue en GitHub o consulta la documentación completa.
