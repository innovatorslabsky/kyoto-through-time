import React from 'react';
import { ALL_QUESTS, QuestEvaluationContext } from '../game/questSystem';

interface QuestPanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeQuestIds: string[];
  questContext: QuestEvaluationContext;
}

export const QuestPanel: React.FC<QuestPanelProps> = ({
  isOpen,
  onClose,
  activeQuestIds,
  questContext,
}) => {
  if (!isOpen) return null;

  return (
    <div className="quest-panel-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="quest-panel-card" onClick={(e) => e.stopPropagation()}>
        {/* Panel Header */}
        <div className="quest-panel-header">
          <div className="quest-header-title-box">
            <span className="quest-header-icon">📜</span>
            <div>
              <h2 className="quest-header-title">
                Kingdom Quest Missions
              </h2>
              <p className="quest-header-sub">
                Always 3 active missions • Real-time progress tracking
              </p>
            </div>
          </div>
          <button
            type="button"
            className="quest-close-btn"
            onClick={onClose}
            title="Close Quest Panel"
          >
            ×
          </button>
        </div>

        {/* Quest List */}
        <div className="quest-panel-body">
          {activeQuestIds.slice(0, 3).map((qid) => {
            const quest = ALL_QUESTS[qid];
            if (!quest) return null;

            const current = quest.getProgress(questContext);
            const target = quest.target;
            const isCompleted = current >= target;
            const percent = Math.min(100, Math.round((current / target) * 100));

            return (
              <div
                key={qid}
                className={`quest-card ${isCompleted ? 'completed animate-pulse' : ''}`}
              >
                <div className="quest-card-top">
                  <div className="quest-badge-wrap">
                    <span className="quest-icon">{quest.icon}</span>
                    <div>
                      <div className="quest-title-row">
                        <span className="quest-name">
                          {quest.titleEn}
                        </span>
                        {isCompleted && (
                          <span className="quest-status-tag completed">
                            ✓ Completed
                          </span>
                        )}
                      </div>
                      <div className="quest-desc">
                        {quest.descEn}
                      </div>
                    </div>
                  </div>

                  {/* Reward Badge */}
                  <div className="quest-reward-pill">
                    <span className="reward-icon">🪙</span>
                    <span className="reward-val">+{quest.rewardCoins}</span>
                    {quest.rewardLandmarkUnlock && (
                      <span className="reward-extra-tag" title="Early unlock landmark building!">
                        + 🏯 Landmark
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Bar & Realtime Readout */}
                <div className="quest-progress-section">
                  <div className="quest-progress-track">
                    <div
                      className="quest-progress-fill"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="quest-progress-label">
                    <span>Real-time progress:</span>
                    <strong className="quest-progress-numbers">
                      {current} / {target} ({percent}%)
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Panel Footer */}
        <div className="quest-panel-footer">
          <div className="quest-footer-hint">
            <span>💡</span>
            <span>
              Upon reaching the goal, coins are automatically credited and a new mission takes its place!
            </span>
          </div>
          <button type="button" className="quest-btn-done" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
