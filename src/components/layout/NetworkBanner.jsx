import React from 'react';
import { useNetwork } from '../../context/NetworkContext';
import { Wifi, WifiOff, Cpu } from 'lucide-react';

export const NetworkBanner = () => {
  const { isOnline, isManualOverride } = useNetwork();

  return (
    <div
      style={{
        backgroundColor: isOnline ? 'var(--online-bg)' : 'var(--offline-bg)',
        color: isOnline ? 'var(--online-text)' : 'var(--offline-text)',
        borderBottom: `1px solid ${isOnline ? 'var(--online-border)' : 'var(--offline-border)'}`,
        padding: '4px 10px',
        fontSize: '0.72rem',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden',
        zIndex: 10
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
        {isOnline ? (
          <>
            <Wifi size={13} color="var(--online-text)" style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>ONLINE — Flask Sync</span>
          </>
        ) : (
          <>
            <WifiOff size={13} color="var(--offline-text)" style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>OFFLINE — Local AI</span>
          </>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', opacity: 0.9, flexShrink: 0 }}>
        <Cpu size={11} />
        <span style={{ fontSize: '0.68rem' }}>Local AI Ready</span>
        {isManualOverride && (
          <span
            style={{
              backgroundColor: 'rgba(0,0,0,0.1)',
              padding: '1px 4px',
              borderRadius: '4px',
              fontSize: '0.65rem'
            }}
          >
            [Test]
          </span>
        )}
      </div>
    </div>
  );
};
