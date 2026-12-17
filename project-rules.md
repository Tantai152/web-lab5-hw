# PROJECT RULES - LAB 5 (HOMEWORK 3)
**Topic:** Multi-Room Real-Time Chat & Production Deploy (Community Appeal Hub & 'Hen Ho Nhung Khong Yeu')

## Requirements
- **Dual Rooms:**
  1. `appeal-hub`: Community Appeal Hub (#JusticeForHimassTanVuu evidence verification).
  2. `hen-ho-khong-yeu`: 'Hen Ho Nhung Khong Yeu' (Khiem & Huong Giang) tactical room.
- **Scoped Real-Time & Auth Guard:**
  - Backend (`server/`): Express 5 + Scoped MongoDB Change Streams (`Message.watch([{ $match: { 'fullDocument.roomId': ... } }])`) + Firebase v10+ `verifyFirebaseToken` Bearer middleware (returns HTTP `401` on invalid/missing token).
  - Frontend (`client/`): Leak-free Pusher/WebSocket hook (`useEffect(..., [roomId, dispatch])` with `unbind_all()` / `unsubscribe()` / `disconnect()` teardown) ensuring exactly 1 WebSocket connection across 20+ messages.
  - Zero hardcoded secrets (`.env.example` documented, `.env` gitignored).
- **Responsive WCAG 2.2 AA & Deploy Checklist:**
  - Adaptive drawer using modern CSS `@container` query switching at `600px` with `aria-expanded` state.
  - Touch targets `>= 44×44px`, bubble contrast `>= 4.5:1`, semantic HTML.
