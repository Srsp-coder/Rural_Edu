import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useNetwork } from '../context/NetworkContext';
import { sqliteService } from '../services/sqliteService';
import { syncService } from '../services/syncService';
import { Server, Database, Wifi, Moon, Volume2, ShieldCheck, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export const SettingsScreen = () => {
  const { isDarkMode, toggleTheme, autoSpeakResponse, setAutoSpeakResponse } = useApp();
  const { isOnline, isManualOffline, toggleManualOffline } = useNetwork();

  const [flaskUrl, setFlaskUrl] = useState(syncService.getServerUrl());
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);
  const [dbStats, setDbStats] = useState({});

  useEffect(() => {
    sqliteService.getDatabaseStats().then(setDbStats);
  }, []);

  const handleSaveUrl = () => {
    syncService.setServerUrl(flaskUrl);
    alert(`Flask server endpoint saved to: ${flaskUrl}`);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    const result = await syncService.testConnection(flaskUrl);
    setIsTesting(false);
    setTestResult(result);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Settings & Cloud Backend Configuration</h2>

      {/* Flask Server Endpoint Configuration */}
      <div className="card" style={{ border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <Server size={18} style={{ color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Python Flask Cloud Server Endpoint</h3>
        </div>

        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
          Configure the REST API server URL for PostgreSQL cloud synchronization.
        </p>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
          <input
            type="text"
            value={flaskUrl}
            onChange={(e) => setFlaskUrl(e.target.value)}
            placeholder="http://localhost:5000"
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-app)',
              color: 'var(--text-main)',
              fontSize: '0.85rem'
            }}
          />
          <button onClick={handleSaveUrl} className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '0.8rem' }}>
            Save
          </button>
        </div>

        <button
          onClick={handleTestConnection}
          disabled={isTesting}
          className="btn btn-outline"
          style={{ width: '100%', padding: '8px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          <RefreshCw size={14} className={isTesting ? 'animate-spin' : ''} />
          <span>{isTesting ? 'Testing Flask Endpoint...' : 'Test Connection'}</span>
        </button>

        {testResult && (
          <div
            style={{
              marginTop: '10px',
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: testResult.success ? 'var(--accent-green-light)' : 'var(--accent-rose-light)',
              color: testResult.success ? 'var(--accent-green)' : 'var(--accent-rose)',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {testResult.success ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>
              {testResult.success
                ? `Connected! Flask API online (${testResult.data.service || 'Ready'})`
                : `Connection Failed: ${testResult.message}`}
            </span>
          </div>
        )}
      </div>

      {/* Network & Offline Settings */}
      <div className="card" style={{ border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Offline Test Simulator</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Simulate zero internet connection for offline SQLite testing
            </div>
          </div>

          <button
            onClick={toggleManualOffline}
            className={`btn ${isManualOffline ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
          >
            {isManualOffline ? 'Offline Mode ON' : 'Normal Network'}
          </button>
        </div>
      </div>

      {/* App Preferences */}
      <div className="card" style={{ border: '1px solid var(--border-color)' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px' }}>App Preferences</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Dark Theme</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Switch between Dark & Light modes</div>
            </div>
            <button onClick={toggleTheme} className="btn btn-outline" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
              {isDarkMode ? '🌙 Dark' : '☀️ Light'}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Auto Audio Readout (TTS)</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Speak AI responses automatically</div>
            </div>
            <button
              onClick={() => setAutoSpeakResponse(!autoSpeakResponse)}
              className={`btn ${autoSpeakResponse ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '4px 10px', fontSize: '0.75rem' }}
            >
              {autoSpeakResponse ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
