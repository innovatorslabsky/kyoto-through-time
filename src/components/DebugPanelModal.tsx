import React, { useState, useEffect } from 'react';
import { TownState } from '../game/simulationEngine';
import { EraType, ERAS } from '../game/eraSystem';

interface DebugPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  townState: TownState;
  onApplyState: (updated: Partial<TownState>) => void;
}

export const DebugPanelModal: React.FC<DebugPanelModalProps> = ({
  isOpen,
  onClose,
  townState,
  onApplyState,
}) => {
  const [pop, setPop] = useState<number>(townState.population);
  const [coins, setCoins] = useState<number>(townState.coins);
  const [day, setDay] = useState<number>(townState.day);
  const [era, setEra] = useState<EraType>(townState.era || 'edo');

  useEffect(() => {
    if (isOpen) {
      setPop(townState.population);
      setCoins(townState.coins);
      setDay(townState.day);
      setEra(townState.era || 'edo');
    }
  }, [isOpen, townState]);

  if (!isOpen) return null;

  const handleApply = () => {
    onApplyState({
      population: Math.max(0, Number(pop) || 0),
      coins: Math.max(0, Number(coins) || 0),
      day: Math.max(1, Number(day) || 1),
      era,
    });
    onClose();
  };

  const setMeijiPreset = () => {
    setPop(150);
    setCoins(15000);
    setDay(240);
    onApplyState({
      population: 150,
      coins: 15000,
      day: 240,
      era: 'meiji',
    });
    onClose();
  };

  const setShowaPreset = () => {
    setPop(400);
    setCoins(50000);
    setDay(480);
    onApplyState({
      population: 400,
      coins: 50000,
      day: 480,
      era: 'showa',
    });
    onClose();
  };

  const setModernPreset = () => {
    setPop(800);
    setCoins(120000);
    setDay(720);
    onApplyState({
      population: 800,
      coins: 120000,
      day: 720,
      era: 'modern',
    });
    onClose();
  };

  const setResetEdoPreset = () => {
    setPop(0);
    setCoins(5000);
    setDay(1);
    setEra('edo');
    onApplyState({
      population: 0,
      coins: 5000,
      day: 1,
      era: 'edo',
    });
    onClose();
  };

  return (
    <div className="debug-modal-overlay" onClick={onClose}>
      <div className="debug-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="debug-modal-header">
          <div className="debug-header-title">
            <span>🛠️ Debug Control Panel</span>
          </div>
          <button type="button" className="debug-close-icon" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="debug-modal-body">
          {/* Main 3 Inputs + Apply Button as requested */}
          <div className="debug-section" id="debug-set-params-section">
            <h4 className="debug-sec-title">
              🎯 Set Parameters
            </h4>
            <div className="debug-inputs-grid">
              <div className="debug-field">
                <label htmlFor="debug-set-population">Set Population</label>
                <input
                  id="debug-set-population"
                  name="set-population"
                  placeholder="Set Population"
                  aria-label="Set Population"
                  type="number"
                  value={pop}
                  onChange={(e) => setPop(parseInt(e.target.value, 10) || 0)}
                  className="debug-num-input"
                  min="0"
                />
              </div>

              <div className="debug-field">
                <label htmlFor="debug-set-treasury">Set Treasury</label>
                <input
                  id="debug-set-treasury"
                  name="set-treasury"
                  placeholder="Set Treasury"
                  aria-label="Set Treasury"
                  type="number"
                  value={coins}
                  onChange={(e) => setCoins(parseInt(e.target.value, 10) || 0)}
                  className="debug-num-input"
                  min="0"
                />
              </div>

              <div className="debug-field">
                <label htmlFor="debug-set-day">Set Day</label>
                <input
                  id="debug-set-day"
                  name="set-day"
                  placeholder="Set Day"
                  aria-label="Set Day"
                  type="number"
                  value={day}
                  onChange={(e) => setDay(parseInt(e.target.value, 10) || 1)}
                  className="debug-num-input"
                  min="1"
                />
              </div>

              <div className="debug-field">
                <label htmlFor="debug-set-era">Era:</label>
                <select
                  id="debug-set-era"
                  value={era}
                  onChange={(e) => setEra(e.target.value as EraType)}
                  className="debug-select-input"
                >
                  <option value="edo">🏯 Edo Period (×1.0)</option>
                  <option value="meiji">🧱 Meiji Era (×1.3)</option>
                  <option value="showa">🏭 Showa Era (×1.7)</option>
                  <option value="modern">🌃 Modern Era (×2.2)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick 1-Click Presets */}
          <div className="debug-section">
            <h4 className="debug-sec-title">
              ⚡ One-Click Era Threshold Presets
            </h4>
            <div className="debug-presets-grid">
              <button
                type="button"
                className="debug-preset-btn meiji"
                onClick={setMeijiPreset}
                title="Pop: 150, Coins: 15,000, Day: 240"
              >
                <span className="preset-icon">🧱</span>
                <span className="preset-label">
                  <strong>Meiji Threshold</strong>
                  <small>Pop ≥150 • 15,000🪙 • Day 240</small>
                </span>
              </button>

              <button
                type="button"
                className="debug-preset-btn showa"
                onClick={setShowaPreset}
                title="Pop: 400, Coins: 50,000, Day: 480"
              >
                <span className="preset-icon">🏭</span>
                <span className="preset-label">
                  <strong>Showa Threshold</strong>
                  <small>Pop ≥400 • 50,000🪙 • Day 480</small>
                </span>
              </button>

              <button
                type="button"
                className="debug-preset-btn modern"
                onClick={setModernPreset}
                title="Pop: 800, Coins: 120,000, Day: 720"
              >
                <span className="preset-icon">🌃</span>
                <span className="preset-label">
                  <strong>Modern Threshold</strong>
                  <small>Pop ≥800 • 120,000🪙 • Day 720</small>
                </span>
              </button>

              <button
                type="button"
                className="debug-preset-btn edo"
                onClick={setResetEdoPreset}
                title="Pop: 0, Coins: 5,000, Day: 1, Era: Edo"
              >
                <span className="preset-icon">🏯</span>
                <span className="preset-label">
                  <strong>Reset to Edo Era</strong>
                  <small>Pop: 0 • 5,000🪙 • Day 1</small>
                </span>
              </button>
            </div>
          </div>

          {/* Quick Add Row */}
          <div className="debug-section">
            <div className="debug-quick-add-row">
              <span className="quick-add-label">Quick Add:</span>
              <button
                type="button"
                className="debug-pill-btn"
                onClick={() => setCoins((prev) => prev + 10000)}
              >
                +10,000🪙
              </button>
              <button
                type="button"
                className="debug-pill-btn"
                onClick={() => setPop((prev) => prev + 50)}
              >
                +50 Pop
              </button>
              <button
                type="button"
                className="debug-pill-btn"
                onClick={() => setDay((prev) => prev + 60)}
              >
                +60 Days
              </button>
            </div>
          </div>
        </div>

        <div className="debug-modal-footer">
          <button type="button" className="debug-cancel-btn" onClick={onClose}>
            Close
          </button>
          <button type="button" className="debug-apply-btn" onClick={handleApply}>
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};
