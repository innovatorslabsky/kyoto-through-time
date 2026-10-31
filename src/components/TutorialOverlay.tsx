import React from 'react';

interface TutorialOverlayProps {
  step: 1 | 2 | 3 | 4 | null;
  onNext: () => void;
  onSkip: () => void;
  residentialCount: number;
  wellCount: number;
  population: number;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({
  step,
  onNext,
  onSkip,
  residentialCount,
  wellCount,
  population,
}) => {
  if (step === null) return null;

  const getStepData = () => {
    switch (step) {
      case 1:
        return {
          title: 'Step 1 / 4: Build Houses',
          text: 'Paint at least 3 houses (Machiya) from the palette.',
          progress: `${residentialCount}/3`,
          isDone: residentialCount >= 3,
          spotlightClass: 'spotlight-sidebar',
          targetLabel: 'House Palette',
          arrowPos: 'arrow-left',
        };
      case 2:
        return {
          title: 'Step 2 / 4: Fresh Water Well',
          text: 'Place 1 water well (D02) near homes to supply fresh water.',
          progress: `${wellCount}/1`,
          isDone: wellCount >= 1,
          spotlightClass: 'spotlight-well',
          targetLabel: 'D02 Water Well',
          arrowPos: 'arrow-left',
        };
      case 3:
        return {
          title: 'Step 3 / 4: Welcome Citizens',
          text: 'Keep time running and wait for your first citizens to move in.',
          progress: `${population} citizens`,
          isDone: population > 0,
          spotlightClass: 'spotlight-hud-pop',
          targetLabel: 'Population Meter',
          arrowPos: 'arrow-top',
        };
      case 4:
        return {
          title: 'Step 4 / 4: Explore Quests',
          text: 'Click the Quest button on the toolbar to check your starter missions.',
          progress: 'Awaiting Quest',
          isDone: false,
          spotlightClass: 'spotlight-hud-quest',
          targetLabel: 'Quest Button',
          arrowPos: 'arrow-top',
        };
    }
  };

  const currentStepData = getStepData();

  return (
    <div className="tutorial-container">
      {/* Floating Tutorial Guide Card */}
      <div className={`tutorial-card animate-slide-down ${currentStepData.arrowPos}`}>
        <div className="tutorial-card-header">
          <div className="tutorial-step-badge">
            <span className="tutorial-step-icon">🎯</span>
            <span className="tutorial-step-title">{currentStepData.title}</span>
          </div>
          <button
            type="button"
            className="tutorial-skip-btn"
            onClick={onSkip}
            title="Skip tutorial and claim 500 coins"
          >
            Skip (+500🪙)
          </button>
        </div>

        <div className="tutorial-card-body">
          <p className="tutorial-instruction-text">{currentStepData.text}</p>
          <div className="tutorial-progress-row">
            <span className="tutorial-progress-badge">
              Progress: <strong>{currentStepData.progress}</strong>
            </span>
            {currentStepData.isDone && (
              <button type="button" className="tutorial-next-btn" onClick={onNext}>
                Continue →
              </button>
            )}
          </div>
        </div>

        {/* Animated Directional Pointer Arrow */}
        <div className={`tutorial-pointer-arrow ${currentStepData.arrowPos}`}>
          <span className="pointer-icon">👉</span>
          <span className="pointer-text">{currentStepData.targetLabel}</span>
        </div>
      </div>
    </div>
  );
};
