# Architecture Decision Records - ProjectFlow Pro

Este documento contiene las decisiones arquitectónicas clave tomadas durante el desarrollo de ProjectFlow Pro.

---

## ADR-001: Arquitectura Hexagonal con DDD

**Estado:** Aceptado
**Fecha:** 2024-01-30

### Contexto
Necesitamos una arquitectura mantenible y testeable que separe la lógica de negocio de las preocupaciones de infraestructura. El sistema debe ser fácil de modificar y escalar.

### Decisión
Adoptar Arquitectura Hexagonal (Ports & Adapters) combinada con patrones tácticos de Domain-Driven Design.

**Estructura implementada:**
```
modules/
├── {module}/
│   ├── domain/           # Núcleo de negocio (sin dependencias externas)
│   │   ├── aggregates/   # Raíces de agregado
│   │   ├── value-objects/# Objetos de valor inmutables
│   │   ├── events/       # Eventos de dominio
│   │   └── ports/        # Interfaces (contratos)
│   ├── application/      # Casos de uso
│   │   ├── commands/     # Operaciones de escritura
│   │   └── queries/      # Operaciones de lectura
│   └── infrastructure/   # Implementaciones concretas
│       ├── adapters/     # Repositorios, servicios externos
│       └── http/         # Controllers, DTOs
```

### Justificación
- **Testabilidad:** El dominio puede probarse sin base de datos ni framework
- **Flexibilidad:** Fácil cambiar PostgreSQL por otro motor, o NestJS por otro framework
- **Claridad:** Separación explícita de responsabilidades
- **Mantenibilidad:** Cada módulo es autocontenido

### Consecuencias
- **Positivo:** Lógica de negocio aislada y testeable
- **Positivo:** Fácil intercambiar implementaciones de infraestructura
- **Negativo:** Mayor cantidad de código inicial (boilerplate)
- **Negativo:** Curva de aprendizaje para desarrolladores nuevos en DDD

---

## ADR-002: CQRS para Rendimiento del Dashboard

**Estado:** Aceptado
**Fecha:** 2024-01-30

### Contexto
El dashboard debe cargar en menos de 200ms incluso con alta concurrencia. Las consultas tradicionales que recorren miles de registros son demasiado lentas.

### Decisión
Implementar CQRS (Command Query Responsibility Segregation) con:
- **Read Models optimizados** para consultas del dashboard
- **Redis Cache** como primera capa de caché (TTL: 5 minutos)
- **Invalidación por eventos** para mantener datos actualizados

**Estrategia de cache multinivel:**
```
Request → Redis Cache (L1) → PostgreSQL Query (L2)
              5min TTL            optimized
```

**Implementación:**
```typescript
// Query Handler con cache
async execute(query: GetDashboardMetricsQuery): Promise<DashboardMetricsDto> {
  // L1: Redis cache
  const cached = await this.cacheService.get(cacheKey);
  if (cached) return cached; // < 5ms

  // L2: Optimized database query
  const metrics = await this.queryService.getMetrics(query.projectId);

  // Store for next requests
  await this.cacheService.set(cacheKey, metrics, 300);
  return metrics;
}
```

**Invalidación automática:**
```typescript
@EventsHandler(TaskMovedEvent)
export class TaskMovedProjector {
  async handle(event: TaskMovedEvent) {
    await this.cacheService.invalidate(event.projectId);
  }
}
```

### Justificación
- **Redis** fue elegido por su velocidad (< 1ms latencia) y soporte nativo de TTL
- **Invalidación por eventos** garantiza consistencia eventual aceptable para dashboards
- **CQRS** permite optimizar lecturas sin afectar la lógica de escritura

### Consecuencias
- **Positivo:** Respuestas < 200ms garantizadas
- **Positivo:** Reducción drástica de carga en PostgreSQL
- **Positivo:** Escalabilidad horizontal (Redis compartido entre instancias)
- **Negativo:** Consistencia eventual (máximo 5 segundos de delay en datos)
- **Negativo:** Complejidad adicional de projectors de eventos

### Métricas esperadas
| Escenario | Sin CQRS | Con CQRS |
|-----------|----------|----------|
| Primer request | 500-2000ms | 50-100ms |
| Requests cached | N/A | 2-5ms |
| Bajo carga (100 concurrent) | Timeouts | < 200ms |

---

## ADR-003: Socket.io para Colaboración en Tiempo Real

**Estado:** Aceptado
**Fecha:** 2024-01-30

### Contexto
Los usuarios necesitan ver cambios de tareas instantáneamente sin recargar el navegador. Múltiples usuarios pueden estar viendo el mismo proyecto simultáneamente.

### Decisión
Usar **Socket.io** con **Redis Adapter** para WebSockets escalables.

**Arquitectura:**
```
Cliente A ─────┐
               │    ┌─────────────┐    ┌─────────────┐
Cliente B ─────┼───▶│  API Node   │◀──▶│    Redis    │
               │    │  Socket.io  │    │   Pub/Sub   │
Cliente C ─────┘    └─────────────┘    └─────────────┘
                           │
                    ┌──────┴──────┐
               [project:123]  [project:456]
                   rooms
```

**Implementación de Gateway:**
```typescript
@WebSocketGateway({ cors: true })
export class SocketGateway {
  @SubscribeMessage('join-project')
  handleJoinProject(client: Socket, projectId: string) {
    client.join(`project:${projectId}`);
  }

  broadcastTaskMoved(projectId: string, payload: TaskMovedPayload) {
    this.server.to(`project:${projectId}`).emit('task-moved', payload);
  }
}
```

**Integración con Domain Events:**
```typescript
@EventsHandler(TaskMovedEvent)
export class TaskMovedRealtimeHandler {
  handle(event: TaskMovedEvent) {
    this.socketGateway.broadcastTaskMoved({
      taskId: event.taskId,
      projectId: event.projectId,
      fromStatus: event.fromStatus,
      toStatus: event.toStatus,
    });
  }
}
```

### Alternativas consideradas
| Opción | Pros | Contras |
|--------|------|---------|
| **Socket.io** | Reconexión auto, rooms, fallback polling | Overhead ligeramente mayor |
| WebSockets raw | Menor overhead | Sin reconexión, sin rooms |
| Server-Sent Events | Simple, HTTP nativo | Unidireccional |

### Justificación
- **Socket.io** ofrece reconexión automática (crítico para UX)
- **Redis Adapter** permite escalar horizontalmente sin sticky sessions
- **Rooms** simplifican el broadcast por proyecto

### Consecuencias
- **Positivo:** Actualizaciones instantáneas (< 50ms)
- **Positivo:** Escalable horizontalmente con Redis adapter
- **Positivo:** Fallback a polling si WebSocket bloqueado
- **Negativo:** Conexión persistente consume recursos del servidor

---

## ADR-004: Angular Signals para Gestión de Estado

**Estado:** Aceptado
**Fecha:** 2024-01-30

### Contexto
Angular 18+ introduce Signals como primitivo de reactividad nativo. Necesitamos decidir la estrategia de gestión de estado para el frontend.

### Decisión
Usar **Angular Signals** con stores basados en servicios:
- Estado local de componentes: signals raw
- Estado de features: Service-based stores con signals
- Async complejo: RxJS convertido a signals en la capa de UI
- **No usar NgRx** en la versión inicial

**Estructura de Store:**
```typescript
@Injectable({ providedIn: 'root' })
export class BoardStore {
  // State (private, writable)
  private readonly _tasks = signal<Task[]>([]);
  private readonly _loading = signal(false);

  // Selectors (public, readonly)
  readonly tasks = this._tasks.asReadonly();
  readonly tasksByStatus = computed(() => /* derived state */);

  // Actions
  async moveTask(taskId: string, data: MoveTaskRequest) {
    // Optimistic update
    const previousTasks = this._tasks();
    this._tasks.update(/*...*/);

    try {
      await firstValueFrom(this.api.moveTask(taskId, data));
    } catch {
      // Rollback
      this._tasks.set(previousTasks);
    }
  }
}
```

### Justificación
- **Signals** son nativos de Angular, sin dependencias externas
- **Computed** proporciona reactividad granular (mejor rendimiento)
- **NgRx** añade complejidad innecesaria para este tamaño de app
- **Optimistic updates** mejoran UX percibida

### Consecuencias
- **Positivo:** Modelo mental más simple que RxJS puro
- **Positivo:** Mejor rendimiento con fine-grained reactivity
- **Positivo:** Código más conciso que NgRx
- **Negativo:** Sin DevTools como NgRx (debugging manual)

---

## ADR-005: Tailwind CSS + Angular Material

**Estado:** Aceptado
**Fecha:** 2024-01-30

### Contexto
Necesitamos una estrategia de estilos que sea:
- Productiva para desarrollo rápido
- Mantenible a largo plazo
- Responsive por defecto
- Consistente visualmente

### Decisión
Combinar **Tailwind CSS** para utilidades + **Angular Material** para componentes complejos.

**Uso de Tailwind:**
- Layout y spacing (`flex`, `grid`, `p-4`, `gap-6`)
- Colores y tipografía (`text-gray-900`, `font-bold`)
- Estados (`hover:`, `focus:`)
- Responsive (`md:`, `lg:`)

**Uso de Angular Material:**
- Formularios (`mat-form-field`, `mat-input`)
- Diálogos (`MatDialog`)
- Botones con estados complejos (`mat-button`)
- Date pickers, selects

### Justificación
- **Tailwind** acelera el desarrollo sin crear archivos CSS adicionales
- **Angular Material** proporciona accesibilidad (a11y) out-of-the-box
- La combinación permite velocidad (Tailwind) + robustez (Material)

### Consecuencias
- **Positivo:** Desarrollo muy rápido
- **Positivo:** Componentes accesibles sin esfuerzo extra
- **Positivo:** Fácil mantenimiento (utilidades vs CSS custom)
- **Negativo:** Bundle size aumenta con ambas librerías
- **Negativo:** Posibles conflictos de estilos (mitigado con configuración)

---

## ADR-006: PostgreSQL + Prisma ORM

**Estado:** Aceptado
**Fecha:** 2024-01-30

### Contexto
Necesitamos una base de datos relacional que soporte:
- Consultas complejas para dashboards
- Transacciones ACID
- Escalabilidad moderada (10k usuarios)
- Buen ecosistema de herramientas

### Decisión
Usar **PostgreSQL 16** con **Prisma ORM**.

**Schema simplificado:**
```prisma
model Project {
  id          String   @id @default(uuid())
  name        String   @db.VarChar(100)
  status      ProjectStatus @default(ACTIVE)
  tasks       Task[]
  @@map("projects")
}

model Task {
  id          String     @id @default(uuid())
  projectId   String     @map("project_id")
  status      TaskStatus @default(TODO)
  position    Int        @default(0)
  project     Project    @relation(...)
  @@index([projectId])
  @@index([status])
  @@map("tasks")
}
```

### Justificación
- **PostgreSQL** es la BD relacional más robusta open-source
- **Prisma** ofrece type-safety completo y migraciones automáticas
- **Índices** en `projectId` y `status` optimizan queries del board

### Consecuencias
- **Positivo:** ACID compliance para integridad de datos
- **Positivo:** Type-safety end-to-end con Prisma
- **Positivo:** Migraciones versionadas
- **Negativo:** Prisma genera queries que a veces no son óptimas

---

## ADR-007: Estructura de Carpetas Monorepo

**Estado:** Aceptado
**Fecha:** 2024-01-30

### Decisión
Organizar como **monorepo** con separación clara de responsabilidades:

```
projectflow-pro/
├── backend/              # NestJS API
│   ├── src/
│   │   ├── @core/       # Shared kernel (DDD base classes)
│   │   ├── modules/     # Bounded contexts
│   │   └── config/      # Configuration
│   └── prisma/          # Database
│
├── frontend/            # Angular SPA
│   └── src/app/
│       ├── core/        # Singleton services
│       ├── shared/      # Reusable components
│       ├── features/    # Feature modules (lazy loaded)
│       └── layout/      # App shell
│
├── infrastructure/
│   ├── docker/          # Docker Compose
│   └── aws/terraform/   # IaC
│
└── docs/               # Documentation
```

### Justificación
- **Monorepo** simplifica desarrollo local y CI/CD
- **Separación frontend/backend** permite escalar equipos independientes
- **Infrastructure as Code** permite reproducibilidad

---

## Resumen de Tecnologías

| Capa | Tecnología | Justificación |
|------|------------|---------------|
| Backend Runtime | Node.js 20 | LTS, performance, ecosystem |
| Backend Framework | NestJS 10 | Arquitectura hexagonal, DI, decorators |
| Base de Datos | PostgreSQL 16 | ACID, JSON, extensiones |
| ORM | Prisma 5 | Type-safety, migrations |
| Cache | Redis 7 | Velocidad, pub/sub, TTL nativo |
| Real-time | Socket.io 4 | Reconexión, rooms, adapters |
| Frontend | Angular 18 | Signals, standalone, enterprise |
| Estilos | Tailwind + Material | Velocidad + Accesibilidad |
| Contenedores | Docker | Reproducibilidad |
| Cloud | AWS ECS Fargate | Serverless containers |
