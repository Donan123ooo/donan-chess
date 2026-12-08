import React from 'react';
import { Crown, Shield, Sparkles } from 'lucide-react';
import type { BotChallengeMode, BotTier, ColorChoice, Language } from '../../types/chess';
import { BOTS } from '../../data/bots';
import { t } from '../../i18n/translations';
import { BotAvatar } from '../BotAvatar';

interface BotsPanelProps {
  lang: Language;
  selectedBotId: string;
  challengeMode: BotChallengeMode;
  selectedColor: ColorChoice;
  beatenBots: string[];
  onSelectBot: (botId: string) => void;
  onChangeChallengeMode: (mode: BotChallengeMode) => void;
  onChangeColor: (color: ColorChoice) => void;
  onStartBotMatch: () => void;
}

const TIER_ORDER: BotTier[] = ['beginner', 'intermediate', 'advanced', 'master'];

export const BotsPanel: React.FC<BotsPanelProps> = ({
  lang,
  selectedBotId,
  challengeMode,
  selectedColor,
  beatenBots,
  onSelectBot,
  onChangeChallengeMode,
  onChangeColor,
  onStartBotMatch,
}) => {
  const selectedBot = BOTS.find((b) => b.id === selectedBotId) ?? BOTS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div
        style={{
          padding: '14px 16px',
          background: 'var(--bg-panel-header)',
          borderBottom: '1px solid var(--border-subtle)',
          fontSize: 18,
          fontWeight: 800,
        }}
      >
        {t(lang, 'botsTitle')}
      </div>

      {/* Selected Bot Featured Card */}
      <div
        style={{
          padding: 14,
          background: 'var(--bg-panel-elevated)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <BotAvatar bot={selectedBot} size={58} rounded={10} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 17, fontWeight: 800 }}>{selectedBot.name}</span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  background: 'var(--bg-input)',
                  padding: '2px 7px',
                  borderRadius: 4,
                  color: 'var(--accent-green)',
                }}
              >
                {selectedBot.rating} Elo
              </span>
              {selectedBot.rating >= 900 && (
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    background: 'var(--accent-soft)',
                    color: 'var(--accent-green)',
                    padding: '2px 6px',
                    borderRadius: 999,
                  }}
                >
                  SF 19 Elo
                </span>
              )}
              <span>{selectedBot.flag}</span>
              {beatenBots.includes(selectedBot.id) && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#81b64c',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  <Crown size={13} />
                  {t(lang, 'defeated')}
                </span>
              )}
            </div>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: 12.5,
                color: 'var(--text-secondary)',
                lineHeight: 1.35,
              }}
            >
              {lang === 'vi' ? selectedBot.bioVi : selectedBot.bioEn}
            </p>
          </div>
        </div>

        {/* Challenge vs Friendly Mode */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {(
            [
              { id: 'challenge', label: t(lang, 'challengeMode'), icon: <Shield size={14} /> },
              { id: 'friendly', label: t(lang, 'friendlyMode'), icon: <Sparkles size={14} /> },
            ] as const
          ).map((m) => {
            const active = challengeMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeChallengeMode(m.id)}
                style={{
                  height: 32,
                  borderRadius: 6,
                  border: active ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                  background: active ? 'var(--accent-soft)' : 'var(--bg-panel-header)',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                }}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
          {challengeMode === 'challenge' ? t(lang, 'challengeDesc') : t(lang, 'friendlyDesc')}
        </div>

        {/* Color Choice */}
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
                onClick={() => onChangeColor(c.id)}
                style={{
                  height: 30,
                  borderRadius: 6,
                  border: active ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                  background: active ? 'var(--accent-soft)' : 'var(--bg-panel-header)',
                  color: 'var(--text-primary)',
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                }}
              >
                <span
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 2,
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

      {/* Scrollable Categorized Bot Roster */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 14px' }}>
        {TIER_ORDER.map((tier) => {
          const tierBots = BOTS.filter((b) => b.tier === tier);
          return (
            <div key={tier} style={{ marginBottom: 14 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: 'var(--text-muted)',
                  marginBottom: 6,
                }}
              >
                {t(lang, `tier_${tier}`)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
                {tierBots.map((bot) => {
                  const active = bot.id === selectedBotId;
                  const beaten = beatenBots.includes(bot.id);
                  return (
                    <button
                      key={bot.id}
                      type="button"
                      onClick={() => onSelectBot(bot.id)}
                      style={{
                        position: 'relative',
                        background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        border: active ? '2px solid var(--accent-green)' : '1px solid var(--border-subtle)',
                        borderRadius: 8,
                        padding: '8px 6px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 4,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {beaten && (
                        <Crown
                          size={13}
                          color="var(--accent-green)"
                          style={{ position: 'absolute', top: 5, right: 5 }}
                        />
                      )}
                      <BotAvatar bot={bot} size={42} rounded={8} />
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          maxWidth: '100%',
                        }}
                      >
                        {bot.name}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {bot.rating}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Play CTA */}
      <div
        style={{
          padding: 12,
          borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-panel-header)',
        }}
      >
        <button
          type="button"
          className="btn-chess-primary"
          style={{ width: '100%', height: 48, fontSize: 16 }}
          onClick={onStartBotMatch}
        >
          {t(lang, 'playBotBtn', { name: selectedBot.name })}
        </button>
      </div>
    </div>
  );
};
