import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, Award, Flame, BookOpen, CheckCircle, School, MapPin, Users, Edit3, Save } from 'lucide-react';

export const ProfileScreen = () => {
  const { activeStudent, allProfiles, switchStudentProfile, updateStudentProfile } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(activeStudent?.name || '');
  const [editGrade, setEditGrade] = useState(activeStudent?.grade || '');
  const [editSchool, setEditSchool] = useState(activeStudent?.school || '');

  const avatars = ['👨‍🎓', '👩‍🎓', '🧑‍🎓', '🧒', '👧', '🦁', '🦉', '🚀'];

  const handleSave = async () => {
    await updateStudentProfile({
      name: editName,
      grade: editGrade,
      school: editSchool
    });
    setIsEditing(false);
  };

  return (
    <div aria-label="Student Profile Screen" className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Profile Card Header */}
      <div className="card" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '60px', background: 'var(--primary-gradient)', opacity: 0.8 }} />

        <div style={{ position: 'relative', marginTop: '20px' }}>
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--bg-card)',
              margin: '0 auto 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              border: '4px solid var(--bg-card)',
              boxShadow: 'var(--shadow-md)'
            }}
          >
            {activeStudent?.avatar || '👨‍🎓'}
          </div>

          {!isEditing ? (
            <>
              <h2>{activeStudent?.name}</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>
                {activeStudent?.grade} • {activeStudent?.school}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.78rem', color: 'var(--text-light)', marginTop: '4px' }}>
                <MapPin size={12} />
                <span>{activeStudent?.village}</span>
              </div>

              <button
                onClick={() => {
                  setEditName(activeStudent?.name || '');
                  setEditGrade(activeStudent?.grade || '');
                  setEditSchool(activeStudent?.school || '');
                  setIsEditing(true);
                }}
                className="btn btn-outline"
                style={{ marginTop: '12px', padding: '6px 14px', fontSize: '0.8rem' }}
              >
                <Edit3 size={14} />
                <span>Edit Profile</span>
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px', textAlign: 'left' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Student Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Avatar Emoji</label>
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '4px 0' }}>
                  {avatars.map(av => (
                    <button
                      key={av}
                      onClick={() => updateStudentProfile({ avatar: av })}
                      style={{
                        fontSize: '1.5rem',
                        background: activeStudent?.avatar === av ? 'var(--primary-light)' : 'none',
                        border: activeStudent?.avatar === av ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '4px 8px',
                        cursor: 'pointer'
                      }}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Grade/Class</label>
                  <input
                    type="text"
                    value={editGrade}
                    onChange={e => setEditGrade(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button onClick={handleSave} className="btn btn-primary" style={{ flex: 1, padding: '8px' }}>
                  <Save size={14} />
                  <span>Save Changes</span>
                </button>
                <button onClick={() => setIsEditing(false)} className="btn btn-outline" style={{ padding: '8px 14px' }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Switch Student Profiles (Multi-student offline support) */}
      <div className="card">
        <h3 style={{ fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Users size={16} color="var(--primary)" />
          <span>Switch Offline Student Account</span>
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {allProfiles.map(p => (
            <div
              key={p.id}
              onClick={() => switchStudentProfile(p.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${p.id === activeStudent?.id ? 'var(--primary)' : 'var(--border-color)'}`,
                backgroundColor: p.id === activeStudent?.id ? 'var(--primary-light)' : 'var(--bg-card)',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.4rem' }}>{p.avatar}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.grade} • {p.points} Points</div>
                </div>
              </div>
              {p.id === activeStudent?.id && (
                <span className="badge badge-primary">Active</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Stats Overview Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '10px', borderRadius: '12px', backgroundColor: 'var(--accent-amber-light)', color: 'var(--accent-amber)' }}>
            <Flame size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{activeStudent?.streakDays} Days</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Study Streak</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '10px', borderRadius: '12px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Award size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{activeStudent?.points}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Total Points</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '10px', borderRadius: '12px', backgroundColor: 'var(--accent-green-light)', color: 'var(--accent-green)' }}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{activeStudent?.completedLessons}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Lessons Completed</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '10px', borderRadius: '12px', backgroundColor: 'var(--accent-purple-light)', color: 'var(--accent-purple)' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{activeStudent?.averageQuizScore}%</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Quiz Average</div>
          </div>
        </div>
      </div>

      {/* Badges Earned Section */}
      <div className="card">
        <h3 style={{ fontSize: '0.95rem', marginBottom: '12px' }}>Earned Badges</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {activeStudent?.badges?.map(badge => (
            <div
              key={badge.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-input)'
              }}
            >
              <span style={{ fontSize: '1.6rem' }}>{badge.icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{badge.name}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{badge.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
