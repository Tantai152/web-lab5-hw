import express from 'express';
import Reel from '../models/Reel.js';
import AppealSignature from '../models/AppealSignature.js';

const router = express.Router();

// Seed data for auto-seeding when the Reel collection is empty.
const SEED_REELS = [
  {
    title: 'Himass Sept 23 Ban Clip',
    player: 'Himass',
    stage: 'Group Stage',
    banTimelineDate: new Date('2026-09-23T00:00:00Z'),
    videoUrl: '',
    telemetry: { fps: 60, verticalRecoilDeg: 2.5, syncOffsetMs: 0 },
    endorsements: 0,
  },
  {
    title: 'TanVuu Sept 23 Ban Clip',
    player: 'TanVuu',
    stage: 'Group Stage',
    banTimelineDate: new Date('2026-09-23T00:00:00Z'),
    videoUrl: '',
    telemetry: { fps: 60, verticalRecoilDeg: 1.8, syncOffsetMs: 0 },
    endorsements: 0,
  },
];

// GET /api/v2/reels — supports ?player= & ?stage= filtering; auto-seeds if empty.
router.get('/api/v2/reels', async (req, res) => {
  try {
    const { player, stage } = req.query;

    // Auto-seed Himass & TanVuu Sept 23, 2026 case reels if collection is empty.
    const count = await Reel.countDocuments();
    if (count === 0) {
      await Reel.insertMany(SEED_REELS);
    }

    const filter = {};
    if (player) filter.player = player;
    if (stage) filter.stage = stage;

    const reels = await Reel.find(filter).sort({ createdAt: -1 });
    res.json(reels);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/v2/reels/:id/endorse — idempotent atomic $inc, 409 on E11000.
router.patch('/api/v2/reels/:id/endorse', async (req, res) => {
  try {
    const { id } = req.params;
    const voterHash = req.body?.voterHash || req.headers['x-voter-hash'];

    if (!voterHash) {
      return res.status(400).json({ error: 'voterHash is required' });
    }

    // Create AppealSignature to enforce idempotency via compound unique index.
    try {
      await AppealSignature.create({ reelId: id, voterHash });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ error: 'Already endorsed this reel' });
      }
      throw err;
    }

    // Atomic $inc endorsement.
    const reel = await Reel.findByIdAndUpdate(
      id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );

    if (!reel) {
      return res.status(404).json({ error: 'Reel not found' });
    }

    res.json(reel);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;