import React, { useState } from 'react';
import { TownState, getSeasonInfo } from '../game/simulationEngine';
import { getTownRank, getTileConfig } from '../game/tileConfig';
import { ERAS, EraType, checkEraAdvancement } from '../game/eraSystem';
import { HelpModal } from './HelpModal';

interface SimulationHUDProps {
  state: TownState;
  onSetTaxRate: (rate: number) => void;
  onSetSpeed: (speed: 0 | 1 | 2) => void;
  onOpenMyTowns: () => void;
  onOpenQuests: () => void;
  onReplayTutorial: () => void;
  toastMessage: string | null;
  hoverInfo: {
    tileId: string;
    tileLabel?: string;
    tileDoc?: string;
    row?: number | null;
    col?: number | null;
    x: number;
    y: number;
    isMapCell?: boolean;
    hasWater?: boolean;
    isAbandoned?: boolean;
    isOnFire?: boolean;
    pop?: number;
  } | null;
  activeTool?: 'brush' | 'hand';
  onSetTool?: (tool: 'brush' | 'hand') => void;
  onOpenDebug?: () => void;
  onSaveTown?: () => void;
  showPedestrians?: boolean;
  onTogglePedestrians?: () => void;
}

export const SimulationHUD: React.FC<SimulationHUDProps> = ({
  state,
  onSetTaxRate,
  onSetSpeed,
  onOpenMyTowns,
  onOpenQuests,
  onReplayTutorial,
  toastMessage,
  hoverInfo,
  activeTool = 'brush',
  onSetTool,
  onOpenDebug,
  onSaveTown,
  showPedestrians = true,
  onTogglePedestrians,
}) => {
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const season = getSeasonInfo(state.day);
  const rank = getTownRank(state.population);
  const currentEra = (state.era || 'edo') as EraType;
  const eraCfg = ERAS[currentEra] || ERAS.edo;
  const nextEraInfo = checkEraAdvancement(state);
  const totalDays = ((state.year || 1) - 1) * 120 + (state.day || 1);

  // Helper for demand bars: convert -100..+100 to percentage
  const getDemandPercent = (val: number) => {
    return Math.max(0, Math.min(100, (val + 100) / 2));
  };

  const getDemandColor = (val: number, baseHue: number) => {
    if (val > 20) return `hsl(${baseHue}, 75%, 45%)`;
    if (val < -20) return `hsl(0, 65%, 50%)`;
    return `hsl(${baseHue}, 50%, 55%)`;
  };

  const activeQuestCount = state.activeQuestIds ? Math.min(3, state.activeQuestIds.length) : 3;

  return (
    <>
      {/* Harvest Festival Festive Banner */}
      {state.isHarvestFestival && (
        <div className="harvest-festival-banner animate-fade-in">
          <div className="festival-content">
            <span className="festival-icon">🌾</span>
            <span className="festival-text">
              <strong>Autumn Harvest Festival:</strong>{' '}
              Kingdom-wide festivities! Happiness +15 all realm ({state.harvestDaysLeft} days remaining)
            </span>
            <span className="festival-icon">🍁</span>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="sim-toast-message">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Simulation HUD Bar */}
      <div className="sim-hud-strip" id="sim-hud-strip">
        {/* Row 1 (Status): Town, Era, Treasury, Population */}
        <div className="hud-row hud-row-status">
          {/* Town Name & Rank */}
          <div
            className="sim-hud-group town-rank-box"
            onClick={onOpenMyTowns}
            title="Click to manage your towns"
          >
            <span className="rank-icon">{rank.icon}</span>
            <div className="rank-info">
              <div className="rank-title">
                {state.name} <span className="rank-tag">{rank.name}</span>
              </div>
              <div className="rank-sub">
                {rank.nextPop
                  ? `Goal: ${state.population}/${rank.nextPop} pop`
                  : 'Imperial Peak'}
              </div>
            </div>
          </div>

          <div className="sim-hud-divider" />

          {/* Era Progression Indicator */}
          <div
            className="sim-hud-group era-hud-box"
            onClick={onOpenDebug}
            title={
              `Current Era: ${eraCfg.nameEn} • Building Income ×${eraCfg.incomeMultiplier}\n${
                nextEraInfo.nextEraConfig
                  ? `Requirements for next era (${nextEraInfo.nextEraConfig.nameEn}):\n` +
                    `• Population: ${state.population}/${nextEraInfo.nextEraConfig.reqPop}\n` +
                    `• Treasury: ${state.coins.toLocaleString()}/${nextEraInfo.nextEraConfig.reqCoins.toLocaleString()} coins\n` +
                    `• Town Age: ${totalDays}/${nextEraInfo.nextEraConfig.reqDays} days (Year ${state.year}, Day ${state.day})\n(Click to open Debug Panel)`
                  : 'Achieved modern era peak!'
              }`
            }
          >
            <span className="era-icon">{eraCfg.icon}</span>
            <div className="era-info">
              <div className="era-title">
                {eraCfg.nameEn}
              </div>
              <div className="era-sub">
                {`Income ×${eraCfg.incomeMultiplier}`}
              </div>
            </div>
          </div>

          <div className="sim-hud-divider" />

          {/* Currency & Weekly Delta */}
          <div
            className="sim-hud-group hud-treasury-group"
            title={`Income: +${state.weeklyIncome} / Upkeep: -${state.weeklyUpkeep} weekly`}
          >
            <span className="hud-metric-label">Treasury</span>
            <div className="hud-metric-value coins-val">
              🪙 {state.coins.toLocaleString()}
              <span className={`delta-tag ${state.weeklyNet >= 0 ? 'positive' : 'negative'}`}>
                {state.weeklyNet >= 0 ? `+${state.weeklyNet}` : state.weeklyNet}/wk
              </span>
            </div>
          </div>

          <div className="sim-hud-divider" />

          {/* Population / Capacity */}
          <div
            className="sim-hud-group hud-pop-group"
            title={`Current population: ${state.population} / total capacity ${state.maxCapacity}`}
          >
            <span className="hud-metric-label">Population</span>
            <div className="hud-metric-value">
              👥 {state.population} <span className="hud-cap-text">/ {state.maxCapacity}</span>
            </div>
          </div>
        </div>

        <div className="sim-hud-divider hud-row-split-divider" />

        {/* Row 2 (Secondary Metrics): Happiness, Demand, Calendar, Tax */}
        <div className="hud-row hud-row-secondary">
          {/* Happiness */}
          <div
            className="sim-hud-group"
            title="Happiness index: impacts growth rate and abandonment risks"
          >
            <span className="hud-metric-label">Happiness</span>
            <div className="hud-metric-value happiness-val">
              {state.happiness >= 75 ? '😊' : state.happiness >= 45 ? '🙂' : '😟'} {state.happiness}%
            </div>
          </div>

          <div className="sim-hud-divider" />

          {/* Demand Bars (R, C, I/Civic) */}
          <div
            className="sim-hud-group demand-group"
            title="Development demand: Residential (R), Commercial (C), Civic/Services (S)"
          >
            <span className="hud-metric-label">Demand</span>
            <div className="demand-bars-row">
              <div
                className="demand-bar-wrap"
                title={`Residential Demand (R): ${
                  state.demandResidential > 0 ? '+' : ''
                }${state.demandResidential}`}
              >
                <span className="demand-tag">R</span>
                <div className="demand-track">
                  <div
                    className="demand-fill"
                    style={{
                      width: `${getDemandPercent(state.demandResidential)}%`,
                      backgroundColor: getDemandColor(state.demandResidential, 140),
                    }}
                  />
                </div>
              </div>

              <div
                className="demand-bar-wrap"
                title={`Commercial Demand (C): ${
                  state.demandCommercial > 0 ? '+' : ''
                }${state.demandCommercial}`}
              >
                <span className="demand-tag">C</span>
                <div className="demand-track">
                  <div
                    className="demand-fill"
                    style={{
                      width: `${getDemandPercent(state.demandCommercial)}%`,
                      backgroundColor: getDemandColor(state.demandCommercial, 210),
                    }}
                  />
                </div>
              </div>

              <div
                className="demand-bar-wrap"
                title={`Civic Demand (S): ${
                  state.demandCommunity > 0 ? '+' : ''
                }${state.demandCommunity}`}
              >
                <span className="demand-tag">S</span>
                <div className="demand-track">
                  <div
                    className="demand-fill"
                    style={{
                      width: `${getDemandPercent(state.demandCommunity)}%`,
                      backgroundColor: getDemandColor(state.demandCommunity, 38),
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="sim-hud-divider" />

          {/* Calendar & Season */}
          <div
            className="sim-hud-group date-group"
            title={`Year ${state.year}, Day ${state.day} (Day ${state.day}/120 of Year ${state.year} • ${totalDays} total days) • 30 days per season`}
          >
            <span className="hud-metric-label">Calendar</span>
            <div className="hud-metric-value date-val">
              <span className="season-icon">{season.icon}</span>
              <span>
                {season.name} (D. {season.dayInSeason}/30) • Y{state.year}
              </span>
            </div>
          </div>

          <div className="sim-hud-divider" />

          {/* Taxes Dropdown */}
          <div
            className="sim-hud-group tax-group"
            title="Tax rate 5% - 15%. Higher taxes yield more revenue but dampen demand and happiness"
          >
            <label htmlFor="sim-tax-select" className="hud-metric-label">
              Tax
            </label>
            <select
              id="sim-tax-select"
              className="sim-select"
              value={Math.round(state.taxRate * 100)}
              onChange={(e) => onSetTaxRate(Number(e.target.value) / 100)}
            >
              {[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((pct) => (
                <option key={pct} value={pct}>
                  {pct}% {pct === 9 ? '(Standard)' : pct > 10 ? '(High)' : '(Low)'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="sim-hud-divider hud-row-split-divider" />

        {/* Row 3 (Action Controls): Speed, Tools, Quests, Help, Debug, Save, My Towns */}
        <div className="hud-row hud-row-actions">
          {/* Speed Controls */}
          <div className="sim-hud-group speed-group">
            <span className="hud-metric-label">Speed</span>
            <div className="speed-btn-group">
              <button
                type="button"
                className={`sim-speed-btn ${state.speed === 0 ? 'active' : ''}`}
                onClick={() => onSetSpeed(0)}
                title="Pause time"
              >
                ⏸
              </button>
              <button
                type="button"
                className={`sim-speed-btn ${state.speed === 1 ? 'active' : ''}`}
                onClick={() => onSetSpeed(1)}
                title="Normal speed 1x"
              >
                1x
              </button>
              <button
                type="button"
                className={`sim-speed-btn ${state.speed === 2 ? 'active' : ''}`}
                onClick={() => onSetSpeed(2)}
                title="Fast speed 2x"
              >
                2x
              </button>
            </div>
          </div>

          <div className="sim-hud-divider" />

          {/* Tool Mode: Paint (V) vs Hand (H) */}
          <div className="sim-hud-group tool-hud-group">
            <span className="hud-metric-label">Tool</span>
            <div className="hud-tool-toggle" role="group" aria-label="Tool mode">
              <button
                type="button"
                className={`hud-tool-btn ${activeTool === 'brush' ? 'active' : ''}`}
                onClick={() => onSetTool?.('brush')}
                title="Paint / Build (Keys V or Esc)"
              >
                <span className="tool-hud-icon">🖌️</span>
                <span className="tool-hud-text">Build (V)</span>
              </button>
              <button
                type="button"
                className={`hud-tool-btn ${activeTool === 'hand' ? 'active' : ''}`}
                onClick={() => onSetTool?.('hand')}
                title="Hand / Pan map (Key H)"
              >
                <span className="tool-hud-icon">✋</span>
                <span className="tool-hud-text">Pan (H)</span>
              </button>
            </div>
          </div>

          <div className="sim-hud-divider" />

          {/* Quest Panel Trigger Button */}
          <div className="sim-hud-group">
            <button
              type="button"
              className="hud-quest-btn"
              id="hud-quest-trigger-btn"
              onClick={onOpenQuests}
              title="Open Quest Missions"
            >
              <span className="hud-quest-icon">📜</span>
              <span className="hud-quest-text">Quests</span>
              <span className="hud-quest-badge">{activeQuestCount}</span>
            </button>
          </div>

          <div className="sim-hud-divider" />

          {/* Pedestrians Visual Toggle Button */}
          <div className="sim-hud-group">
            <button
              type="button"
              className={`hud-pedestrians-btn ${showPedestrians ? 'active' : ''}`}
              id="hud-pedestrians-toggle-btn"
              onClick={onTogglePedestrians}
              title={
                showPedestrians
                  ? 'Townspeople pedestrians: ON (Click to hide)'
                  : 'Townspeople pedestrians: OFF (Click to show)'
              }
              aria-label="Toggle walking pedestrians"
            >
              <span className="hud-ped-icon">🚶</span>
              <span className="hud-ped-text">Walkers: {showPedestrians ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="sim-hud-divider" />

          {/* Help & How-To-Play Button */}
          <div className="sim-hud-group">
            <button
              type="button"
              className="hud-help-btn"
              onClick={() => setIsHelpOpen(true)}
              title="Help & How to Play"
            >
              ?
            </button>
          </div>

          <div className="sim-hud-divider" />

          {/* Debug Panel Trigger Button */}
          <div className="sim-hud-group">
            <button
              type="button"
              className="hud-debug-btn"
              onClick={onOpenDebug}
              title="Open Debug & Era Control Panel (Key ~)"
            >
              🛠️ Debug
            </button>
          </div>

          <div className="sim-hud-divider" />

          {/* Save Town & Gallery / My Towns Button */}
          <div className="sim-hud-group" style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
            {onSaveTown && (
              <button
                type="button"
                className="my-towns-trigger-btn"
                onClick={onSaveTown}
                title="Save current town now"
                style={{ background: '#22543d', borderColor: '#2f855a' }}
              >
                💾 Save
              </button>
            )}
            <button
              type="button"
              className="my-towns-trigger-btn"
              onClick={onOpenMyTowns}
              title="Manage your saved towns"
            >
              My Towns →
            </button>
          </div>
        </div>
      </div>

      {/* Floating Hover Tooltip */}
      {hoverInfo && (
        <div
          className="sim-hover-tooltip"
          style={{
            left: Math.min(window.innerWidth - 240, Math.max(10, hoverInfo.x + 14)),
            top: Math.min(window.innerHeight - 150, Math.max(54, hoverInfo.y + 14)),
          }}
        >
          {(() => {
            const cfg = getTileConfig(hoverInfo.tileId);
            return (
              <>
                <div className="tooltip-head">
                  <span className="tooltip-title">{hoverInfo.tileLabel || hoverInfo.tileId}</span>
                  <span className="tooltip-tag">{cfg.categoryLabel}</span>
                </div>

                <div className="tooltip-meta-grid">
                  <div>
                    <span className="tt-label">Cost:</span>
                    <span className="tt-val coins-val">🪙 {cfg.cost}</span>
                  </div>
                  <div>
                    <span className="tt-label">Upkeep:</span>
                    <span className="tt-val">{cfg.upkeep > 0 ? `-${cfg.upkeep}/wk` : '0'}</span>
                  </div>
                  {cfg.maxPop && (
                    <div>
                      <span className="tt-label">Capacity:</span>
                      <span className="tt-val">👥 {cfg.maxPop} pop</span>
                    </div>
                  )}
                  {cfg.jobs && (
                    <div>
                      <span className="tt-label">Jobs:</span>
                      <span className="tt-val">🛠️ {cfg.jobs}</span>
                    </div>
                  )}
                  {cfg.isWell && (
                    <div className="tt-span-2">
                      <span className="tt-val" style={{ color: '#339af0' }}>
                        💧 Water Well (radius 4 cells)
                      </span>
                    </div>
                  )}
                  {cfg.isFireStation && (
                    <div className="tt-span-2">
                      <span className="tt-val" style={{ color: '#ff6b6b' }}>
                        🚒 Watchtower (radius 6 cells)
                      </span>
                    </div>
                  )}
                </div>

                {hoverInfo.isMapCell && (
                  <div className="tooltip-status-box">
                    <div className="tt-status-row">
                      <span>Position: [{hoverInfo.row}, {hoverInfo.col}]</span>
                      {hoverInfo.pop !== undefined && <span>Pop: {hoverInfo.pop}/{cfg.maxPop || 6}</span>}
                    </div>
                    {hoverInfo.isOnFire && <div className="tt-alert fire">🔥 Fire raging!</div>}
                    {hoverInfo.isAbandoned && <div className="tt-alert abandoned">⚠️ Abandoned!</div>}
                    {cfg.category === 'residential' && !hoverInfo.isOnFire && !hoverInfo.isAbandoned && (
                      <div className={`tt-water-status ${hoverInfo.hasWater ? 'ok' : 'warn'}`}>
                        {hoverInfo.hasWater
                          ? '💧 Fresh water supplied'
                          : '❌ No water (needs well <= 4 cells)'}
                      </div>
                    )}
                  </div>
                )}

                {hoverInfo.tileDoc && <div className="tooltip-doc">{hoverInfo.tileDoc}</div>}
              </>
            );
          })()}
        </div>
      )}

      {/* Comprehensive Help & How-to-Play Modal */}
      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onReplayTutorial={onReplayTutorial}
      />
    </>
  );
};
