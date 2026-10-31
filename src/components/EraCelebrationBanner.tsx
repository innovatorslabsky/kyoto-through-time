import React, { useEffect } from 'react';
import { EraType, ERAS } from '../game/eraSystem';

interface EraCelebrationBannerProps {
  era: EraType;
  title: string;
  onDismiss: () => void;
}

export const EraCelebrationBanner: React.FC<EraCelebrationBannerProps> = ({
  era,
  title,
  onDismiss,
}) => {
  const cfg = ERAS[era];

  // Auto-dismiss after 7 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 7000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const desc = `The town has advanced to the ${cfg.nameEn}! Building income multiplier increased to ×${cfg.incomeMultiplier}. 8 new era architectural tiles are now unlocked in your Palette.`;

  return (
    <div className="era-celebration-overlay" onClick={onDismiss}>
      <div className="era-celebration-card" onClick={(e) => e.stopPropagation()}>
        <div className="celebration-particles">
          <span className="confetti-c1">✨</span>
          <span className="confetti-c2">🎊</span>
          <span className="confetti-c3">🏮</span>
          <span className="confetti-c4">⭐</span>
        </div>

        <div className="celebration-badge-top">
          <span className="celebration-era-icon">{cfg.icon}</span>
        </div>

        <h2 className="celebration-title">{title}</h2>
        <p className="celebration-desc">{desc}</p>

        <div className="celebration-stats-pill">
          <div className="stat-pill-item">
            <span className="stat-label">Era</span>
            <span className="stat-val">{cfg.nameEn}</span>
          </div>
          <div className="stat-pill-item">
            <span className="stat-label">Income Mult</span>
            <span className="stat-val font-gold">×{cfg.incomeMultiplier}</span>
          </div>
          <div className="stat-pill-item">
            <span className="stat-label">Unlocked</span>
            <span className="stat-val font-green">+8 tiles</span>
          </div>
        </div>

        <button
          type="button"
          className="celebration-close-btn"
          onClick={onDismiss}
        >
          Continue Building 🏯
        </button>
      </div>
    </div>
  );
};
