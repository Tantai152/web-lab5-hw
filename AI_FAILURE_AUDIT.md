# AI FAILURE MODE AUDIT — LAB 5 HOMEWORK 1 (#JusticeForHimassTanVuu)

## Vulnerability 01: Obsolete Mongoose Callbacks & Deprecated Options
**AI Prompt used:**
"Write an Express + Mongoose endpoint to connect MongoDB and increment reel endorsements."

**AI Generated Code (Error):**
```javascript
mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
Reel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, (err, doc) => res.json(doc));
```
Risk: Crashes Mongoose 8 runtime due to removed callback APIs and deprecated connection flags.
Detection Method: Starting server.js immediately throws MongooseError: Model.findByIdAndUpdate() no longer accepts a callback.
Engineering Refactor: Use await mongoose.connect(process.env.MONGODB_URI) and async/await with try/catch handling err.code === 11000 (HTTP 409).

## Vulnerability 02: Dead UI Dependencies (react-ticker / MUI v4)
**AI Prompt used:**
"Add a scrolling marquee audio track ticker on the Reels card."

**AI Generated Code (Error):**

JavaScript
import Ticker from 'react-ticker';
```
Risk: Package deprecation bloat and peer dependency conflicts with React 19.
Detection Method: npm install fails or warns on React 19 incompatibility.
Engineering Refactor: Pure CSS @keyframes marquee with hardware-accelerated transform: translateX(...).
