import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  Code2,
  Contrast,
  Crown,
  Download,
  Droplets,
  FileText,
  Globe,
  Grid2x2,
  Info,
  Languages,
  LogIn,
  LogOut,
  Monitor,
  Music,
  Share2,
  Settings as SettingsIcon,
  Smartphone,
  Sparkles,
  Target,
  User,
  Zap,
} from 'lucide-react';
import type {
  AnimationStyle,
  AppThemeId,
  BoardThemeId,
  CoordMode,
  LiquidGlassIntensity,
  OnlineUserSummary,
  PieceColor,
  PieceStyle,
  PieceType,
  UserSettings,
} from '../types/chess';
import { APP_THEMES, BOARD_THEMES } from '../data/themes';
import { t } from '../i18n/translations';
import { onlineClient } from '../online/client';
import { ChessPiece } from './pieces/ChessPiece';

interface SettingsModalProps {
  settings: UserSettings;
  onlineUser?: OnlineUserSummary | null;
  onChange: (next: UserSettings) => void;
  onOpenProfile?: () => void;
  onOpenAuth?: (tab: 'login' | 'register') => void;
  onLogout?: () => Promise<void>;
  onClose: () => void;
}

const PREVIEW_ROWS: Array<Array<{ type: PieceType; color: PieceColor }>> = [
  [
    { type: 'n', color: 'b' },
    { type: 'b', color: 'b' },
    { type: 'r', color: 'b' },
    { type: 'q', color: 'b' },
    { type: 'k', color: 'b' },
  ],
  Array.from({ length: 5 }, () => ({ type: 'p' as PieceType, color: 'b' as PieceColor })),
  Array.from({ length: 5 }, () => ({ type: 'p' as PieceType, color: 'w' as PieceColor })),
  [
    { type: 'n', color: 'w' },
    { type: 'b', color: 'w' },
    { type: 'r', color: 'w' },
    { type: 'q', color: 'w' },
    { type: 'k', color: 'w' },
  ],
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onlineUser,
  onChange,
  onOpenProfile,
  onOpenAuth,
  onLogout,
  onClose,
}) => {
  const lang = settings.language;
  const activeAppTheme = APP_THEMES[settings.appTheme] ?? APP_THEMES['checkmate-navy'];
  const previewBoardTheme = BOARD_THEMES[settings.boardTheme] ?? BOARD_THEMES.tivoli;
  const isGlassOn = Boolean(settings.liquidGlass || activeAppTheme.isGlass);

  const [themeExpanded, setThemeExpanded] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [installExpanded, setInstallExpanded] = useState(false);
  const downloadBase = onlineClient.getHttpBaseUrl();
  const androidDownloadUrl = `${downloadBase}/download/android`;
  const windowsDownloadUrl = `${downloadBase}/download/windows`;

  const update = <K extends keyof UserSettings>(key: K, val: UserSettings[K]) => {
    onChange({ ...settings, [key]: val });
  };

  const toggleLiquidGlass = () => {
    if (isGlassOn) {
      onChange({
        ...settings,
        liquidGlass: false,
        appTheme: activeAppTheme.isGlass ? 'checkmate-navy' : settings.appTheme,
      });
    } else {
      onChange({
        ...settings,
        liquidGlass: true,
      });
    }
  };

  const SectionHeading: React.FC<{ title: string }> = ({ title }) => (
    <div
      style={{
        fontSize: 13.5,
        fontWeight: 800,
        color: '#5eead4',
        paddingBottom: 6,
        marginTop: 4,
        borderBottom: '1px solid rgba(167, 243, 208, 0.16)',
      }}
    >
      {title}
    </div>
  );

  const ToggleRow: React.FC<{
    icon: React.ReactNode;
    label: string;
    checked: boolean;
    hint?: boolean;
    onToggle: (v: boolean) => void;
  }> = ({ icon, label, checked, hint, onToggle }) => (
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
        gap: 12,
        padding: '10px 2px',
        cursor: 'pointer',
        color: '#ffffff',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0, flex: 1 }}>
        <span style={{ color: '#5eead4', display: 'flex', flexShrink: 0 }}>{icon}</span>
        <span
          style={{
            fontSize: 14.5,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        {hint && <Info size={16} color="#94a3b8" />}
        <span className={`cm-switch ${checked ? 'is-on' : ''}`} aria-checked={checked}>
          <span className="cm-switch-thumb" />
        </span>
      </div>
    </div>
  );

  const PIECE_STYLES: PieceStyle[] = [
    'neo',
    'classic',
    'minimal',
    'royal',
    'neon',
    'wood',
    'crystal',
    'pixel',
    'emerald',
    'onyx',
    'glacier',
    'sakura',
    'stone3d',
  ];
  const ANIM_STYLES: AnimationStyle[] = [
    'snappy',
    'smooth',
    'cinematic',
    'bouncy',
    'warp',
    'float',
    'ripple',
    'zoom',
    'off',
  ];

  return (
    <div
      className="settings-modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(4, 10, 18, 0.78)',
        backdropFilter: 'blur(4px)',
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
          maxWidth: 500,
          maxHeight: '92dvh',
          background: '#0e1721',
          color: '#ffffff',
          borderRadius: 14,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid rgba(167, 243, 208, 0.2)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.72)',
        }}
      >
        {/* Checkmate Settings Header */}
        <div
          style={{
            height: 'calc(54px + env(safe-area-inset-top, 0px))',
            padding: 'env(safe-area-inset-top, 0px) 14px 0',
            background: '#12202c',
            borderBottom: '1px solid rgba(167, 243, 208, 0.16)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={21} />
          </button>
          <SettingsIcon size={19} color="#5eead4" />
          <span style={{ fontSize: 18, fontWeight: 800, flex: 1 }}>{t(lang, 'navSettings')}</span>
        </div>

        {/* Scrollable Content */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '14px 16px calc(26px + env(safe-area-inset-bottom, 0px))',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {/* SECTION 1: GENERAL (Chung) */}
          <SectionHeading title={t(lang, 'settingsGeneral')} />

          {/* Theme Row (Tap to expand themes + Liquid Glass) */}
          <div>
            <button
              type="button"
              onClick={() => setThemeExpanded((v) => !v)}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                color: '#ffffff',
                padding: '8px 2px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <Contrast size={20} color="#5eead4" style={{ flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>{t(lang, 'appTheme')}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 1 }}>
                  {lang === 'vi' ? activeAppTheme.nameVi : activeAppTheme.nameEn}
                  {isGlassOn ? ' • Liquid Glass' : ''}
                </div>
              </div>
            </button>

            {themeExpanded && (
              <div
                className="cm-accordion-reveal"
                style={{
                  marginTop: 6,
                  marginBottom: 6,
                  padding: 10,
                  borderRadius: 12,
                  background: '#101d29',
                  border: '1px solid rgba(167, 243, 208, 0.18)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
                  {(Object.keys(APP_THEMES) as AppThemeId[]).map((id) => {
                    const th = APP_THEMES[id];
                    const active = settings.appTheme === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...settings,
                            appTheme: id,
                            liquidGlass: th.isGlass ? true : settings.liquidGlass,
                          })
                        }
                        style={{
                          padding: '6px 8px',
                          borderRadius: 8,
                          background: active ? 'rgba(52, 211, 153, 0.18)' : '#0d1a24',
                          border: active ? '1.5px solid #5eead4' : '1px solid rgba(167, 243, 208, 0.14)',
                          color: '#ffffff',
                          fontSize: 11.5,
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: 4,
                            background: th.bgMain,
                            border: `2px solid ${th.accent}`,
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {lang === 'vi' ? th.nameVi : th.nameEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div
                  style={{
                    paddingTop: 8,
                    borderTop: '1px solid rgba(167, 243, 208, 0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: 12.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Droplets size={14} color="#5eead4" />
                    {t(lang, 'liquidGlassToggle')}
                  </span>
                  <button
                    type="button"
                    className={`cm-switch ${isGlassOn ? 'is-on' : ''}`}
                    onClick={toggleLiquidGlass}
                  >
                    <span className="cm-switch-thumb" />
                  </button>
                </div>

                {isGlassOn && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {(['subtle', 'vivid'] as LiquidGlassIntensity[]).map((modeId) => {
                      const active = (settings.liquidGlassIntensity || 'vivid') === modeId;
                      return (
                        <button
                          key={modeId}
                          type="button"
                          onClick={() => update('liquidGlassIntensity', modeId)}
                          style={{
                            height: 28,
                            borderRadius: 7,
                            background: active ? 'rgba(52, 211, 153, 0.18)' : '#0d1a24',
                            border: active ? '1px solid #5eead4' : '1px solid rgba(167, 243, 208, 0.14)',
                            color: '#ffffff',
                            fontSize: 11.5,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {t(lang, `glass_${modeId}`)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Language Row */}
          <button
            type="button"
            onClick={() => update('language', lang === 'vi' ? 'en' : 'vi')}
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              padding: '8px 2px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <Languages size={20} color="#5eead4" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14.5, fontWeight: 600 }}>{t(lang, 'languageLabel')}</div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 1 }}>
                {lang === 'vi' ? 'Tiếng Việt (nhấn để đổi English)' : 'English (tap for Tiếng Việt)'}
              </div>
            </div>
          </button>

          {/* Sound Toggle + Volume Slider */}
          <div>
            <ToggleRow
              icon={<Music size={20} />}
              label={t(lang, 'soundEffects')}
              checked={settings.soundEnabled}
              onToggle={(v) => update('soundEnabled', v)}
            />
            {settings.soundEnabled && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 2px 6px 34px' }}>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.soundVolume}
                  onChange={(e) => update('soundVolume', Number(e.target.value))}
                  style={{ flex: 1, accentColor: '#5eead4', cursor: 'pointer' }}
                />
                <span style={{ fontSize: 11.5, color: '#94a3b8', minWidth: 34, textAlign: 'right' }}>
                  {Math.round(settings.soundVolume * 100)}%
                </span>
              </div>
            )}
          </div>

          {/* Animation Style Compact Selector */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '6px 2px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Sparkles size={20} color="#5eead4" />
              <span style={{ fontSize: 14.5, fontWeight: 600 }}>{t(lang, 'animationStyle')}</span>
            </div>
            <select
              value={settings.animationStyle}
              onChange={(e) => update('animationStyle', e.target.value as AnimationStyle)}
              style={{
                background: '#13202b',
                color: '#ffffff',
                border: '1px solid rgba(167, 243, 208, 0.22)',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {ANIM_STYLES.map((anim) => (
                <option key={anim} value={anim}>
                  {t(lang, `anim_${anim}`)}
                </option>
              ))}
            </select>
          </div>

          {/* SECTION 2: BOARD & PIECES WITH 5x4 LIVE PREVIEW */}
          <SectionHeading title={t(lang, 'boardPiecesPreview')} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, paddingTop: 2 }}>
            <div>
              <div style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', marginBottom: 4 }}>
                {t(lang, 'boardSelectLabel')}
              </div>
              <select
                value={settings.boardTheme}
                onChange={(e) => update('boardTheme', e.target.value as BoardThemeId)}
                style={{
                  width: '100%',
                  height: 38,
                  background: '#13202b',
                  color: '#ffffff',
                  border: '1px solid rgba(167, 243, 208, 0.2)',
                  borderRadius: 10,
                  padding: '0 10px',
                  fontSize: 13.5,
                  fontWeight: 700,
                }}
              >
                {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((bid) => (
                  <option key={bid} value={bid}>
                    {lang === 'vi' ? BOARD_THEMES[bid].nameVi : BOARD_THEMES[bid].nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', marginBottom: 4 }}>
                {t(lang, 'pieceSelectLabel')}
              </div>
              <select
                value={settings.pieceStyle}
                onChange={(e) => update('pieceStyle', e.target.value as PieceStyle)}
                style={{
                  width: '100%',
                  height: 38,
                  background: '#13202b',
                  color: '#ffffff',
                  border: '1px solid rgba(167, 243, 208, 0.2)',
                  borderRadius: 10,
                  padding: '0 10px',
                  fontSize: 13.5,
                  fontWeight: 700,
                }}
              >
                {PIECE_STYLES.map((st) => (
                  <option key={st} value={st}>
                    {t(lang, `style_${st}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 5x4 Live Chessboard & Piece Preview Card */}
          <div
            style={{
              width: '100%',
              maxWidth: 274,
              margin: '6px auto 4px',
              padding: 10,
              borderRadius: 16,
              background: '#172834',
              border: '1px solid rgba(167, 243, 208, 0.22)',
              boxShadow: '0 10px 26px rgba(0, 0, 0, 0.38)',
            }}
          >
            <div
              key={`${settings.boardTheme}-${settings.pieceStyle}`}
              className="cm-preview-pop"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gridTemplateRows: 'repeat(4, 1fr)',
                borderRadius: 8,
                overflow: 'hidden',
              }}
            >
              {PREVIEW_ROWS.map((rowPieces, rIdx) =>
                rowPieces.map((piece, cIdx) => {
                  const isLight = (rIdx + cIdx) % 2 === 0;
                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      style={{
                        aspectRatio: '1',
                        backgroundColor: isLight ? previewBoardTheme.light : previewBoardTheme.dark,
                        backgroundImage: isLight
                          ? previewBoardTheme.textureLight
                          : previewBoardTheme.textureDark,
                        padding: '8%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ChessPiece type={piece.type} color={piece.color} style={settings.pieceStyle} />
                    </div>
                  );
                }),
              )}
            </div>
          </div>

          {/* SECTION 3: GAME OPTIONS (Tùy chọn ván chơi) */}
          <SectionHeading title={t(lang, 'settingsGameOptions')} />

          <ToggleRow
            icon={<Target size={20} />}
            label={t(lang, 'showLegalMoves')}
            checked={settings.showLegalMoves}
            onToggle={(v) => update('showLegalMoves', v)}
          />
          <ToggleRow
            icon={<Grid2x2 size={20} />}
            label={t(lang, 'coordinates')}
            checked={settings.coordMode !== 'none'}
            onToggle={(v) => update('coordMode', (v ? 'inside' : 'none') as CoordMode)}
          />
          <ToggleRow
            icon={<Crown size={20} />}
            label={t(lang, 'autoQueen')}
            checked={settings.autoQueen}
            onToggle={(v) => update('autoQueen', v)}
          />
          <ToggleRow
            icon={<Zap size={20} />}
            label={t(lang, 'allowPremoves')}
            checked={settings.allowPremoves}
            hint
            onToggle={(v) => update('allowPremoves', v)}
          />
          <ToggleRow
            icon={<BarChart3 size={20} />}
            label={t(lang, 'showEvalBar')}
            checked={settings.showEvalBar}
            onToggle={(v) => update('showEvalBar', v)}
          />

          {/* SECTION 4: ACCOUNT (Tài khoản) */}
          <SectionHeading title={t(lang, 'settingsAccount')} />

          <div
            style={{
              background: '#13202b',
              borderRadius: 14,
              padding: 12,
              border: '1px solid rgba(167, 243, 208, 0.16)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {onlineUser?.isRegistered ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <User size={18} color="#5eead4" />
                    <span style={{ fontWeight: 800, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {onlineUser.flag} {onlineUser.username} (@{onlineUser.handle})
                    </span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#5eead4' }}>
                    {onlineUser.ratings.rapid}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {onOpenProfile && (
                    <button
                      type="button"
                      className="cm-primary-sky-btn"
                      style={{ height: 38, fontSize: 13 }}
                      onClick={() => {
                        onClose();
                        onOpenProfile();
                      }}
                    >
                      {t(lang, 'navProfile')}
                    </button>
                  )}
                  {onLogout && (
                    <button
                      type="button"
                      onClick={() => void onLogout()}
                      style={{
                        height: 38,
                        borderRadius: 12,
                        border: '1px solid rgba(167, 243, 208, 0.22)',
                        background: '#0e1721',
                        color: '#ffffff',
                        fontWeight: 700,
                        fontSize: 13,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        cursor: 'pointer',
                      }}
                    >
                      <LogOut size={14} />
                      <span>{t(lang, 'logout')}</span>
                    </button>
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <a
                    href="/delete-account"
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: 12, color: '#fca5a5', textDecoration: 'none', fontWeight: 600 }}
                  >
                    {t(lang, 'deleteAccountLink')}
                  </a>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ fontSize: 13, color: '#cbd5e1' }}>{t(lang, 'guestAccount')}</span>
                {onOpenAuth && (
                  <button
                    type="button"
                    className="cm-primary-sky-btn"
                    style={{ width: 'auto', height: 36, padding: '0 14px', fontSize: 13 }}
                    onClick={() => {
                      onClose();
                      onOpenAuth('login');
                    }}
                  >
                    <LogIn size={14} />
                    <span>{t(lang, 'login')}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* SECTION 5: ABOUT (Giới thiệu) */}
          <SectionHeading title={t(lang, 'settingsAbout')} />

          {/* Install App (Android APK & Windows EXE) */}
          <div>
            <button
              type="button"
              onClick={() => setInstallExpanded((v) => !v)}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                color: '#ffffff',
                padding: '9px 2px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Download size={19} color="#5eead4" style={{ flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>{t(lang, 'installAppSettingLabel')}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 1 }}>{t(lang, 'installAppSettingDesc')}</div>
              </div>
              <span style={{ fontSize: 12, color: '#5eead4', fontWeight: 800 }}>
                {installExpanded ? '▲' : '▼'}
              </span>
            </button>

            {installExpanded && (
              <div
                className="cm-accordion-reveal"
                style={{
                  marginTop: 6,
                  marginBottom: 8,
                  padding: 10,
                  borderRadius: 14,
                  background: '#101d29',
                  border: '1px solid rgba(167, 243, 208, 0.2)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: 8,
                }}
              >
                <a
                  href={androidDownloadUrl}
                  download="DonanChess-Android.apk"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: '#172834',
                    border: '1px solid rgba(74, 222, 128, 0.35)',
                    borderRadius: 12,
                    padding: '10px 10px',
                    color: '#ffffff',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <Smartphone size={20} color="#4ade80" style={{ flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 800 }}>{t(lang, 'downloadAndroidLabel')}</div>
                    <div
                      style={{
                        fontSize: 11,
                        color: '#cbd5e1',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {t(lang, 'downloadAndroidDesc')}
                    </div>
                  </div>
                  <Download size={15} color="#4ade80" style={{ flexShrink: 0 }} />
                </a>

                <a
                  href={windowsDownloadUrl}
                  download="DonanChess-Portable.exe"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: '#172834',
                    border: '1px solid rgba(52, 211, 153, 0.35)',
                    borderRadius: 12,
                    padding: '10px 10px',
                    color: '#ffffff',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <Monitor size={20} color="#34d399" style={{ flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 800 }}>{t(lang, 'downloadWindowsLabel')}</div>
                    <div
                      style={{
                        fontSize: 11,
                        color: '#cbd5e1',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {t(lang, 'downloadWindowsDesc')}
                    </div>
                  </div>
                  <Download size={15} color="#34d399" style={{ flexShrink: 0 }} />
                </a>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText('https://donan-chess-server.onrender.com').catch(() => {});
              setShareCopied(true);
              window.setTimeout(() => setShareCopied(false), 1800);
            }}
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              padding: '9px 2px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              cursor: 'pointer',
              fontSize: 14.5,
              fontWeight: 600,
              textAlign: 'left',
            }}
          >
            {shareCopied ? (
              <Check size={19} color="#4ade80" />
            ) : (
              <Share2 size={19} color="#5eead4" />
            )}
            <span>{shareCopied ? t(lang, 'copied') : t(lang, 'shareAppBtn')}</span>
          </button>

          <a
            href="/privacy"
            target="_blank"
            rel="noreferrer"
            style={{
              color: '#ffffff',
              textDecoration: 'none',
              padding: '9px 2px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              fontSize: 14.5,
              fontWeight: 600,
            }}
          >
            <FileText size={19} color="#5eead4" />
            <span>{t(lang, 'privacyPolicyLabel')}</span>
          </a>

          <div
            style={{
              padding: '9px 2px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <Code2 size={19} color="#5eead4" />
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 600 }}>{t(lang, 'versionLabel')}</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>Donan Chess 3.0.20 • Stockfish 19</div>
            </div>
          </div>

          <div style={{ textAlign: 'center', paddingTop: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 30%, #1b3542 0%, #0d1a24 80%)',
                border: '2px solid rgba(110, 231, 183, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Globe size={24} color="#5eead4" />
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>
              Copyright © 2026 Donan Chess
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
