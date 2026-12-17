import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Message from './models/Message.js';
import verifyFirebaseToken from './middleware/verifyFirebaseToken.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// GET /api/rooms/:roomId/messages
app.get('/api/rooms/:roomId/messages', async (req, res) => {
  try {
    const messages = await Message.find({ roomId: req.params.roomId })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/rooms/:roomId/messages — protected by Firebase Bearer token guard.
app.post('/api/rooms/:roomId/messages', verifyFirebaseToken, async (req, res) => {
  try {
    const { senderName, text } = req.body;
    const message = await Message.create({
      roomId: req.params.roomId,
      senderName,
      text,
      verifiedToken: true,
    });
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Clean Mongoose 8 connection — zero deprecated flags.
await mongoose.connect(process.env.MONGODB_URI);

// Scoped MongoDB Change Stream watcher — safely try/catch for standalone MongoDB.
try {
  const changeStream = Message.watch([{ $match: { operationType: 'insert' } }]);
  changeStream.on('change', (change) => {
    const fullDoc = change.fullDocument;
    if (fullDoc && fullDoc.roomId) {
      console.log(`[ChangeStream] New message in room ${fullDoc.roomId}: ${fullDoc.text}`);
    }
  });
  changeStream.on('error', (err) => {
    console.error('[ChangeStream] Error:', err.message);
  });
} catch (err) {
  console.warn('[ChangeStream] Watcher not available (standalone MongoDB):', err.message);
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});