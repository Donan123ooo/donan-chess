import React from 'react';
import { Droplets, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import type {
  AnimationStyle,
  AppThemeId,
  BoardThemeId,
  CoordMode,
  LiquidGlassIntensity,
  PieceStyle,
  UserSettings,
} from '../types/chess';
import { APP_THEMES, BOARD_THEMES } from '../data/themes';
import { t } from '../i18n/translations';
import { ChessPiece } from './pieces/ChessPiece';

interface SettingsModalProps {
  settings: UserSettings;
  onChange: (next: UserSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onChange, onClose }) => {
  const lang = settings.language;
  const activeAppTheme = APP_THEMES[settings.appTheme] ?? APP_THEMES['classic-dark'];
  const isGlassOn = Boolean(settings.liquidGlass || activeAppTheme.isGlass);

  const update = <K extends keyof UserSettings>(key: K, val: UserSettings[K]) => {
    onChange({ ...settings, [key]: val });
  };

  const toggleLiquidGlass = () => {
    if (isGlassOn) {
      onChange({
        ...settings,
        liquidGlass: false,
        appTheme: activeAppTheme.isGlass ? 'classic-dark' : settings.appTheme,
      });
    } else {
      onChange({
        ...settings,
        liquidGlass: true,
      });
    }
  };

  const ToggleRow: React.FC<{
    label: string;
    checked: boolean;
    onToggle: (v: boolean) => void;
  }> = ({ label, checked, onToggle }) => (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onToggle(!checked)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle(!checked);
        }
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '7px 0',
        cursor: 'pointer',
        fontSize: 13.5,
        fontWeight: 600,
        color: 'var(--text-primary)',
      }}
    >
      <span>{label}</span>
      <span className={`cm-switch ${checked ? 'is-on' : ''}`} aria-checked={checked}>
        <span className="cm-switch-thumb" />
      </span>
    </div>
  );

  const previewBoardTheme = BOARD_THEMES[settings.boardTheme] ?? BOARD_THEMES['chessigma-blue'];

  return (
    <div
      className="settings-modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.68)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="glass-modal-card settings-modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 520,
          maxHeight: '90vh',
          background: 'var(--bg-panel)',
          color: 'var(--text-primary)',
          borderRadius: 10,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid var(--border-strong)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.65)',
        }}
      >
        <div
          style={{
            padding: '14px 18px',
            background: 'var(--bg-panel-header)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 17, fontWeight: 800 }}>{t(lang, 'settingsTitle')}</span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          {/* iPhone / iOS Liquid Glass Customization Card */}
          <div
            style={{
              background: isGlassOn
                ? 'linear-gradient(135deg, rgba(10, 132, 255, 0.16), rgba(99, 102, 241, 0.12))'
                : 'var(--bg-panel-elevated)',
              borderRadius: 14,
              padding: '12px 14px',
              border: isGlassOn
                ? '1.5px solid var(--accent-green)'
                : '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              boxShadow: isGlassOn ? '0 6px 20px rgba(10, 132, 255, 0.16)' : undefined,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9, flex: 1 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 9,
                    background: isGlassOn ? 'var(--accent-green)' : 'var(--bg-surface)',
                    color: isGlassOn ? '#ffffff' : 'var(--accent-green)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Droplets size={17} />
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--text-primary)' }}>
                    {t(lang, 'liquidGlassTitle')}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.35, marginTop: 2 }}>
                    {t(lang, 'liquidGlassDesc')}
                  </div>
                </div>
              </div>

              {/* iOS Pill Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={isGlassOn}
                aria-label={t(lang, 'liquidGlassToggle')}
                onClick={toggleLiquidGlass}
                style={{
                  width: 48,
                  height: 28,
                  borderRadius: 999,
                  border: '1px solid var(--border-strong)',
                  padding: 3,
                  background: isGlassOn ? '#34c759' : 'var(--bg-surface)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: isGlassOn ? 'flex-end' : 'flex-start',
                  transition: 'background-color 0.2s ease',
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: '#ffffff',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.32)',
                  }}
                />
              </button>
            </div>

            {/* 3 Quick iOS Liquid Glass Presets */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...settings,
                    liquidGlass: false,
                    appTheme: activeAppTheme.isGlass ? 'classic-dark' : settings.appTheme,
                  })
                }
                style={{
                  height: 32,
                  borderRadius: 9,
                  background: !isGlassOn ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  border: !isGlassOn ? '1.5px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {t(lang, 'glassPresetOff')}
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...settings,
                    liquidGlass: true,
                    appTheme: 'liquid-glass-dark',
                  })
                }
                style={{
                  height: 32,
                  borderRadius: 9,
                  background:
                    isGlassOn && settings.appTheme === 'liquid-glass-dark'
                      ? 'var(--accent-soft)'
                      : 'var(--bg-surface)',
                  border:
                    isGlassOn && settings.appTheme === 'liquid-glass-dark'
                      ? '1.5px solid var(--accent-green)'
                      : '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {t(lang, 'glassPresetDark')}
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...settings,
                    liquidGlass: true,
                    appTheme: 'liquid-glass-light',
                  })
                }
                style={{
                  height: 32,
                  borderRadius: 9,
                  background:
                    isGlassOn && settings.appTheme === 'liquid-glass-light'
                      ? 'var(--accent-soft)'
                      : 'var(--bg-surface)',
                  border:
                    isGlassOn && settings.appTheme === 'liquid-glass-light'
                      ? '1.5px solid var(--accent-green)'
                      : '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {t(lang, 'glassPresetLight')}
              </button>
            </div>

            {isGlassOn && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-secondary)' }}>
                  {t(lang, 'liquidGlassIntensity')}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['subtle', 'vivid'] as LiquidGlassIntensity[]).map((level) => {
                    const active = (settings.liquidGlassIntensity || 'vivid') === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => update('liquidGlassIntensity', level)}
                        style={{
                          height: 26,
                          padding: '0 10px',
                          borderRadius: 999,
                          background: active ? 'var(--accent-green)' : 'var(--bg-surface)',
                          border: active ? '1px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                          color: active ? '#ffffff' : 'var(--text-primary)',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {t(lang, `glass_${level}`)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* App UI Themes (10 Themes) */}
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
              {t(lang, 'appTheme')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
              {(Object.keys(APP_THEMES) as AppThemeId[]).map((id) => {
                const th = APP_THEMES[id];
                const active = settings.appTheme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => update('appTheme', id)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      border: active ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      fontSize: 12.5,
                      fontWeight: 700,
                      textAlign: 'left',
                    }}
                  >
                    <div
                      style={{
                        width: 30,
                        height: 22,
                        borderRadius: 5,
                        overflow: 'hidden',
                        display: 'flex',
                        border: '1px solid var(--border-strong)',
                        flexShrink: 0,
                      }}
                    >
                      <div style={{ width: '35%', background: th.bgSidebar }} />
                      <div style={{ width: '40%', background: th.bgMain }} />
                      <div style={{ width: '25%', background: th.accent }} />
                    </div>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>
                      {lang === 'vi' ? th.nameVi : th.nameEn}
                    </span>
                    {th.isGlass && (
                      <Droplets size={13} color="var(--accent-green)" style={{ flexShrink: 0 }} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Board Themes (12 Themes) */}
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
              {t(lang, 'boardTheme')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
              {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((id) => {
                const th = BOARD_THEMES[id];
                const active = settings.boardTheme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => update('boardTheme', id)}
                    style={{
                      padding: 7,
                      borderRadius: 7,
                      background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      border: active ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 4,
                        overflow: 'hidden',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gridTemplateRows: '1fr 1fr',
                        flexShrink: 0,
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div style={{ background: th.light }} />
                      <div style={{ background: th.dark }} />
                      <div style={{ background: th.dark }} />
                      <div style={{ background: th.light }} />
                    </div>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>
                      {lang === 'vi' ? th.nameVi : th.nameEn}
                    </span>
                    {id === 'liquid-glass' && (
                      <Droplets size={12} color="var(--accent-green)" style={{ flexShrink: 0 }} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live 6-Piece Horizontal Board Preview Strip */}
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
              {t(lang, 'boardPiecesPreview')}
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(6, 1fr)',
                borderRadius: 10,
                overflow: 'hidden',
                border: '1px solid var(--border-strong)',
              }}
            >
              {(['k', 'q', 'r', 'b', 'n', 'p'] as const).map((pt, idx) => (
                <div
                  key={pt}
                  style={{
                    aspectRatio: '1',
                    background: idx % 2 === 0 ? previewBoardTheme.light : previewBoardTheme.dark,
                    padding: '10%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ChessPiece
                    type={pt}
                    color={idx < 3 ? 'b' : 'w'}
                    style={settings.pieceStyle}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Animation Style */}
          <div>
            <div
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: 'var(--text-secondary)',
                marginBottom: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Sparkles size={14} color="var(--accent-green)" />
              <span>{t(lang, 'animationStyle')}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
              {(['snappy', 'smooth', 'cinematic', 'bouncy', 'warp', 'off'] as AnimationStyle[]).map((anim) => {
                const active = settings.animationStyle === anim;
                return (
                  <button
                    key={anim}
                    type="button"
                    onClick={() => update('animationStyle', anim)}
                    style={{
                      height: 34,
                      borderRadius: 6,
                      background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      border: active ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {t(lang, `anim_${anim}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Piece Style */}
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
              {t(lang, 'pieceStyle')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))', gap: 8 }}>
              {(['neo', 'classic', 'minimal', 'royal', 'neon', 'wood', 'crystal', 'pixel'] as PieceStyle[]).map((st) => {
                const active = settings.pieceStyle === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => update('pieceStyle', st)}
                    style={{
                      padding: '8px 6px',
                      borderRadius: 7,
                      background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      border: active ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <div style={{ display: 'flex', gap: 2 }}>
                      <div style={{ width: 28, height: 28 }}>
                        <ChessPiece type="n" color="w" style={st} />
                      </div>
                      <div style={{ width: 28, height: 28 }}>
                        <ChessPiece type="q" color="b" style={st} />
                      </div>
                    </div>
                    <span>{t(lang, `style_${st}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Coordinates */}
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
              {t(lang, 'coordinates')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {(['inside', 'outside', 'none'] as CoordMode[]).map((cm) => {
                const active = settings.coordMode === cm;
                return (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => update('coordMode', cm)}
                    style={{
                      height: 34,
                      borderRadius: 6,
                      background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      border: active ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {t(lang, `coord_${cm}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sound Controls */}
          <div style={{ background: 'var(--bg-panel-elevated)', borderRadius: 8, padding: '10px 12px', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                {settings.soundEnabled ? <Volume2 size={16} color="var(--accent-green)" /> : <VolumeX size={16} />}
                {t(lang, 'soundEffects')}
              </span>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => update('soundEnabled', e.target.checked)}
                style={{ width: 18, height: 18, accentColor: 'var(--accent-green)', cursor: 'pointer' }}
              />
            </div>
            {settings.soundEnabled && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t(lang, 'soundVolume')}</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.soundVolume}
                  onChange={(e) => update('soundVolume', parseFloat(e.target.value))}
                  style={{ flex: 1, accentColor: 'var(--accent-green)' }}
                />
              </div>
            )}
          </div>

          {/* Gameplay Toggles */}
          <div style={{ background: 'var(--bg-panel-elevated)', borderRadius: 8, padding: '8px 12px', border: '1px solid var(--border-subtle)' }}>
            <ToggleRow
              label={t(lang, 'showLegalMoves')}
              checked={settings.showLegalMoves}
              onToggle={(v) => update('showLegalMoves', v)}
            />
            <ToggleRow
              label={t(lang, 'allowPremoves')}
              checked={settings.allowPremoves}
              onToggle={(v) => update('allowPremoves', v)}
            />
            <ToggleRow
              label={t(lang, 'autoQueen')}
              checked={settings.autoQueen}
              onToggle={(v) => update('autoQueen', v)}
            />
            <ToggleRow
              label={t(lang, 'showEvalBar')}
              checked={settings.showEvalBar}
              onToggle={(v) => update('showEvalBar', v)}
            />
          </div>

          {/* Language */}
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
              {t(lang, 'languageLabel')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {(
                [
                  { id: 'vi', label: '🇻🇳 Tiếng Việt' },
                  { id: 'en', label: '🇺🇸 English' },
                ] as const
              ).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => update('language', l.id)}
                  style={{
                    height: 36,
                    borderRadius: 6,
                    background: settings.language === l.id ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    border: settings.language === l.id ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              paddingTop: 6,
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12,
              color: 'var(--text-muted)',
            }}
          >
            <span>Donan Chess v3.0 • Stockfish 19</span>
            <div style={{ display: 'flex', gap: 10 }}>
              <a href="/privacy" target="_blank" rel="noreferrer" style={{ color: 'var(--accent-green)' }}>
                Privacy
              </a>
              <a href="/delete-account" target="_blank" rel="noreferrer" style={{ color: '#f87171' }}>
                {t(lang, 'deleteAccountLink')}
              </a>
            </div>
          </div>
        </div>

        <div style={{ padding: '12px 18px', background: 'var(--bg-panel-header)', borderTop: '1px solid var(--border-subtle)' }}>
          <button
            type="button"
            className="btn-chess-primary"
            style={{ width: '100%', height: 40, fontSize: 14 }}
            onClick={onClose}
          >
            {t(lang, 'close')}
          </button>
        </div>
      </div>
    </div>
  );
};
