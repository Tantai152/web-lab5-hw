# AI FAILURE MODE AUDIT — LAB 5 HOMEWORK 3 (Multi-Room Real-Time Chat)

## Vulnerability 01: The Reactive Loop WebSocket
**AI Prompt used:**
"Create a `useRealtimeRoom` hook that subscribes to incoming chat messages and appends them to state."

**AI Generated Code (Error):**
```javascript
useEffect(() => {
  const channel = pusher.subscribe(roomId);
  channel.bind('new-message', (msg) => setMessages([...messages, msg]));
}, [roomId, messages]);
```
Risk: Putting `messages` in the dependency array destroys and recreates the WebSocket subscription on every single incoming message, causing reconnection cascades and memory leaks.
Detection Method: DevTools WS tab shows 20+ reconnections across 20 messages.
Engineering Refactor: Use `useEffect(..., [roomId, dispatch])` with functional dispatch and return `channel.unbind_all(); pusher.unsubscribe(roomId);` cleanup.

## Vulnerability 02: Deprecated Firebase v8 Namespaces
**AI Prompt used:**
"Initialize Firebase Auth for Google OAuth sign-in."

**AI Generated Code (Error):**
```javascript
import firebase from 'firebase/app';
firebase.initializeApp(config);
const user = firebase.auth().currentUser;
```
Risk: Legacy SDK v8 namespace breaks tree-shaking and fails in modern Firebase v10+.
Detection Method: Build fails with `firebase.initializeApp is not a function`.
Engineering Refactor: Use modular `initializeApp()` and `getAuth(app)` from `firebase/app` and `firebase/auth`.

## Vulnerability 03: Unsanitized Chat Message XSS
**AI Prompt used:**
"Render incoming chat messages in the room UI."

**AI Generated Code (Error):**
```javascript
<div className="message">{msg.text}</div>
```
Risk: Raw message text rendered as HTML allows XSS — an attacker can send `<script>stealCookies()</script>` and execute code in every viewer's browser.
Detection Method: Send a message containing `<img src=x onerror=alert(1)>`; observe JavaScript execution in clients viewing the room.
Engineering Refactor: Escape text with `textContent` or a sanitization library (DOMPurify) before rendering; never use `dangerouslySetInnerHTML` with user input.

## Vulnerability 04: Missing Room Authorization & Access Control
**AI Prompt used:**
"Let users join any chat room by room ID."

**AI Generated Code (Error):**
```javascript
async function joinRoom(roomId) {
  const channel = pusher.subscribe(`private-room-${roomId}`);
  return channel;
}
```
Risk: Any user can guess or enumerate room IDs and join private rooms without authentication or authorization checks.
Detection Method: Subscribe to `private-room-999` without a valid session; observe successful access to another user's room.
Engineering Refactor: Validate room membership server-side before issuing a Pusher channel authorization; check `room.acl.includes(userId)` in the presence endpoint.

## Vulnerability 05: No WebSocket Heartbeat / Connection Drop Handling
**AI Prompt used:**
"Keep the chat connection alive and show reconnection status."

**AI Generated Code (Error):**
```javascript
const socket = new WebSocket(url);
socket.onmessage = (e) => appendMessage(JSON.parse(e.data));
```
Risk: Idle connections drop silently; clients never detect disconnects and messages sent while offline are lost.
Detection Method: Disconnect network for 60s; observe that the client shows "connected" but no messages arrive and sends fail silently.
Engineering Refactor: Send `:heartbeat` ping every 25s, track `readyState`, show reconnection UI, and queue outgoing messages until reconnected.

## Vulnerability 06: Missing Rate Limiting on Message Send
**AI Prompt used:**
"Create a `sendMessage` API endpoint for chat rooms."

**AI Generated Code (Error):**
```javascript
app.post('/api/rooms/:id/messages', async (req, res) => {
  await db.messages.create({ roomId: req.params.id, text: req.body.text });
  res.json({ ok: true });
});
```
Risk: An attacker can spam thousands of messages per second, exhausting database connections and flooding room participants.
Detection Method: Send 100 POST requests in 1 second; observe all are accepted without rate-limiting errors.
Engineering Refactor: Add per-user rate limits (e.g. 5 messages per 10 seconds), return HTTP 429 on excess, and validate message length ≤ 2000 characters.

## Vulnerability 07: Memory Leak from Unmounted Component Subscriptions
**AI Prompt used:**
"Build a chat room component that displays live messages."

**AI Generated Code (Error):**
```javascript
function Room({ roomId }) {
  const [messages, setMessages] = useState([]);
  useEffect(() => {
    pusher.subscribe(roomId).bind('new-message', (msg) => setMessages([...messages, msg]));
  }, [roomId]);
  return <div>{messages.map(renderMessage)}</div>;
}
```
Risk: When the component unmounts (user navigates away), the Pusher subscription remains active and `setMessages` is called on an unmounted component, causing memory leaks and React warnings.
Detection Method: Rapidly switch between rooms; observe React "Can't perform a React state update on an unmounted component" warnings and growing memory usage.
Engineering Refactor: Return a cleanup function from `useEffect` that calls `channel.unbind_all()` and `pusher.unsubscribe(roomId)`; use a ref or functional state update to avoid stale closures.

## Summary Table
| # | Vulnerability | Severity | Detection | Fix |
|---|---------------|----------|-----------|-----|
| 01 | Reactive loop WebSocket dependency | High | WS reconnection cascade on every message | Functional dispatch + cleanup unbind/unsubscribe |
| 02 | Deprecated Firebase v8 namespaces | High | Build fails: `initializeApp is not a function` | Modular SDK v10+ (`initializeApp`, `getAuth`) |
| 03 | Unsanitized chat message XSS | Critical | `<img onerror>` executes in viewers' browsers | Escape text / DOMPurify before render |
| 04 | Missing room authorization | High | Guess room ID → access private room | Server-side room membership validation |
| 05 | No WebSocket heartbeat | Medium | Idle connection drops silently, messages lost | Ping every 25s + reconnection UI + message queue |
| 06 | Missing rate limiting on message send | Medium | 100 msgs/sec accepted without 429 | Per-user rate limits + message length cap |
| 07 | Memory leak from unmounted subscriptions | Medium | React unmounted state warnings on room switch | `useEffect` cleanup: `unbind_all()` + `unsubscribe()` |
