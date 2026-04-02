# Research: PrimeCareHub — Cross-Platform Medication Scheduler SaaS

**Phase**: 0 — Technical Research
**Branch**: `001-medication-scheduler-saas`
**Date**: 2026-03-28

---

## 1. Monorepo Tooling

**Decision**: `pnpm` workspaces + Turborepo

**Rationale**: pnpm's `workspace:*` protocol gives zero-install local package linking between `apps/mobile`, `apps/backend`, and `packages/shared`. Turborepo adds task graph caching (build, test, lint) so CI does not re-run unchanged packages. Together they give the fastest possible monorepo DX with no bespoke glue code.

**Key configuration**:
```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

Internal package reference in any app:
```json
{ "dependencies": { "@primecarehuib/shared": "workspace:*" } }
```

**Alternatives considered**: Yarn Berry (workspaces + PnP) — rejected because PnP causes compatibility issues with the Metro bundler used by Expo. npm workspaces — rejected because no task orchestration and slower installs.

**Risks**: Expo managed workflow + pnpm requires `shamefully-hoist=true` in `.npmrc` for some native packages that expect flat node_modules.

---

## 2. Expo SDK & React Native for Web

**Decision**: Expo SDK 52, React Native 0.76, Expo Router v4 (latest stable as of early 2026), NativeWind v4

**Rationale**: Expo Router v4 has stable web support with file-based routing that mirrors Next.js conventions. The same `app/` directory serves both native (React Navigation under the hood) and web (React DOM). NativeWind v4 integrates directly with the Expo bundler via a Babel/Metro plugin, generating Tailwind-compatible utility classes that work on both RN and web DOM.

**Key app.json settings for web**:
```json
{
  "expo": {
    "web": { "bundler": "metro", "output": "server" },
    "plugins": ["expo-router"]
  }
}
```

**metro.config.js**: Standard Expo config; NativeWind v4 adds its own preset via `withNativeWind()`.

**Pitfalls**:
- Not all React Native libraries have web equivalents. Use `Platform.select` or platform-specific file suffixes (`.web.tsx`) for divergent implementations.
- `react-native-svg` v15 supports web via an SVG DOM fallback — no extra config needed on Expo managed workflow.
- Server-side rendering (`output: "server"`) enables SEO for the landing page but requires careful handling of auth cookies; `output: "static"` is simpler for MVP.

**Decision for MVP**: Use `output: "static"` for web to reduce deployment complexity. Switch to `output: "server"` in a follow-up.

---

## 3. NestJS Module Architecture

**Decision**: NestJS v10 with the following modules: `AuthModule`, `UsersModule`, `MedicationsModule`, `GlobalCatalogModule`, `SchedulesModule`, `RemindersModule`, `AdminModule`.

**Key libraries**:
| Library | Purpose |
|---------|---------|
| `@nestjs/jwt` | JWT signing/verification |
| `@nestjs/passport` + `passport-jwt` | JWT strategy / Guards |
| `@nestjs/schedule` | Cron-based background worker |
| `@nestjs/config` | `.env` configuration |
| `@nestjs/throttler` | Rate limiting on auth endpoints |
| `class-validator` + `class-transformer` | DTO validation (never trust client) |
| `bcrypt` | Password hashing |
| `nodemailer` | Transactional email delivery |
| `zod` (re-exported from `@primecarehuib/shared`) | Shared schema validation |

**Module dependency graph** (simplified):
```
AppModule
├── AuthModule      → UsersModule
├── UsersModule     → (database)
├── MedicationsModule → (database), GlobalCatalogModule
├── GlobalCatalogModule → (database), UsersModule
├── SchedulesModule → MedicationsModule
├── RemindersModule → SchedulesModule, MedicationsModule (cron worker)
└── AdminModule     → GlobalCatalogModule, UsersModule
```

**Alternatives considered**: Fastify — rejected because NestJS's DI system, Guards, and Interceptors are significantly better suited to the multi-module, multi-role architecture of this app. Fastify can be used as NestJS's HTTP adapter if raw performance is needed later.

---

## 4. Database ORM

**Decision**: Drizzle ORM v0.30+ with PostgreSQL (`pg` driver) + `drizzle-kit` for migrations

**Rationale**: Drizzle is schema-first and fully type-safe without code generation at runtime. The schema file (`schema.ts`) is the single source of truth — entities are plain TypeScript objects that integrate cleanly with NestJS's DI via a `DrizzleModule`. `drizzle-kit` generates SQL migration files that can be committed and reviewed like code.

**NestJS injection pattern**:
```typescript
// drizzle.module.ts — provides db as an injection token
const drizzleProvider = {
  provide: 'DRIZZLE',
  useFactory: async (config: ConfigService) => {
    const pool = new Pool({ connectionString: config.get('DATABASE_URL') });
    return drizzle(pool, { schema });
  },
  inject: [ConfigService],
};
```

**Migration workflow**: `pnpm --filter backend drizzle-kit generate` → produces SQL → committed to repo → `drizzle-kit migrate` on deploy.

**Alternatives considered**: TypeORM — rejected due to decorator-heavy API, slower query builder, and poor tree-shaking. Prisma — rejected because its generated client is Node.js-only and cannot be shared with the Expo frontend (the shared package needs pure TypeScript types, not Prisma client methods).

---

## 5. JWT Refresh Token Strategy (Web + Mobile)

**Decision**: Dual storage — httpOnly cookies for web, secure in-memory + AsyncStorage for native.

**Rationale**: httpOnly cookies with `SameSite=Strict` prevent XSS on the web and auto-send on every request. React Native has no cookie jar for HTTP requests, so the mobile client stores the refresh token in `expo-secure-store` (which uses Keychain on iOS and Keystore on Android). The backend uses the same `/auth/refresh` endpoint for both; the mobile client sends the refresh token in the request body rather than as a cookie.

**Token lifetimes**:
- Access token: 15 minutes (short-lived, in-memory only — never persisted)
- Refresh token: 7 days (persisted per platform above)

**Refresh flow**:
1. Client sends request with access token in `Authorization: Bearer` header.
2. On 401, client calls `POST /auth/refresh` (cookie on web, body on native).
3. Backend validates refresh token, issues new access + refresh tokens.
4. Old refresh token is rotated (one-time use, stored hash in DB to prevent reuse).

**Alternatives considered**: Single storage strategy using `AsyncStorage` on both — rejected because it exposes tokens to XSS in web contexts. Session-based auth — rejected because stateless JWT is better suited to a mobile API that may be consumed by third parties later.

---

## 6. Internationalization (i18n)

**Decision**: `i18next` + `react-i18next` + `expo-localization`

**Rationale**: `react-i18next` works identically on React Native and React DOM. `expo-localization` provides the device locale on native. Translation files are JSON, one per locale, in `packages/shared/locales/`. Both apps import from the shared package.

**File structure**:
```
packages/shared/
└── locales/
    ├── en.json    # English (initial)
    └── he.json    # Hebrew (structure only, values pending)
```

**Initialization**: A single `i18n.ts` in `packages/shared/` configured once; both `apps/mobile` and `apps/backend` (for email templates) import the same instance.

**Alternatives considered**: `react-intl` — rejected because it does not support React Native without a polyfill. `expo-localization` alone — rejected because it only provides the locale, not a translation lookup system.

---

## 7. PillIcon Component (Cross-Platform Vector Graphics)

**Decision**: `react-native-svg` v15 with a custom `PillIcon` component

**Rationale**: `react-native-svg` v15 provides SVG primitives (`<Svg>`, `<Circle>`, `<Ellipse>`, `<Rect>`, `<Path>`, `<G>`) that render as native SVG on web (via `react-native-svg/web`) and as hardware-accelerated vector graphics on iOS/Android. Expo managed workflow supports it via `expo install react-native-svg` with no native build step in SDK 52.

**PillIcon renders based on `IconSpec`**:
- `shape === 'round'` → `<Circle>`
- `shape === 'oval' | 'capsule'` → `<Ellipse>` + rounded `<Rect>`
- `isInjection === true` → `<G>` composing syringe body + plunger + needle
- `units > 1` → render N copies arranged horizontally with a small gap

**Alternatives considered**: `@shopify/react-native-skia` — more powerful but adds ~2MB to bundle and requires custom native modules, incompatible with Expo managed workflow. Pure CSS/HTML SVG for web only — rejected because it would require a platform fork, defeating the shared-codebase goal.

---

## 8. Background Reminder Worker

**Decision**: `@nestjs/schedule` with a cron job running every 10 minutes

**Rationale**: `@nestjs/schedule` wraps `node-cron` with NestJS DI, so the cron job has full access to services and repositories. Running every 10 minutes provides a balance between timely reminders and database load. The worker queries schedules for the next 30-minute window, generates reminder events if they don't already exist (idempotent), and queues email delivery.

**Worker logic** (conceptual):
1. Query all active schedules.
2. For each schedule, compute reminder times in the next 30 minutes using the user's timezone.
3. Insert a `Reminder` row for each computed time if one doesn't already exist for that `(schedule_id, scheduled_at)` pair (unique constraint prevents duplicates).
4. For reminders whose `scheduled_at` has passed and `status = pending`, trigger email send and mark `status = sent`.

**Cloud deployment concern**: In a horizontally scaled deployment (multiple backend instances), the cron job would run on every instance simultaneously. Mitigation: use a distributed lock (e.g., a `cron_locks` table with a `SELECT FOR UPDATE SKIP LOCKED` pattern) to ensure only one instance processes reminders at a time. This is documented as a future concern; for MVP a single backend instance is assumed.

**Alternatives considered**: Bull/BullMQ queue — adds Redis dependency; overkill for MVP. Separate worker process — increases deployment complexity. Cloud-managed schedulers (AWS EventBridge, GCP Cloud Scheduler) — useful post-MVP but require infrastructure changes.

---

## Summary of Resolved Decisions

| Topic | Decision |
|-------|----------|
| Package manager | pnpm + Turborepo |
| Expo SDK | SDK 52, RN 0.76, Expo Router v4 |
| Web output mode (MVP) | `static` (switch to `server` post-MVP) |
| Styling | NativeWind v4 |
| Backend framework | NestJS v10 |
| ORM | Drizzle ORM + drizzle-kit |
| Auth tokens (web) | httpOnly cookies (refresh) + in-memory (access) |
| Auth tokens (native) | expo-secure-store (refresh) + in-memory (access) |
| i18n | i18next + react-i18next + expo-localization |
| Pill visuals | react-native-svg v15 |
| Background worker | @nestjs/schedule (cron every 10 min) |
| Testing (backend) | Vitest + supertest |
| Testing (mobile) | Jest + @testing-library/react-native |
