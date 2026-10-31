import React from 'react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReplayTutorial: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({
  isOpen,
  onClose,
  onReplayTutorial,
}) => {
  if (!isOpen) return null;

  return (
    <div className="help-modal-overlay" onClick={onClose}>
      <div className="help-modal-card animate-fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="help-modal-header">
          <div className="help-header-title">
            <span>🏯 How to Play Kyoto Builder</span>
          </div>
          <button
            type="button"
            className="help-close-icon"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="help-modal-body">
          <div className="help-guide-grid">
            <div className="help-guide-item">
              <div className="help-guide-icon">🖌️</div>
              <div className="help-guide-content">
                <strong>Build & Demolish</strong>
                <p>
                  Select tiles from the palette and click or drag on the map. Press <code>V</code> or <code>Esc</code> to switch to the Build tool. Painting Wildflower Meadow (D12) over existing tiles demolishes them and refunds 40% of their construction cost.
                </p>
              </div>
            </div>

            <div className="help-guide-item">
              <div className="help-guide-icon">✋</div>
              <div className="help-guide-content">
                <strong>Pan & Zoom Camera</strong>
                <p>
                  Press <code>H</code> to toggle the Hand tool, or hold <code>Space</code> / drag with right-click to pan across the realm. Scroll the mouse wheel or click the <code>+</code> / <code>−</code> buttons on the top bar to zoom.
                </p>
              </div>
            </div>

            <div className="help-guide-item">
              <div className="help-guide-icon">⏸️</div>
              <div className="help-guide-content">
                <strong>Simulation Speed</strong>
                <p>
                  Control the passage of time with Pause (⏸), Normal (1x), and Fast (2x) buttons. In normal speed, each real-world second equals 1 game day. 30 days make a season, and 120 days make a year.
                </p>
              </div>
            </div>

            <div className="help-guide-item">
              <div className="help-guide-icon">💰</div>
              <div className="help-guide-content">
                <strong>Taxes & Treasury</strong>
                <p>
                  Adjust tax rates between 5% and 15%. Lower taxes stimulate residential and commercial demand while raising happiness; higher taxes boost weekly treasury revenue but may stifle immigration.
                </p>
              </div>
            </div>

            <div className="help-guide-item">
              <div className="help-guide-icon">🧱</div>
              <div className="help-guide-content">
                <strong>Historical Eras & Multipliers</strong>
                <p>
                  Fulfill population, treasury, and day milestones to evolve your kingdom:
                  <br />• <strong>Edo Period</strong>: Traditional timber Machiya (×1.0 income)
                  <br />• <strong>Meiji Era</strong>: Red brick schools, gas lamps, rail (×1.3 income)
                  <br />• <strong>Showa Era</strong>: Concrete Danchi housing, neon shops (×1.7 income)
                  <br />• <strong>Modern Era</strong>: Glass towers, hotels, Shinkansen (×2.2 income)
                </p>
              </div>
            </div>

            <div className="help-guide-item">
              <div className="help-guide-icon">💧</div>
              <div className="help-guide-content">
                <strong>Water Wells & Fire Watch</strong>
                <p>
                  Homes need a Water Well (D02) within 4 tiles to attract citizens. Wooden buildings require coverage from a Watchtower (B08) within 6 tiles to prevent and extinguish fires.
                </p>
              </div>
            </div>

            <div className="help-guide-item">
              <div className="help-guide-icon">📜</div>
              <div className="help-guide-content">
                <strong>Kingdom Quests</strong>
                <p>
                  Click the Quests button on the toolbar to view 3 active missions. Completing quests grants coin rewards and early landmark construction privileges.
                </p>
              </div>
            </div>

            <div className="help-guide-item">
              <div className="help-guide-icon">💾</div>
              <div className="help-guide-content">
                <strong>Saving & Managing Towns</strong>
                <p>
                  Towns automatically save every 30 seconds. Click "Save" to save instantly, or click "My Towns" to manage multiple kingdoms, create new towns, or export/import JSON blueprints.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="help-modal-footer">
          <button
            type="button"
            className="help-replay-btn"
            onClick={() => {
              onClose();
              onReplayTutorial();
            }}
          >
            🔄 Replay Tutorial (4 Steps)
          </button>
          <button type="button" className="help-modal-close-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
