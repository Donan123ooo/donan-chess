import React, { useState } from 'react';
import { Bot, Clock, Flame, Globe, Infinity as InfinityIcon, Loader2, Users, Zap } from 'lucide-react';
import type {
  BotProfile,
  ColorChoice,
  Language,
  MoveRecord,
  PlaySubMode,
  TimeControl,
} from '../../types/chess';
import { BOTS } from '../../data/bots';
import { TIME_CONTROLS } from '../../data/themes';
import { t } from '../../i18n/translations';
import { BotAvatar } from '../BotAvatar';
import { MoveList } from '../MoveList';

interface PlayPanelProps {
  lang: Language;
  subMode: PlaySubMode;
  selectedTimeId: string;
  selectedColor: ColorChoice;
  selectedBotId: string;
  isGameActive: boolean;
  hasGameStarted: boolean;
  isSearching: boolean;
  moves: MoveRecord[];
  viewPly: number;
  confirmResign: boolean;
  canHint: boolean;
  hintLoading?: boolean;
  canTakeback: boolean;
  takebackDisabled?: boolean;
  statusBanner?: string | null;
  onChangeSubMode: (mode: PlaySubMode) => void;
  onSelectTime: (id: string) => void;
  onSelectColor: (c: ColorChoice) => void;
  onSelectBot: (botId: string) => void;
  onStartGame: () => void;
  onCancelSearch: () => void;
  onSelectPly: (ply: number) => void;
  onFlipBoard: () => void;
  onHint: () => void;
  onTakeback: () => void;
  onOfferDraw: () => void;
  onResign: () => void;
  onNewGameSetup: () => void;
}

export const PlayPanel: React.FC<PlayPanelProps> = ({
  lang,
  subMode,
  selectedTimeId,
  selectedColor,
  selectedBotId,
  isGameActive,
  hasGameStarted,
  isSearching,
  moves,
  viewPly,
  confirmResign,
  canHint,
  hintLoading = false,
  canTakeback,
  takebackDisabled = false,
  statusBanner,
  onChangeSubMode,
  onSelectTime,
  onSelectColor,
  onSelectBot,
  onStartGame,
  onCancelSearch,
  onSelectPly,
  onFlipBoard,
  onHint,
  onTakeback,
  onOfferDraw,
  onResign,
  onNewGameSetup,
}) => {
  const [activeTab, setActiveTab] = useState<'game' | 'new'>('game');
  const selectedBot: BotProfile = BOTS.find((b) => b.id === selectedBotId) ?? BOTS[2];

  // If a game is in progress or just ended and user is on 'game' tab
  const showGameTab = hasGameStarted && activeTab === 'game';

  const renderCategoryGroup = (
    category: TimeControl['category'],
    label: string,
    icon: React.ReactNode,
  ) => {
    const items = TIME_CONTROLS.filter((tc) => tc.category === category);
    return (
      <div key={category} style={{ marginBottom: 10 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--text-secondary)',
            marginBottom: 6,
          }}
        >
          {icon}
          <span>{label}</span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: category === 'unlimited' ? '1fr' : 'repeat(3, 1fr)',
            gap: 6,
          }}
        >
          {items.map((tc) => {
            const active = selectedTimeId === tc.id;
            return (
              <button
                key={tc.id}
                type="button"
                onClick={() => onSelectTime(tc.id)}
                style={{
                  height: 36,
                  borderRadius: 6,
                  border: active ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                  background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: 'pointer',
                }}
              >
                {tc.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Top Tabs when a game exists */}
      {hasGameStarted ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            background: 'var(--bg-panel-header)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('game')}
            style={{
              height: 42,
              border: 'none',
              background: activeTab === 'game' ? 'var(--bg-panel)' : 'transparent',
              color: activeTab === 'game' ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: 700,
              fontSize: 13.5,
              cursor: 'pointer',
              borderBottom: activeTab === 'game' ? '2px solid var(--accent-green)' : '2px solid transparent',
            }}
          >
            {t(lang, 'tabGame')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('new')}
            style={{
              height: 42,
              border: 'none',
              background: activeTab === 'new' ? 'var(--bg-panel)' : 'transparent',
              color: activeTab === 'new' ? 'var(--text-primary)' : 'var(--text-muted)',
              fontWeight: 700,
              fontSize: 13.5,
              cursor: 'pointer',
              borderBottom: activeTab === 'new' ? '2px solid var(--accent-green)' : '2px solid transparent',
            }}
          >
            {t(lang, 'tabNewGame')}
          </button>
        </div>
      ) : (
        <div
          style={{
            padding: '14px 16px',
            background: 'var(--bg-panel-header)',
            borderBottom: '1px solid var(--border-subtle)',
            fontSize: 18,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span>{t(lang, 'playChess')}</span>
        </div>
      )}

      {showGameTab ? (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          {statusBanner && (
            <div
              style={{
                padding: '7px 12px',
                background: 'var(--accent-soft)',
                borderBottom: '1px solid var(--border-subtle)',
                fontSize: 12.5,
                fontWeight: 600,
                color: 'var(--text-primary)',
              }}
            >
              {statusBanner}
            </div>
          )}
          <MoveList
            moves={moves}
            viewPly={viewPly}
            lang={lang}
            onSelectPly={onSelectPly}
            onFlipBoard={onFlipBoard}
            isGameActive={isGameActive}
            canHint={canHint}
            hintLoading={hintLoading}
            canTakeback={canTakeback}
            takebackDisabled={takebackDisabled}
            confirmResign={confirmResign}
            onHint={onHint}
            onTakeback={onTakeback}
            onOfferDraw={onOfferDraw}
            onResign={onResign}
            onNewGame={() => {
              onNewGameSetup();
              setActiveTab('new');
            }}
          />
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {/* Sub-mode Selector */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 6,
              background: 'var(--bg-input)',
              padding: 4,
              borderRadius: 8,
            }}
          >
            {(
              [
                { id: 'quick', label: t(lang, 'modeOnline'), icon: <Globe size={15} /> },
                { id: 'bot', label: t(lang, 'modeBots'), icon: <Bot size={15} /> },
                { id: 'local', label: t(lang, 'modeLocal'), icon: <Users size={15} /> },
              ] as const
            ).map((item) => {
              const active = subMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeSubMode(item.id)}
                  style={{
                    height: 36,
                    border: 'none',
                    borderRadius: 6,
                    background: active ? 'var(--bg-surface)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    fontWeight: 700,
                    fontSize: 12.5,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {subMode === 'quick' && (
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              {t(lang, 'quickMatchDesc')}
            </div>
          )}
          {subMode === 'local' && (
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              {t(lang, 'passAndPlayDesc')}
            </div>
          )}

          {/* Quick Bot Picker when subMode === 'bot' */}
          {subMode === 'bot' && (
            <div
              style={{
                background: 'var(--bg-surface)',
                borderRadius: 8,
                padding: 10,
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <BotAvatar bot={selectedBot} size={42} rounded={7} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                    {selectedBot.name}{' '}
                    <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                      ({selectedBot.rating})
                    </span>{' '}
                    {selectedBot.flag}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {lang === 'vi' ? selectedBot.bioVi : selectedBot.bioEn}
                  </div>
                </div>
              </div>
              <select
                value={selectedBotId}
                onChange={(e) => onSelectBot(e.target.value)}
                style={{
                  width: '100%',
                  height: 34,
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 6,
                  padding: '0 8px',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {BOTS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.rating}) — {t(lang, `tier_${b.tier}`)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Time Control Grid */}
          <div>
            {renderCategoryGroup('bullet', t(lang, 'bullet'), <Flame size={14} color="#e6912c" />)}
            {renderCategoryGroup('blitz', t(lang, 'blitz'), <Zap size={14} color="#ffd166" />)}
            {renderCategoryGroup('rapid', t(lang, 'rapid'), <Clock size={14} color="#81b64c" />)}
            {subMode !== 'quick' &&
              renderCategoryGroup(
                'unlimited',
                t(lang, 'unlimited'),
                <InfinityIcon size={14} color="#9e9b95" />,
              )}
          </div>

          {/* Color Selector */}
          {subMode !== 'local' && (
            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                  marginBottom: 6,
                }}
              >
                {t(lang, 'playAs')}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {(
                  [
                    { id: 'w', label: t(lang, 'white'), swatch: '#ffffff' },
                    { id: 'random', label: t(lang, 'random'), swatch: 'linear-gradient(135deg, #ffffff 50%, #262522 50%)' },
                    { id: 'b', label: t(lang, 'black'), swatch: '#262522' },
                  ] as const
                ).map((c) => {
                  const active = selectedColor === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectColor(c.id)}
                      style={{
                        height: 36,
                        borderRadius: 6,
                        border: active ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                        background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontWeight: 700,
                        fontSize: 12,
                        whiteSpace: 'nowrap',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <span
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: 3,
                          background: c.swatch,
                          border: '1px solid rgba(255,255,255,0.35)',
                        }}
                      />
                      <span>{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Big Play Button */}
          <div style={{ marginTop: 'auto', paddingTop: 6 }}>
            {isSearching ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div
                  style={{
                    height: 48,
                    borderRadius: 8,
                    background: '#32302d',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    fontWeight: 700,
                    fontSize: 14,
                    color: '#a3d160',
                  }}
                >
                  <Loader2 size={18} className="animate-spin" />
                  <span>{t(lang, 'searchingOpponent')}</span>
                </div>
                <button
                  type="button"
                  className="btn-chess-secondary"
                  style={{ height: 36, fontSize: 13 }}
                  onClick={onCancelSearch}
                >
                  {t(lang, 'cancelSearch')}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-chess-primary"
                style={{ width: '100%', height: 52, fontSize: 18 }}
                onClick={() => {
                  setActiveTab('game');
                  onStartGame();
                }}
              >
                {t(lang, 'playBtn')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
