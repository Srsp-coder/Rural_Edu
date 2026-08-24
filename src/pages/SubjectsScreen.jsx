import React from 'react';
import { useApp } from '../context/AppContext';
import { SUBJECTS_DATA } from '../data/dummyData';
import { BookOpen, CheckCircle, DownloadCloud, ArrowRight } from 'lucide-react';

export const SubjectsScreen = () => {
  const { navigateTo, setSelectedSubject, setSelectedLesson } = useApp();

  const handleSelectSubject = (subject) => {
    setSelectedSubject(subject);
    setSelectedLesson(subject.lessons[0] || null);
    navigateTo('lessons', { subject, lesson: subject.lessons[0] });
  };

  return (
    <div aria-label="Subjects Screen" className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header Info */}
      <div>
        <h2 style={{ fontSize: '1.3rem', marginBottom: '4px' }}>Curriculum Subjects</h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Select a subject to start offline interactive lessons & practice notes.
        </p>
      </div>

      {/* Subject Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {SUBJECTS_DATA.map(subj => (
          <div
            key={subj.id}
            onClick={() => handleSelectSubject(subj)}
            className="card card-interactive"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              borderLeft: `4px solid ${subj.color || 'var(--primary)'}`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: subj.bgColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.6rem'
                  }}
                >
                  {subj.icon}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '2px' }}>{subj.title}</h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {subj.chaptersCount} Chapters • {subj.lessons.length} Offline Lessons
                  </div>
                </div>
              </div>

              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--bg-input)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--primary)'
                }}
              >
                <ArrowRight size={16} />
              </div>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.3 }}>
              {subj.description}
            </p>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: 'var(--accent-green)', fontWeight: 600 }}>
                <DownloadCloud size={12} />
                <span>Offline Cached (SQLite)</span>
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {subj.completedPercentage}% Complete
              </span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${subj.completedPercentage}%`,
                  backgroundColor: subj.color
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
