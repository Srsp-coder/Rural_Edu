import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Cpu, CheckCircle2, ArrowRight, ShieldCheck, DownloadCloud } from 'lucide-react';

export const SplashScreen = () => {
  const { navigateTo, activeStudent } = useApp();

  return (
    <div
      aria-label="Splash Screen"
      className="animate-fade-in"
      style={{
        minHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '32px 20px',
        textAlign: 'center',
        background: 'linear-gradient(180deg, var(--bg-card) 0%, var(--bg-page) 100%)'
      }}
    >
      {/* Top Header Badge */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: 'var(--primary-light)',
          color: 'var(--primary)',
          padding: '6px 14px',
          borderRadius: 'var(--radius-full)',
          fontSize: '0.8rem',
          fontWeight: 700
        }}
      >
        <ShieldCheck size={16} />
        <span>100% Offline AI Enabled</span>
      </div>

      {/* Hero Visual & Branding */}
      <div style={{ margin: 'auto 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div
          style={{
            width: '96px',
            height: '96px',
            borderRadius: '28px',
            background: 'var(--primary-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            boxShadow: '0 12px 30px rgba(79, 70, 229, 0.4)',
            marginBottom: '24px'
          }}
        >
          <Sparkles size={52} />
        </div>

        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px', letterSpacing: '-0.5px' }}>
          VidyaSetu
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '300px', lineHeight: 1.4 }}>
          Offline AI Tutor empowering students in rural schools without internet.
        </p>

        {/* Offline Readiness Check Box */}
        <div
          style={{
            marginTop: '28px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 18px',
            width: '100%',
            maxWidth: '320px',
            boxShadow: 'var(--shadow-sm)',
            textAlign: 'left'
          }}
        >
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '8px' }}>
            LOCAL SYSTEM STATUS:
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-green)' }}>
              <CheckCircle2 size={16} />
              <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Local AI Model (Quantized 3B)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-green)' }}>
              <CheckCircle2 size={16} />
              <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Saved SQLite Curriculum Data</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-green)' }}>
              <CheckCircle2 size={16} />
              <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Voice Speech Synthesis (TTS)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA Button */}
      <div style={{ width: '100%', maxWidth: '320px' }}>
        <button
          onClick={() => navigateTo('dashboard')}
          className="btn btn-primary pulse-button"
          style={{ width: '100%', padding: '16px', fontSize: '1.05rem' }}
        >
          <span>Start Learning as {activeStudent?.name.split(' ')[0]}</span>
          <ArrowRight size={20} />
        </button>
        <div style={{ marginTop: '12px', fontSize: '0.75rem', color: 'var(--text-light)' }}>
          No Internet Connection Required
        </div>
      </div>
    </div>
  );
};
