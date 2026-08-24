import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useNetwork } from '../context/NetworkContext';
import { sqliteService } from '../services/sqliteService';
import { Trophy, CheckCircle, Clock, Award, Target, Flame, Database, RefreshCw, UploadCloud, Server } from 'lucide-react';

export const ProgressScreen = ({ onNavigate }) => {
  const { activeStudent } = useApp();
  const { isOnline, syncStatus, triggerManualSync } = useNetwork();
  const [dbStats, setDbStats] = useState({});
  const [pendingRecords, setPendingRecords] = useState([]);

  const fetchStatsAndPending = async () => {
    const stats = await sqliteService.getDatabaseStats();
    setDbStats(stats);
    const pending = await sqliteService.getAllPendingSyncRecords();
    setPendingRecords(pending);
  };

  useEffect(() => {
    fetchStatsAndPending();
    const interval = setInterval(fetchStatsAndPending, 3000);
    return () => clearInterval(interval);
  }, []);

  if (!activeStudent) return null;

  const handleSyncClick = async () => {
    await triggerManualSync();
    await fetchStatsAndPending();
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Student Overview Header */}
      <div className="card" style={{ background: 'var(--primary-gradient)', color: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <img
            src={activeStudent.avatar}
            alt={activeStudent.name}
            style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-full)', border: '2px solid rgba(255,255,255,0.4)' }}
          />
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{activeStudent.name}</h2>
            <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>
              {activeStudent.grade} • {activeStudent.school}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px solid rgba(255,255,255,0.2)',
            textAlign: 'center'
          }}
        >
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{activeStudent.points}</div>
            <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Total Points</div>
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{activeStudent.streakDays} Days</div>
            <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Learning Streak</div>
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{activeStudent.averageQuizScore}%</div>
            <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Avg Quiz Score</div>
          </div>
        </div>
      </div>

      {/* Cloud Synchronization Status Card */}
      <div className="card" style={{ border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Server size={18} style={{ color: 'var(--primary)' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Flask Cloud Sync</h3>
          </div>

          <button
            onClick={handleSyncClick}
            disabled={syncStatus.isSyncing || !isOnline}
            className="btn btn-primary"
            style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={14} className={syncStatus.isSyncing ? 'animate-spin' : ''} />
            <span>{syncStatus.isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>

        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
          Server URL: <strong style={{ color: 'var(--text-main)' }}>{syncStatus.serverUrl}</strong>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
          <div style={{ padding: '10px', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-light)' }}>Pending Cloud Uploads</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: pendingRecords.length > 0 ? 'var(--accent-amber)' : 'var(--accent-green)' }}>
              {pendingRecords.length} records
            </div>
          </div>

          <div style={{ padding: '10px', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-light)' }}>Last Synchronized</div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, marginTop: '4px' }}>
              {syncStatus.lastSyncTime ? new Date(syncStatus.lastSyncTime).toLocaleTimeString() : 'Never Synced'}
            </div>
          </div>
        </div>

        {/* Pending Sync Queue List */}
        {pendingRecords.length > 0 && (
          <div style={{ marginTop: '8px', borderTop: '1px solid var(--border-color)', paddingTop: '8px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '6px', color: 'var(--accent-amber)' }}>
              ⚠️ Pending Records in SQLite waiting for cloud:
            </div>
            <div style={{ maxHeight: '100px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {pendingRecords.slice(0, 5).map((rec, idx) => (
                <div key={idx} style={{ fontSize: '0.72rem', background: 'var(--bg-app)', padding: '4px 8px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{rec.actionType || 'RECORD'} (ID: {rec.id.slice(0, 14)})</span>
                  <span className="badge badge-amber" style={{ fontSize: '0.6rem' }}>pending</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Local SQLite Database Stats Card */}
      <div className="card" style={{ border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Database size={18} style={{ color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Local SQLite Storage</h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          <div style={{ padding: '8px 10px', background: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', fontSize: '0.78rem' }}>
            <div>Quiz Attempts: <strong>{dbStats.quiz_attempts || 0}</strong></div>
          </div>
          <div style={{ padding: '8px 10px', background: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', fontSize: '0.78rem' }}>
            <div>AI Chat History: <strong>{dbStats.ai_chat_history || 0}</strong></div>
          </div>
          <div style={{ padding: '8px 10px', background: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', fontSize: '0.78rem' }}>
            <div>Lesson Progress: <strong>{dbStats.student_progress || 0}</strong></div>
          </div>
          <div style={{ padding: '8px 10px', background: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', fontSize: '0.78rem' }}>
            <div>Curriculum Lessons: <strong>{dbStats.lessons || 0}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
};
