import React from 'react';
import { Check, Swords, UserPlus, X } from 'lucide-react';
import type { IncomingChallenge, IncomingFriendRequest, Language } from '../types/chess';
import { t } from '../i18n/translations';

interface OnlineInviteToastProps {
  lang: Language;
  challenges: IncomingChallenge[];
  friendRequests: IncomingFriendRequest[];
  notice: string | null;
  onRespondChallenge: (challengeId: string, accept: boolean) => void;
  onRespondFriendRequest: (fromId: string, accept: boolean) => void;
}

export const OnlineInviteToast: React.FC<OnlineInviteToastProps> = ({
  lang,
  challenges,
  friendRequests,
  notice,
  onRespondChallenge,
  onRespondFriendRequest,
}) => {
  if (challenges.length === 0 && friendRequests.length === 0 && !notice) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 14,
        right: 16,
        zIndex: 90,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: 340,
        width: 'calc(100vw - 32px)',
      }}
    >
      {notice && (
        <div
          style={{
            background: 'var(--bg-panel)',
            color: 'var(--text-primary)',
            border: '1px solid var(--accent-green)',
            borderRadius: 8,
            padding: '10px 14px',
            fontSize: 13,
            fontWeight: 700,
            boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
          }}
        >
          {notice}
        </div>
      )}

      {challenges.map((ch) => (
        <div
          key={ch.id}
          style={{
            background: 'var(--bg-panel)',
            color: 'var(--text-primary)',
            border: '2px solid var(--accent-green)',
            borderRadius: 10,
            padding: 12,
            boxShadow: '0 12px 32px rgba(0,0,0,0.55)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 800, color: 'var(--accent-green)' }}>
            <Swords size={15} />
            <span>{t(lang, 'incomingChallengeTitle')}</span>
          </div>
          <div style={{ fontSize: 13, fontWeight: 700 }}>
            {ch.from.flag} {ch.from.username} ({ch.from.ratings.rapid}){' '}
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              {t(lang, 'wantsToPlay')} {ch.timeControlLabel}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className="btn-chess-primary"
              style={{ height: 32, fontSize: 12.5 }}
              onClick={() => onRespondChallenge(ch.id, true)}
            >
              <Check size={14} />
              <span>{t(lang, 'accept')}</span>
            </button>
            <button
              type="button"
              className="btn-chess-secondary"
              style={{ height: 32, fontSize: 12.5 }}
              onClick={() => onRespondChallenge(ch.id, false)}
            >
              <X size={14} />
              <span>{t(lang, 'decline')}</span>
            </button>
          </div>
        </div>
      ))}

      {friendRequests.slice(0, 2).map((req) => (
        <div
          key={req.from.id}
          style={{
            background: 'var(--bg-panel)',
            color: 'var(--text-primary)',
            border: '1px solid #f59e0b',
            borderRadius: 10,
            padding: 12,
            boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 800, color: '#f59e0b' }}>
            <UserPlus size={15} />
            <span>{t(lang, 'incomingFriendReqTitle')}</span>
          </div>
          <div style={{ fontSize: 13, fontWeight: 700 }}>
            {req.from.flag} {req.from.username}{' '}
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>({req.from.friendCode})</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className="btn-chess-primary"
              style={{ height: 30, fontSize: 12 }}
              onClick={() => onRespondFriendRequest(req.from.id, true)}
            >
              <Check size={13} />
              <span>{t(lang, 'accept')}</span>
            </button>
            <button
              type="button"
              className="btn-chess-secondary"
              style={{ height: 30, fontSize: 12 }}
              onClick={() => onRespondFriendRequest(req.from.id, false)}
            >
              <X size={13} />
              <span>{t(lang, 'decline')}</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
