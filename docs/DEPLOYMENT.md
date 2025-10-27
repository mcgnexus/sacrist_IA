# Guía de Despliegue

Esta guía cubre el despliegue completo del sistema en producción.

## Arquitectura de Despliegue

```
┌─────────────────────┐
│   Vercel            │  ← Frontend + API Routes
│   (Next.js)         │
└──────────┬──────────┘
           │
           ├─────────→ Supabase (Managed)
           │
           └─────────→ Railway/Fly.io
                       ├── Redis (Managed)
                       └── Workers
```

## Requisitos Previos

- Cuenta de GitHub con repositorio del proyecto
- Cuenta de Vercel
- Cuenta de Supabase
- Cuenta de Railway o Fly.io
- Proveedor LLM (OpenAI, Anthropic, etc.)

## 1. Desplegar Base de Datos (Supabase)

### 1.1. Crear Proyecto

1. Ve a [supabase.com](https://supabase.com)
2. Crea un nuevo proyecto
3. Guarda las credenciales:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

### 1.2. Ejecutar Migraciones

**Opción A: Supabase CLI (recomendado)**

```bash
# Instalar Supabase CLI
npm install -g supabase

# Login
supabase login

# Link al proyecto
supabase link --project-ref your-project-ref

# Push migraciones
supabase db push
```

**Opción B: Manual**

1. Ve al SQL Editor en Supabase Dashboard
2. Copia y pega el contenido de `supabase/migrations/20250101000000_initial_schema.sql`
3. Ejecuta el script

### 1.3. Configurar Storage

Los buckets `posters` y `logos` se crean automáticamente con las migraciones.

Verifica en: Storage → Buckets

### 1.4. Configurar Auth (Opcional)

Si deseas permitir registro de usuarios:

1. Authentication → Settings
2. Configura proveedores (Email, Google, etc.)
3. Actualiza Email Templates
4. Configura Redirect URLs

### 1.5. Seed de Datos

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co \
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key \
SUPABASE_SERVICE_ROLE_KEY=your-service-key \
pnpm db:seed
```

## 2. Desplegar Frontend y API (Vercel)

### 2.1. Conectar Repositorio

1. Ve a [vercel.com](https://vercel.com)
2. New Project
3. Import tu repositorio de GitHub
4. Framework: Next.js (detectado automáticamente)

### 2.2. Configurar Variables de Entorno

En Project Settings → Environment Variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Redis (configurar después del paso 3)
REDIS_URL=redis://user:pass@host:port

# LLM
LLM_PROVIDER=openai
LLM_MODEL=gpt-4-turbo-preview
LLM_API_KEY=your-api-key
LLM_BASE_URL=https://api.openai.com/v1

# App
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
NODE_ENV=production
```

### 2.3. Deploy

1. Click "Deploy"
2. Espera a que termine el build
3. Verifica que la app funciona

### 2.4. Configurar Dominio (Opcional)

1. Settings → Domains
2. Añade tu dominio personalizado
3. Configura DNS según las instrucciones

## 3. Desplegar Workers y Redis

### Opción A: Railway (Recomendado)

#### 3.1. Crear Servicio Redis

1. Ve a [railway.app](https://railway.app)
2. New Project → Deploy Redis
3. Una vez creado, copia la `REDIS_URL`
4. Actualiza esta variable en Vercel

#### 3.2. Crear Servicio Workers

1. En el mismo proyecto de Railway: New Service → GitHub Repo
2. Conecta tu repositorio
3. Configuración:

**Build Command:**
```bash
pnpm install
```

**Start Command:**
```bash
pnpm worker
```

**Variables de entorno:**
```env
NODE_ENV=production
REDIS_URL=${{Redis.REDIS_URL}}  # Reference al servicio Redis
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
LLM_PROVIDER=openai
LLM_MODEL=gpt-4-turbo-preview
LLM_API_KEY=your-api-key
WORKER_CONCURRENCY=5
RENDER_TIMEOUT=30000
```

4. Deploy

#### 3.3. Verificar Workers

Revisa los logs para asegurarte que los workers están corriendo:

```
🚀 Workers started (concurrency: 5)
```

### Opción B: Fly.io

#### 3.1. Instalar Fly CLI

```bash
curl -L https://fly.io/install.sh | sh
```

#### 3.2. Login

```bash
fly auth login
```

#### 3.3. Crear App para Redis

```bash
fly redis create parish-poster-redis
```

Guarda la URL de conexión.

#### 3.4. Crear App para Workers

1. Crea `fly.toml`:

```toml
app = "parish-poster-workers"
primary_region = "mad"

[build]
  dockerfile = "Dockerfile.worker"

[env]
  NODE_ENV = "production"
  WORKER_CONCURRENCY = "5"

[[services]]
  internal_port = 8080
  protocol = "tcp"
```

2. Crea `Dockerfile.worker`:

```dockerfile
FROM node:20-alpine

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@8.15.0 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

RUN npx playwright install --with-deps chromium

COPY . .
RUN pnpm build

CMD ["pnpm", "worker"]
```

3. Configurar secrets:

```bash
fly secrets set \
  REDIS_URL=redis://... \
  NEXT_PUBLIC_SUPABASE_URL=https://... \
  SUPABASE_SERVICE_ROLE_KEY=... \
  LLM_API_KEY=...
```

4. Deploy:

```bash
fly deploy
```

## 4. Configuración Post-Despliegue

### 4.1. Actualizar REDIS_URL en Vercel

Si desplegaste Redis después que Vercel:

1. Ve a Vercel → tu proyecto → Settings → Environment Variables
2. Actualiza `REDIS_URL` con la URL correcta
3. Redeploy la aplicación

### 4.2. Verificar Conectividad

Test que todos los servicios se comunican:

```bash
# Test API
curl https://your-app.vercel.app/api/events

# Test generación (requiere autenticación)
curl -X POST https://your-app.vercel.app/api/llm/normalize \
  -H "Content-Type: application/json" \
  -d '{"raw_text": "misa el domingo a las 12"}'
```

### 4.3. Monitoreo

**Vercel:**
- Analytics → Performance
- Functions → Logs

**Railway:**
- Métricas por servicio
- Logs en tiempo real

**Supabase:**
- Database → Logs
- Storage → Usage

## 5. Escalado

### Escalar Workers

**Railway:**
1. Settings → Scaling
2. Aumenta memoria/CPU según necesidad

**Fly.io:**
```bash
fly scale count 3  # 3 instancias
fly scale vm shared-cpu-2x  # Más CPU
```

### Escalar Redis

**Railway:**
- Redis Enterprise para más memoria y replicas

**Fly.io:**
```bash
fly redis update --plan performance-8
```

### Optimizaciones

1. **Caché de plantillas**: Las plantillas raramente cambian, usa caché en memoria
2. **Límite de concurrencia de render**: Playwright consume recursos, limita renders simultáneos
3. **CDN para outputs**: Usa Cloudflare para servir PNGs/PDFs
4. **Dead letter queue**: Implementa DLQ para jobs que fallan repetidamente

## 6. Backups

### Base de Datos

Supabase hace backups automáticos diarios. Para restaurar:

1. Project → Database → Backups
2. Select backup → Restore

### Storage

```bash
# Download all posters
supabase storage download posters --recursive
```

### Redis

Railway y Fly.io hacen snapshots automáticos.

Para backup manual:
```bash
redis-cli --rdb dump.rdb
```

## 7. Monitoreo y Alertas

### Vercel

Configura Vercel Notifications:
- Deploy failures
- Function errors
- Performance degradation

### Sentry (Recomendado)

1. Instala Sentry:
```bash
pnpm add @sentry/nextjs
```

2. Configura `sentry.client.config.ts` y `sentry.server.config.ts`

3. Añade `SENTRY_DSN` a variables de entorno

### Uptime Monitoring

Usa [UptimeRobot](https://uptimerobot.com) o similar para monitorear:
- `https://your-app.vercel.app/` (frontend)
- `https://your-app.vercel.app/api/health` (API)

## 8. CI/CD

El despliegue es automático con Vercel:

1. Push a `main` → Deploy a producción
2. Pull requests → Preview deployments
3. Branches → Preview deployments

Para workers en Railway:
- Auto-deploy en push a main (configurable)

## 9. Costos Estimados (Mensual)

### Mínimo (desarrollo/uso bajo)
- Vercel Hobby: $0
- Supabase Free: $0
- Railway Hobby: $5
- LLM (100 generaciones): $5-10
- **Total: ~$15/mes**

### Producción (uso medio)
- Vercel Pro: $20
- Supabase Pro: $25
- Railway Pro: $20
- LLM (1000 generaciones): $50-100
- **Total: ~$115-165/mes**

### Alta Escala
- Vercel Enterprise: Custom
- Supabase Enterprise: Custom
- Railway: $100+
- LLM: $500+
- **Total: $1000+/mes**

## 10. Troubleshooting

### Workers no procesan jobs

1. Verifica logs del worker
2. Verifica conexión a Redis: `redis-cli -u $REDIS_URL ping`
3. Verifica que el worker tiene las credenciales correctas

### Renders fallan

1. Verifica que Playwright está instalado en el worker
2. Aumenta `RENDER_TIMEOUT`
3. Revisa logs de Playwright

### Problemas de memoria

1. Aumenta memoria del worker
2. Reduce `WORKER_CONCURRENCY`
3. Cierra browser entre renders: `closeBrowser()`

### Jobs quedan stuck

1. Implementa timeout en workers
2. Usa `job.moveToFailed()` después de X intentos
3. Revisa dead letter queue

## Recursos Adicionales

- [Vercel Docs](https://vercel.com/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Railway Docs](https://docs.railway.app)
- [BullMQ Docs](https://docs.bullmq.io)
- [Playwright Docs](https://playwright.dev)
