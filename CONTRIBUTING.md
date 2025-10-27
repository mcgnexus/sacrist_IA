# Guía de Contribución

¡Gracias por tu interés en contribuir al Generador de Carteles Parroquiales!

## Cómo contribuir

### Reportar Bugs

Si encuentras un bug:

1. Verifica que no exista ya un issue similar
2. Abre un nuevo issue con:
   - Descripción clara del problema
   - Pasos para reproducir
   - Comportamiento esperado vs actual
   - Screenshots si aplica
   - Versión de Node.js y navegador
   - Logs relevantes

### Sugerir Features

Para sugerir nuevas funcionalidades:

1. Abre un issue con etiqueta `enhancement`
2. Describe el problema que resuelve
3. Propón una solución
4. Considera alternativas

### Pull Requests

1. **Fork** el repositorio
2. **Crea una rama** desde `main`:
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Desarrolla** siguiendo las guías de código
4. **Añade tests** para tu código
5. **Asegúrate que pasan** todos los tests:
   ```bash
   pnpm test
   pnpm test:e2e
   pnpm lint
   pnpm type-check
   ```
6. **Commit** tus cambios siguiendo [Conventional Commits](https://www.conventionalcommits.org/):
   ```bash
   git commit -m "feat: add amazing feature"
   ```
7. **Push** a tu fork:
   ```bash
   git push origin feature/amazing-feature
   ```
8. **Abre un Pull Request** con:
   - Descripción clara de los cambios
   - Link al issue relacionado
   - Screenshots si hay cambios visuales

## Guías de Código

### TypeScript

- Usa tipos explícitos, evita `any`
- Prefiere interfaces para objetos públicos
- Usa types para uniones y tipos derivados
- Aprovecha type inference donde sea claro

### React

- Componentes funcionales con hooks
- Props tipadas con interfaces
- Usa `'use client'` solo cuando sea necesario
- Extrae lógica compleja a custom hooks

### Naming

- Componentes: `PascalCase`
- Funciones/variables: `camelCase`
- Constantes: `UPPER_SNAKE_CASE`
- Archivos: `kebab-case.tsx` o `PascalCase.tsx` (componentes)

### Estructura de archivos

```typescript
// Imports externos primero
import { useState } from 'react';
import { z } from 'zod';

// Imports internos después (ordenados)
import { Button } from '@/components/ui/Button';
import type { Event } from '@/types/database.types';

// Types/Interfaces
interface ComponentProps {
  // ...
}

// Component
export function Component({ }: ComponentProps) {
  // ...
}
```

### Commits

Seguimos [Conventional Commits](https://www.conventionalcommits.org/):

- `feat`: Nueva funcionalidad
- `fix`: Corrección de bug
- `docs`: Cambios en documentación
- `style`: Formato, punto y coma, etc (no código)
- `refactor`: Refactorización
- `test`: Añadir o modificar tests
- `chore`: Mantenimiento

Ejemplos:
```
feat: add CSV import for events
fix: resolve render timeout issue
docs: update API documentation
refactor: extract poster rendering logic
test: add tests for event validation
```

## Testing

### Unit Tests (Vitest)

```typescript
import { describe, it, expect } from 'vitest';

describe('MyComponent', () => {
  it('should render correctly', () => {
    // Test implementation
  });
});
```

### E2E Tests (Playwright)

```typescript
import { test, expect } from '@playwright/test';

test('user can create event', async ({ page }) => {
  // Test implementation
});
```

### Ejecutar tests

```bash
# Unit tests
pnpm test

# E2E tests
pnpm test:e2e

# Con coverage
pnpm test:coverage
```

## Desarrollo Local

### Setup

```bash
# Instalar dependencias
pnpm install

# Copiar .env
cp .env.example .env

# Iniciar servicios
docker-compose up
```

### Flujo de trabajo

1. Crea una rama para tu feature
2. Desarrolla con hot reload: `pnpm dev`
3. Añade tests
4. Verifica que todo pasa:
   ```bash
   pnpm lint
   pnpm type-check
   pnpm test
   ```
5. Commit y push
6. Abre PR

## Áreas de Contribución

### Backend

- Nuevos endpoints API
- Mejoras en validación
- Optimización de queries
- Nuevos proveedores LLM

### Frontend

- Nuevos componentes UI
- Mejoras en UX
- Accesibilidad (a11y)
- Responsive design

### Workers

- Optimización de renderizado
- Manejo de errores
- Reintentos inteligentes
- Métricas y logging

### Templates

- Nuevas plantillas
- Sistema de themes
- Auto-layout responsive

### Documentación

- Mejorar ejemplos
- Traducción
- Videos/tutorials
- Diagramas

## Code Review

Todos los PRs pasan por code review. Buscamos:

- ✅ Código limpio y legible
- ✅ Tests adecuados
- ✅ Documentación actualizada
- ✅ Sin regresiones
- ✅ Performance considerada
- ✅ Accesibilidad
- ✅ Seguridad

## Comunidad

- Sé respetuoso y constructivo
- Ayuda a otros contributors
- Comparte conocimiento
- Celebra los logros de otros

## Preguntas

Si tienes dudas:

1. Revisa la documentación
2. Busca en issues existentes
3. Abre un issue con tu pregunta
4. Únete a las discusiones

---

¡Gracias por contribuir! 🙏
