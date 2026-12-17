# PROJECT RULES - LAB 5 (HOMEWORK 2)
**Topic:** Agentic WebMCP Evidence & Chat Copilot (W3C WebMCP 2026)

## Requirements
- **3 Typed WebMCP Tools (Imperative API):**
  1. `queryEvidenceTelemetry` (`readOnlyHint: true`): Returns FPS stability, vertical weapon recoil, and desync telemetry metrics.
  2. `compareBanTimeline` (`readOnlyHint: true`): Compares official server ban log timestamps against 60fps handcam POV proof.
  3. `draftCommunityAppeal` (`readOnlyHint: false`): Mutating tool requiring strict JSON/Zod `inputSchema` validation before execution.
- **Lifecycle & Fallback Guard:**
  - Register tools in `useEffect`, call `unregisterTool()` on unmount, guard with `if (!('modelContext' in navigator))`.
- **Agentic Safety & Policy Directives:**
  - Human-in-the-Loop consent gate: every write action calls `client.requestUserInteraction()` before committing state changes.
  - Deploy `/public/llms.txt` machine-readable directory + strict `/public/robots.txt` crawler permissions.
  - Zero silent mutations & prompt-injection defense (input sanitization against untrusted chat streams).
