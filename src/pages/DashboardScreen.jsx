import React from 'react';
import { useApp } from '../context/AppContext';
import { SUBJECTS_DATA, MOCK_AI_PROMPTS } from '../data/dummyData';
import { Sparkles, Bot, BookOpen, Award, ArrowRight, Flame, Play, HelpCircle, HardDrive } from 'lucide-react';

export const DashboardScreen = () => {
  const { activeStudent, navigateTo, setSelectedSubject } = useApp();

  const continueSubject = SUBJECTS_DATA[0];
  const continueLesson = continueSubject.lessons[0];

  return (
    <div aria-label="Home Dashboard Screen" className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Welcome Banner Card */}
      <div
        style={{
          background: 'var(--primary-gradient)',
          borderRadius: 'var(--radius-lg)',
          padding: '20px',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-md)'
        }}
      >
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(4px)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.75rem',
                fontWeight: 600
              }}
            >
              {activeStudent?.grade} • {activeStudent?.village}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 700 }}>
              <Flame size={16} fill="#f59e0b" color="#f59e0b" />
              <span>{activeStudent?.streakDays} Day Streak!</span>
            </div>
          </div>

          <h2 style={{ fontSize: '1.5rem', color: 'white', marginBottom: '4px' }}>
            Namaste, {activeStudent?.name.split(' ')[0]}! 🙏
          </h2>
          <p style={{ opacity: 0.9, fontSize: '0.85rem', marginBottom: '16px' }}>
            Your local AI tutor is ready. What do you want to learn today?
          </p>

          <button
            onClick={() => navigateTo('ai-tutor')}
            className="btn"
            style={{
              backgroundColor: 'white',
              color: 'var(--primary)',
              padding: '10px 16px',
              fontSize: '0.85rem'
            }}
          >
            <Bot size={18} />
            <span>Ask Vidya AI Anything</span>
          </button>
        </div>
      </div>

      {/* Continue Learning Card */}
      <div className="card card-interactive" onClick={() => navigateTo('lessons', { subject: continueSubject, lesson: continueLesson })}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span className="badge badge-amber">Resume Topic</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{continueLesson.duration}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.4rem'
            }}
          >
            {continueSubject.icon}
          </div>

          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '2px' }}>{continueLesson.title}</h4>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{continueSubject.title} • Lesson 1</div>
          </div>

          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--primary)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Play size={16} fill="white" style={{ marginLeft: '2px' }} />
          </div>
        </div>

        <div style={{ marginTop: '12px' }}>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: '45%' }} />
          </div>
        </div>
      </div>

      {/* AI Tutor Quick Prompts */}
      <div className="card" style={{ backgroundColor: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <h3 style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={16} color="var(--primary)" />
            <span>Ask AI Tutor (Quick Prompts)</span>
          </h3>
          <span style={{ fontSize: '0.7rem', color: 'var(--accent-green)', fontWeight: 600 }}>Offline Ready</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {MOCK_AI_PROMPTS.slice(0, 3).map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => navigateTo('ai-tutor', { initialPrompt: prompt })}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-input)',
                color: 'var(--text-main)',
                textAlign: 'left',
                fontSize: '0.8rem',
                cursor: 'pointer'
              }}
            >
              <span>"{prompt}"</span>
              <ArrowRight size={14} color="var(--primary)" />
            </button>
          ))}
        </div>
      </div>

      {/* Subjects Overview Grid */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <h3 style={{ fontSize: '1rem' }}>Subjects</h3>
          <button
            onClick={() => navigateTo('subjects')}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}
          >
            View All
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {SUBJECTS_DATA.slice(0, 4).map(subj => (
            <div
              key={subj.id}
              onClick={() => {
                setSelectedSubject(subj);
                navigateTo('lessons', { subject: subj, lesson: subj.lessons[0] });
              }}
              className="card card-interactive"
              style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '1.8rem' }}>{subj.icon}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {subj.completedPercentage}%
                </span>
              </div>
              <h4 style={{ fontSize: '0.9rem' }}>{subj.title}</h4>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${subj.completedPercentage}%`, backgroundColor: subj.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
