import React from 'react';
import { useApp } from '../../context/AppContext';
import { useNetwork } from '../../context/NetworkContext';
import { Flame, Award, RefreshCw, CheckCircle, WifiOff } from 'lucide-react';

export const Header = ({ onNavigate }) => {
  const { activeStudent } = useApp();
  const { isOnline, syncStatus, triggerManualSync } = useNetwork();

  if (!activeStudent) return null;

  return (
    <header
      className="app-header"
      style={{
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden',
        padding: '0 10px',
        height: 'var(--header-height)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-color)'
      }}
    >
      {/* Brand & Logo */}
      <div
        className="app-logo"
        onClick={() => onNavigate('dashboard')}
        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}
      >
        <div
          style={{
            width: '28px',
            height: '28px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--primary-gradient)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1rem',
            flexShrink: 0
          }}
        >
          V
        </div>
        <div style={{ fontWeight: 800, fontSize: '0.92rem', lineHeight: 1, color: 'var(--primary)' }}>
          VidyaSetu
        </div>
      </div>

      {/* Sync Status Badge & Student Stats */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
        {/* Live Cloud Sync Pill */}
        <button
          onClick={() => triggerManualSync()}
          disabled={syncStatus.isSyncing}
          className="badge"
          style={{
            backgroundColor: syncStatus.isSyncing
              ? 'var(--accent-amber-light)'
              : isOnline
              ? 'var(--accent-green-light)'
              : 'var(--accent-rose-light)',
            color: syncStatus.isSyncing
              ? 'var(--accent-amber)'
              : isOnline
              ? 'var(--accent-green)'
              : 'var(--accent-rose)',
            border: 'none',
            fontSize: '0.65rem',
            padding: '3px 6px',
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            cursor: 'pointer'
          }}
          title={isOnline ? 'Tap to sync with Flask Cloud' : 'Offline (Will sync when online)'}
        >
          {syncStatus.isSyncing ? (
            <RefreshCw size={11} className="animate-spin" />
          ) : isOnline ? (
            <CheckCircle size={11} />
          ) : (
            <WifiOff size={11} />
          )}
          <span>{syncStatus.isSyncing ? 'Sync...' : isOnline ? 'Synced' : 'Off'}</span>
        </button>

        {/* Points Pill */}
        <div className="badge badge-amber" style={{ fontSize: '0.68rem', padding: '3px 6px' }}>
          <Award size={11} style={{ marginRight: '2px' }} />
          <span>{activeStudent.points}</span>
        </div>

        {/* Streak Pill */}
        <div className="badge badge-primary" style={{ fontSize: '0.68rem', padding: '3px 6px' }}>
          <Flame size={11} style={{ marginRight: '2px' }} />
          <span>{activeStudent.streakDays}d</span>
        </div>

        {/* Avatar Profile Switcher */}
        <button
          onClick={() => onNavigate('profile')}
          aria-label="Profile"
          style={{
            border: '2px solid var(--primary)',
            borderRadius: 'var(--radius-full)',
            padding: 0,
            background: 'none',
            cursor: 'pointer',
            overflow: 'hidden',
            flexShrink: 0
          }}
        >
          <img
            src={activeStudent.avatar}
            alt={activeStudent.name}
            style={{ width: '28px', height: '28px', display: 'block' }}
          />
        </button>
      </div>
    </header>
  );
};
