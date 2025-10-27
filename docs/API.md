# Documentación de API

## Autenticación

Todas las rutas protegidas requieren autenticación mediante Supabase Auth. El token debe enviarse en las cookies (gestionado automáticamente por el cliente Supabase).

## Eventos

### GET /api/events

Lista eventos con filtros y paginación.

**Query Parameters:**
- `status` (string, opcional): Filtrar por estado (draft, pending_review, approved, published, archived)
- `category` (string, opcional): Filtrar por categoría
- `from` (ISO datetime, opcional): Eventos desde esta fecha
- `to` (ISO datetime, opcional): Eventos hasta esta fecha
- `limit` (number, default: 20): Número de resultados
- `offset` (number, default: 0): Offset para paginación

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Santa Misa Dominical",
      "category": "misa",
      "datetime_start": "2025-12-08T12:00:00Z",
      "datetime_end": "2025-12-08T13:00:00Z",
      "timezone": "Europe/Madrid",
      "venue_id": "uuid",
      "celebrant_ids": ["uuid"],
      "audience": "todos",
      "notes_liturgical": "Segundo domingo de Adviento",
      "tags": ["domingo", "adviento"],
      "status": "approved",
      "created_by": "uuid",
      "created_at": "2025-01-01T00:00:00Z",
      "updated_at": "2025-01-01T00:00:00Z",
      "venue": { ... },
      "outputs": [ ... ]
    }
  ],
  "count": 50,
  "limit": 20,
  "offset": 0
}
```

### POST /api/events

Crea un nuevo evento.

**Request Body:**
```json
{
  "title": "Santa Misa Dominical",
  "category": "misa",
  "datetime_start": "2025-12-08T12:00:00Z",
  "datetime_end": "2025-12-08T13:00:00Z",
  "timezone": "Europe/Madrid",
  "venue_id": "uuid",
  "celebrant_ids": ["uuid"],
  "audience": "todos",
  "notes_liturgical": "Segundo domingo de Adviento",
  "tags": ["domingo", "adviento"],
  "status": "draft"
}
```

**Response:**
```json
{
  "data": { ... }
}
```

### GET /api/events/:id

Obtiene un evento específico con todas sus relaciones.

**Response:**
```json
{
  "data": {
    "id": "uuid",
    "title": "...",
    "venue": { ... },
    "celebrants": [ ... ],
    "outputs": [ ... ]
  }
}
```

### PATCH /api/events/:id

Actualiza un evento existente (solo el creador).

**Request Body:** (todos los campos opcionales)
```json
{
  "title": "Título actualizado",
  "status": "approved"
}
```

### DELETE /api/events/:id

Elimina un evento (solo el creador).

## Importación

### POST /api/import/csv

Importa eventos desde un archivo CSV.

**Request:** multipart/form-data
- `file`: Archivo CSV
- `mapping` (opcional): Mapeo de columnas

**Response:**
```json
{
  "data": {
    "imported": 10,
    "errors": [
      { "row": 5, "error": "Invalid date format" }
    ]
  }
}
```

### POST /api/import/ics

Importa eventos desde un archivo ICS (iCalendar).

**Request:** multipart/form-data
- `file`: Archivo ICS
- `auto_normalize`: true/false

**Response:**
```json
{
  "data": {
    "imported": 5,
    "errors": []
  }
}
```

## LLM

### POST /api/llm/normalize

Normaliza texto libre en datos estructurados de evento.

**Request Body:**
```json
{
  "raw_text": "misa el domingo 8 de diciembre a las 12 en san jose",
  "context": {
    "parish_name": "Parroquia San José",
    "default_venue": "Parroquia San José"
  }
}
```

**Response:**
```json
{
  "data": {
    "title": "Santa Misa",
    "category": "misa",
    "datetime_start": "2025-12-08T12:00:00Z",
    "venue": "Parroquia San José",
    "audience": "todos"
  }
}
```

### POST /api/llm/copy

Genera copy para cartel usando IA.

**Request Body:**
```json
{
  "event_id": "uuid",
  "tone": "neutral",
  "max_headline_length": 60,
  "max_body_length": 300
}
```

**Response:**
```json
{
  "data": {
    "headline": "Santa Misa Dominical",
    "subtitle": "Segundo Domingo de Adviento",
    "body": "Te invitamos a celebrar la Eucaristía dominical...",
    "cta": "¡Te esperamos!",
    "variants": [
      {
        "tone": "solemn",
        "headline": "...",
        "subtitle": "...",
        "body": "...",
        "cta": "..."
      },
      {
        "tone": "neutral",
        "headline": "...",
        "subtitle": "...",
        "body": "...",
        "cta": "..."
      },
      {
        "tone": "youth",
        "headline": "...",
        "subtitle": "...",
        "body": "...",
        "cta": "..."
      }
    ]
  }
}
```

## Carteles

### POST /api/posters/generate

Genera un cartel (proceso asíncrono).

**Request Body:**
```json
{
  "event_id": "uuid",
  "template_id": "uuid",
  "format": "A4_300dpi",
  "copy_json": {
    "headline": "...",
    "subtitle": "...",
    "body": "...",
    "cta": "...",
    "variants": []
  },
  "brand_profile_id": "uuid"
}
```

**Formatos disponibles:**
- `A4_300dpi`: A4 para impresión (2480x3508 px)
- `A3_300dpi`: A3 para impresión (3508x4961 px)
- `instagram_square`: Instagram cuadrado (1080x1080 px)
- `instagram_story`: Instagram story (1080x1920 px)

**Response:**
```json
{
  "data": {
    "job_id": "uuid",
    "queue_job_id": "queue-id",
    "status": "pending"
  }
}
```

### GET /api/outputs

Lista carteles generados.

**Query Parameters:**
- `event_id` (uuid, opcional): Filtrar por evento

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "event_id": "uuid",
      "template_id": "uuid",
      "format": "A4_300dpi",
      "copy_json": { ... },
      "file_url_png": "https://...",
      "file_url_pdf": "https://...",
      "version": 1,
      "approved_by": "uuid",
      "approved_at": "2025-01-01T00:00:00Z",
      "created_at": "2025-01-01T00:00:00Z",
      "event": { ... },
      "template": { ... }
    }
  ]
}
```

## Templates

### GET /api/templates

Lista plantillas activas.

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "A4 Vertical Clásico",
      "format": "A4_300dpi",
      "layers_json": {
        "canvas": {
          "w": 2480,
          "h": 3508,
          "dpi": 300,
          "bg": "#FFFFFF"
        },
        "zones": [
          {
            "id": "headline",
            "x": 200,
            "y": 650,
            "w": 2080,
            "h": 300,
            "type": "text",
            "style": {
              "font": "Cormorant",
              "size": 140,
              "weight": 700,
              "align": "center"
            }
          }
        ]
      },
      "preview_url": "https://...",
      "is_active": true
    }
  ]
}
```

## Códigos de Error

- `400 Bad Request`: Datos de entrada inválidos
- `401 Unauthorized`: No autenticado
- `403 Forbidden`: Sin permisos
- `404 Not Found`: Recurso no encontrado
- `500 Internal Server Error`: Error del servidor

**Formato de error:**
```json
{
  "error": "Error message",
  "details": { ... }
}
```

## Rate Limiting

- API general: 100 req/min por IP
- LLM endpoints: 10 req/min por usuario
- Render endpoints: 5 req/min por usuario

## Webhooks (futuro)

Los eventos del sistema pueden notificarse vía webhooks:

- `event.created`
- `event.updated`
- `job.completed`
- `output.generated`
- `output.approved`
