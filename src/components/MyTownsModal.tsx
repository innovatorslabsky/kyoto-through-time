import React, { useState, useEffect } from 'react';
import { TownState } from '../game/simulationEngine';
import { SavedTown, getAllSavedTowns, deleteTown, renameTown, createNewTown, exportTownAsJson, importTownFromJson } from '../game/storage';
import { getTownRank } from '../game/tileConfig';

interface MyTownsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTownId: string;
  currentTownState?: TownState;
  onSaveCurrent?: () => void;
  onSelectTown: (townId: string) => void;
  onTownCreated: (newTown: SavedTown) => void;
}

export const MyTownsModal: React.FC<MyTownsModalProps> = ({
  isOpen,
  onClose,
  currentTownId,
  currentTownState,
  onSaveCurrent,
  onSelectTown,
  onTownCreated,
}) => {
  const [towns, setTowns] = useState<SavedTown[]>(() => getAllSavedTowns());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [newTownName, setNewTownName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState('village');
  const [feedback, setFeedback] = useState<string | null>(null);

  const refreshList = () => {
    setTowns(getAllSavedTowns());
  };

  // Automatically refresh saved towns list whenever modal is opened
  useEffect(() => {
    if (isOpen) {
      refreshList();
    }
  }, [isOpen]);

  // Listen to town-saved events or storage events to refresh gallery cards metadata live
  useEffect(() => {
    const handleSaved = () => {
      refreshList();
    };
    window.addEventListener('isometric:town-saved', handleSaved);
    window.addEventListener('storage', handleSaved);
    return () => {
      window.removeEventListener('isometric:town-saved', handleSaved);
      window.removeEventListener('storage', handleSaved);
    };
  }, []);

  if (!isOpen) return null;

  const handleStartRename = (town: SavedTown) => {
    setEditingId(town.id);
    setEditName(town.name);
  };

  const handleSaveRename = (id: string) => {
    if (editName.trim()) {
      renameTown(id, editName.trim());
      setEditingId(null);
      refreshList();
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete town "${name}"? This action cannot be undone.`)) {
      deleteTown(id);
      refreshList();
    }
  };

  const handleCreateNew = () => {
    const presets = window.__isometricStudio ? window.__isometricStudio.getPresets() : null;
    const initialGrid = presets && presets[selectedPreset] ? presets[selectedPreset] : undefined;
    const created = createNewTown(newTownName.trim() || undefined, initialGrid);
    setIsCreating(false);
    setNewTownName('');
    refreshList();
    onTownCreated(created);
  };

  const handleExport = (town: SavedTown) => {
    const jsonStr = exportTownAsJson(town);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${town.name.toLowerCase().replace(/\s+/g, '-')}-${town.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const imported = importTownFromJson(content);
        refreshList();
        setFeedback(`✓ Successfully imported town "${imported.name}"!`);
        setTimeout(() => setFeedback(null), 3000);
      } catch (err: any) {
        alert('File import error: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="snapshot-modal-backdrop open" onClick={onClose}>
      <div className="my-towns-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="snapshot-modal-header">
          <div>
            <h2 className="snapshot-modal-title" style={{ fontFamily: 'var(--serif)', fontSize: '1.4rem' }}>
              🏛️ Gallery: My Towns
            </h2>
            <p className="snapshot-modal-subtitle">
              Auto-saved to browser • No login required • Multiple towns supported
            </p>
          </div>
          <button type="button" className="snapshot-modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        {feedback && <div className="modal-feedback-alert">{feedback}</div>}

        {/* Content Body */}
        <div className="my-towns-modal-body">
          {/* Action bar: Create new & Import & Save Current */}
          <div className="towns-top-actions">
            {!isCreating ? (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="snapshot-action-btn primary"
                  onClick={() => setIsCreating(true)}
                >
                  + New Town
                </button>
                <button
                  type="button"
                  className="snapshot-action-btn"
                  onClick={() => {
                    if (onSaveCurrent) {
                      onSaveCurrent();
                    }
                    refreshList();
                    setFeedback('✓ Saved current town with latest simulation stats!');
                    setTimeout(() => setFeedback(null), 3000);
                  }}
                  title="Save current town state"
                >
                  💾 Save Current Town
                </button>
              </div>
            ) : (
              <div className="create-town-form">
                <input
                  type="text"
                  className="town-name-input"
                  placeholder="New town name..."
                  value={newTownName}
                  onChange={(e) => setNewTownName(e.target.value)}
                  autoFocus
                />
                <select
                  className="sim-select"
                  value={selectedPreset}
                  onChange={(e) => setSelectedPreset(e.target.value)}
                >
                  <option value="village">Map: Living village</option>
                  <option value="riverside">Map: Riverside valley</option>
                  <option value="market">Map: Market capital</option>
                  <option value="spacious">Map: Multi-biome world</option>
                  <option value="meadow">Map: Clear to meadow</option>
                </select>
                <button type="button" className="snapshot-action-btn primary" onClick={handleCreateNew}>
                  Create
                </button>
                <button type="button" className="snapshot-action-btn" onClick={() => setIsCreating(false)}>
                  Cancel
                </button>
              </div>
            )}

            <label className="snapshot-action-btn file-import-label">
              📥 Import JSON
              <input type="file" accept=".json" onChange={handleImportFile} style={{ display: 'none' }} />
            </label>
          </div>

          {/* List of towns */}
          <div className="towns-cards-grid">
            {towns.length === 0 ? (
              <div className="empty-towns-msg">No saved towns yet. Start building your town!</div>
            ) : (
              towns.map((town) => {
                const isCurrent = town.id === currentTownId;
                const effectiveState = (isCurrent && currentTownState) ? {
                  ...town.state,
                  ...currentTownState,
                  rank: getTownRank(currentTownState.population || 0).rank,
                } : {
                  ...town.state,
                  rank: getTownRank(town.state.population || 0).rank,
                };
                const effectiveLastSaved = (isCurrent && currentTownState && currentTownState.lastSavedAt)
                  ? Math.max(town.lastSavedAt, currentTownState.lastSavedAt)
                  : town.lastSavedAt;
                const rank = getTownRank(effectiveState.population || 0);
                const lastSavedDate = new Date(effectiveLastSaved).toLocaleString('en-US', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div key={town.id} className={`town-card-item ${isCurrent ? 'current' : ''}`}>
                    <div className="town-card-header">
                      {editingId === town.id ? (
                        <div className="rename-box">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="town-name-input inline"
                            autoFocus
                          />
                          <button
                            type="button"
                            className="mini-icon-btn check"
                            onClick={() => handleSaveRename(town.id)}
                          >
                            ✓
                          </button>
                          <button
                            type="button"
                            className="mini-icon-btn cancel"
                            onClick={() => setEditingId(null)}
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <div className="town-card-title-row">
                          <h3 className="town-name">{town.name}</h3>
                          <button
                            type="button"
                            className="town-rename-link"
                            onClick={() => handleStartRename(town)}
                            title="Rename"
                          >
                            ✎
                          </button>
                          {isCurrent && <span className="current-badge">Active</span>}
                        </div>
                      )}
                      <span className="town-rank-pill">
                        {rank.icon} {rank.name}
                      </span>
                    </div>

                    <div className="town-card-stats">
                      <div className="stat-col">
                        <span className="stat-label">Population</span>
                        <span className="stat-value">👥 {effectiveState.population || 0}</span>
                      </div>
                      <div className="stat-col">
                        <span className="stat-label">Treasury</span>
                        <span className="stat-value">🪙 {(effectiveState.coins || 0).toLocaleString()}</span>
                      </div>
                      <div className="stat-col">
                        <span className="stat-label">Happiness</span>
                        <span className="stat-value">😊 {effectiveState.happiness || 75}%</span>
                      </div>
                      <div className="stat-col">
                        <span className="stat-label">Last Saved</span>
                        <span className="stat-value small">{lastSavedDate}</span>
                      </div>
                    </div>

                    <div className="town-card-actions">
                      {!isCurrent ? (
                        <button
                          type="button"
                          className="snapshot-action-btn primary small"
                          onClick={() => {
                            onSelectTown(town.id);
                            onClose();
                          }}
                        >
                          Play
                        </button>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span className="active-label">Current Town</span>
                          <button
                            type="button"
                            className="snapshot-action-btn small"
                            onClick={() => {
                              if (onSaveCurrent) {
                                onSaveCurrent();
                              }
                              refreshList();
                              setFeedback('✓ Successfully updated town stats!');
                              setTimeout(() => setFeedback(null), 2500);
                            }}
                            title="Save now and refresh card"
                          >
                            💾 Save Now
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        className="snapshot-action-btn small"
                        onClick={() => handleExport(town)}
                        title="Download JSON backup"
                      >
                        Export JSON
                      </button>

                      <button
                        type="button"
                        className="snapshot-action-btn danger small"
                        onClick={() => handleDelete(town.id, town.name)}
                        title="Delete this town"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="snapshot-modal-footer">
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', fontFamily: 'var(--mono)' }}>
            Auto-saves every 30 seconds • Data persists across tabs
          </span>
          <button type="button" className="snapshot-action-link" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
