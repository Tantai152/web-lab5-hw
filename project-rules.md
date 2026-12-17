# PROJECT RULES - LAB 5 (HOMEWORK 1)
**Topic:** #JusticeForHimassTanVuu Telemetry Reels Platform

## Requirements
- **Frontend (`client/`):**
  - 100dvh vertical scroll-snap feed with `IntersectionObserver({ threshold: 0.75 })` & guarded `video.play().catch(() => {})`.
  - Pure CSS `@keyframes` marquee + Recoil Telemetry HUD overlay (`fps`, `verticalRecoilDeg`, `syncOffsetMs`).
  - Zero-effect derived filtering across player tags (`Himass` / `TanVuu`) & tournament stages with `AbortController`.
  - Semantic WCAG 2.2 AA controls (`<button>`, `aria-pressed`, stable `_id` keys).
- **Backend (`server/`):**
  - Express 5 + Mongoose 8 `AppealSignature` model with compound unique index `{ reelId: 1, voterHash: 1 }`.
  - Idempotent `PATCH /api/v2/reels/:id/endorse` using atomic `$inc` (returns HTTP `409 Conflict` on Mongo duplicate key `E11000`).
  - Grounded esports case data (Sept 23, 2026 ban timeline & telemetry metadata).
