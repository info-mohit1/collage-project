# Smart Office Management System

## Overview

pnpm workspace monorepo using TypeScript that hosts a Smart Office Management System — an integrated dashboard for employee management, a Kanban task board, attendance clock in/out, reporting, and notifications. Designed to replace manual Excel/Word workflows with a single digital workspace.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind v4 + shadcn/ui + wouter + react-query + Recharts (in `artifacts/office`)
- **API framework**: Express 5 (in `artifacts/api-server`)
- **Database**: PostgreSQL + Drizzle ORM (`lib/db`)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- **Build**: esbuild (CJS bundle for the API server)

## Artifacts

- `artifacts/office` — Smart Office web app (root path `/`).
- `artifacts/api-server` — Shared Express API at `/api`.
- `artifacts/mockup-sandbox` — Canvas/UI prototyping sandbox.

## Domain

Tables in `lib/db/src/schema/`:

- `employees` — directory of staff, status, department.
- `tasks` — Kanban tasks with status (`pending` / `ongoing` / `completed`), priority, assignee.
- `attendance` — clock in / clock out entries.
- `notifications` — top-bar notification feed.

API routes under `artifacts/api-server/src/routes/` cover CRUD for each, plus dashboard summaries (`/dashboard/summary`, `/dashboard/task-status`, `/dashboard/department-load`, `/dashboard/attendance-trend`, `/dashboard/recent-activity`).

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed example employees, tasks, attendance, notifications
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
