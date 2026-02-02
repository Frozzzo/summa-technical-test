# ProjectFlow Pro

Una herramienta moderna de gestión de proyectos con colaboración en tiempo real, construida con Arquitectura Hexagonal, DDD y patrones CQRS.

## Características Principales

- **Dashboard de Alto Rendimiento** (< 200ms): Métricas consolidadas con cache multinivel (Redis + CQRS)
- **Colaboración en Tiempo Real**: Actualizaciones instantáneas via WebSockets cuando se mueven tareas
- **Board Kanban**: Drag & drop para mover tareas entre columnas
- **Arquitectura Profesional**: Hexagonal/DDD en backend, Angular Signals en frontend

## Stack Tecnológico

### Backend

- **Runtime:** Node.js 20 + TypeScript 5.3
- **Framework:** NestJS 10 (Arquitectura Hexagonal)
- **Base de Datos:** PostgreSQL 16 + Prisma ORM
- **Cache:** Redis 7 (Cache + Pub/Sub)
- **Real-time:** Socket.io 4 con Redis Adapter

### Frontend

- **Framework:** Angular 18+ con Signals
- **Estilos:** Tailwind CSS + Angular Material
- **Estado:** Signal-based stores (sin NgRx)
- **Real-time:** socket.io-client

### Infraestructura

- **Local:** Docker Compose
- **Cloud:** AWS (ECS Fargate, RDS, ElastiCache, CloudFront)

## Inicio Rápido

### Prerequisitos

- Node.js 20+
- Docker & Docker Compose
- npm o pnpm

### 1. Clonar el repositorio

```bash
git clone https://github.com/your-org/projectflow-pro.git
cd projectflow-pro
```

### 2. Iniciar infraestructura con Docker Compose

```bash
cd infrastructure/docker
docker-compose up -d postgres redis
```

### 3. Configurar Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run start:dev
```

### 4. Configurar Frontend

```bash
cd frontend
npm install
npm start
```

### 5. Acceder a la aplicación

- **Frontend:** http://localhost:4200
- **API:** http://localhost:3000
- **API Docs (Swagger):** http://localhost:3000/api/docs

## Ejecutar con Docker Compose (Stack Completo)

```bash
cd infrastructure/docker
docker-compose up --build
```

Esto levantará:

- PostgreSQL (puerto 5432)
- Redis (puerto 6379)
- API NestJS (puerto 3000)
- Frontend Angular (puerto 4200)

## Estructura del Proyecto

```
projectflow-pro/
├── backend/                    # API NestJS
│   ├── src/
│   │   ├── @core/             # Shared kernel (DDD base classes)
│   │   │   ├── domain/        # Entity, AggregateRoot, ValueObject
│   │   │   ├── application/   # IUseCase, IEventPublisher
│   │   │   └── infrastructure/# PrismaService, RedisService
│   │   ├── modules/
│   │   │   ├── project/       # Gestión de proyectos
│   │   │   ├── task/          # Gestión de tareas
│   │   │   ├── dashboard/     # CQRS read models
│   │   │   └── realtime/      # WebSocket gateway
│   │   └── config/
│   └── prisma/
│
├── frontend/                   # Angular SPA
│   └── src/app/
│       ├── core/              # Services, models
│       ├── shared/            # Componentes reutilizables
│       ├── features/          # Módulos de features
│       │   ├── dashboard/
│       │   ├── board/
│       │   └── projects/
│       └── layout/
│
├── infrastructure/
│   ├── docker/                # Docker Compose
│   └── aws/terraform/         # IaC para AWS
│
└── docs/
    ├── DECISIONS.md           # ADRs (Architecture Decision Records)
    └── diagrams/              # Diagramas C4
```

## API Endpoints

| Método | Endpoint                     | Descripción                              |
| ------ | ---------------------------- | ---------------------------------------- |
| GET    | `/api/v1/dashboard/metrics`  | Métricas del dashboard (CQRS optimizado) |
| GET    | `/api/v1/projects`           | Listar proyectos                         |
| POST   | `/api/v1/projects`           | Crear proyecto                           |
| GET    | `/api/v1/projects/:id`       | Obtener proyecto                         |
| PUT    | `/api/v1/projects/:id`       | Actualizar proyecto                      |
| DELETE | `/api/v1/projects/:id`       | Eliminar proyecto                        |
| GET    | `/api/v1/projects/:id/tasks` | Listar tareas del proyecto               |
| POST   | `/api/v1/projects/:id/tasks` | Crear tarea                              |
| GET    | `/api/v1/tasks/:id`          | Obtener tarea                            |
| PUT    | `/api/v1/tasks/:id`          | Actualizar tarea                         |
| PATCH  | `/api/v1/tasks/:id/move`     | Mover tarea (trigger real-time)          |
| DELETE | `/api/v1/tasks/:id`          | Eliminar tarea                           |

## WebSocket Events

### Cliente → Servidor

- `join-project`: Unirse a la sala de un proyecto
- `leave-project`: Abandonar la sala de un proyecto

### Servidor → Cliente

- `task-moved`: Una tarea fue movida de columna
- `task-created`: Una nueva tarea fue creada
- `task-updated`: Una tarea fue actualizada
- `task-deleted`: Una tarea fue eliminada

## Soluciones a Problemas de Negocio

### Problema 1: Dashboard Lento (< 200ms)

**Solución:** CQRS + Cache Multinivel

```
Request → Redis (L1, 5min TTL) → PostgreSQL Optimized Query (L2)
```

- Redis cache con TTL de 5 minutos
- Invalidación automática por eventos de dominio
- Queries optimizadas con GROUP BY

### Problema 2: Desincronización (Real-time)

**Solución:** Socket.io + Redis Adapter + Domain Events

```
User A mueve tarea → API → Domain Event → Socket Gateway → Broadcast → User B
```

- WebSockets con Socket.io
- Rooms por proyecto para broadcast dirigido
- Redis adapter para escalabilidad horizontal
- Optimistic updates en frontend

## Testing

```bash
# Backend - Unit tests
cd backend && npm run test

# Backend - E2E tests
cd backend && npm run test:e2e

# Frontend - Unit tests
cd frontend && npm run test
```

## Documentación Adicional

- **[DECISIONS.md](docs/DECISIONS.md)**: Architecture Decision Records detallados
- **[Diagrama C4](docs/diagrams/c4-architecture.md)**: Arquitectura del sistema

## Verificación de Requisitos

### Dashboard < 200ms

```bash
# Test de carga con k6
k6 run --vus 100 --duration 30s tests/load/dashboard.js
# Criterio: p95 < 200ms
```

### Real-time funcionando

1. Abrir dos ventanas del navegador en el mismo proyecto
2. En ventana A: mover una tarea de "TODO" a "IN_PROGRESS"
3. Verificar que ventana B muestra el cambio instantáneamente
