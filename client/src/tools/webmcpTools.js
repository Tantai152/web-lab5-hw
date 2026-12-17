import { z } from 'zod';
import { EVIDENCE_TELEMETRY, BAN_TIMELINE_COMPARISONS } from '../data/evidenceData.js';

// Sanitize string input against script / HTML injection.
function sanitizeText(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export const queryEvidenceTelemetry = {
  name: 'queryEvidenceTelemetry',
  description: 'Returns FPS stability, vertical weapon recoil, and desync telemetry metrics.',
  readOnlyHint: true,
  inputSchema: z.object({
    player: z.enum(['Himass', 'TanVuu', 'All']).optional(),
    stage: z.string().optional(),
  }),
  execute: async (args) => {
    const { player, stage } = args;
    return EVIDENCE_TELEMETRY.filter((reel) => {
      if (player && player !== 'All' && reel.player !== player) return false;
      if (stage && reel.stage !== stage) return false;
      return true;
    });
  },
};

export const compareBanTimeline = {
  name: 'compareBanTimeline',
  description: 'Compares official server ban log timestamps against 60fps handcam POV proof.',
  readOnlyHint: true,
  inputSchema: z.object({
    matchId: z.string(),
    player: z.enum(['Himass', 'TanVuu']).optional(),
  }),
  execute: async (args) => {
    const { matchId, player } = args;
    return BAN_TIMELINE_COMPARISONS.filter((entry) => {
      if (entry.matchId !== matchId) return false;
      if (player && entry.player !== player) return false;
      return true;
    });
  },
};

export const draftCommunityAppeal = {
  name: 'draftCommunityAppeal',
  description: 'Drafts a community appeal for a banned player clip. MUTATING tool — requires Human-in-the-Loop confirmation.',
  readOnlyHint: false,
  inputSchema: z.object({
    reelId: z.string().min(1),
    appealText: z.string().min(1).max(1000),
    voterHash: z.string().min(1),
  }),
  execute: async (args) => {
    const { reelId, appealText, voterHash } = args;

    // Sanitize appeal text against script/HTML injection.
    const sanitizedAppealText = sanitizeText(appealText);

    // Human-in-the-Loop consent gate before committing state changes.
    await navigator.modelContext.requestUserInteraction({
      type: 'confirm',
      prompt: `Confirm drafting community appeal for reel "${reelId}"?`,
    });

    // Simulate persisting the draft (in production this would call a backend API).
    const draft = {
      _id: `appeal-${Date.now()}`,
      reelId,
      appealText: sanitizedAppealText,
      voterHash,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };

    return draft;
  },
};

export const WEBMCP_TOOLS = [queryEvidenceTelemetry, compareBanTimeline, draftCommunityAppeal];