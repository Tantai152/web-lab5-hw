import { useState, useEffect, useRef, useCallback } from 'react';

export default function ReelCard({ reel, onEndorse }) {
  const videoRef = useRef(null);
  const [endorsePressed, setEndorsePressed] = useState(false);
  const [mutePressed, setMutePressed] = useState(false);

  const handleIntersection = useCallback(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          videoRef.current?.play().catch(() => {});
        } else {
          videoRef.current?.pause();
        }
      });
    },
    []
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleIntersection, {
      threshold: 0.75,
    });
    const current = videoRef.current;
    if (current) observer.observe(current);
    return () => observer.disconnect();
  }, [handleIntersection]);

  const handleEndorse = () => {
    onEndorse?.();
  };

  const handleMute = () => {
    setMutePressed((m) => {
      const next = !m;
      if (videoRef.current) videoRef.current.muted = next;
      return next;
    });
  };

  return (
    <div className="reel">
      <video
        ref={videoRef}
        src={reel.videoUrl}
        playsInline
        muted={mutePressed}
        autoPlay
      />
      <div className="telemetry-hud">
        <div>FPS: {reel.telemetry.fps}</div>
        <div>Recoil: {reel.telemetry.verticalRecoilDeg}°</div>
        <div>Sync: {reel.telemetry.syncOffsetMs}ms</div>
      </div>
      <div className="marquee">
        <track>
          {`#JusticeForHimassTanVuu — ${reel.player} — ${reel.stage} — ${reel.banTimelineDate.toDateString()} — Endorsements: ${reel.endorsements} — #JusticeForHimassTanVuu`}
        </track>
      </div>
      <button
        className="endorse"
        aria-pressed={endorsePressed}
        onClick={handleEndorse}
      >
        Endorse ({reel.endorsements})
      </button>
      <button className="mute" aria-pressed={mutePressed} onClick={handleMute}>
        Mute
      </button>
    </div>
  );
}