import mongoose from 'mongoose';

const reelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    player: { type: String, required: true },
    stage: { type: String, required: true },
    banTimelineDate: { type: Date, required: true },
    videoUrl: { type: String, required: true },
    telemetry: {
      fps: { type: Number, required: true },
      verticalRecoilDeg: { type: Number, required: true },
      syncOffsetMs: { type: Number, required: true },
    },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Reel', reelSchema);