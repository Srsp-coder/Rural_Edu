import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { sqliteService } from '../services/sqliteService';
import { voiceService } from '../services/voiceService';
import { BookOpen, CheckCircle, Volume2, ArrowLeft, Star, Play, Square } from 'lucide-react';

export const LessonsScreen = ({ subjectId, onNavigate }) => {
  const { activeStudent, updateStudentProgress, selectedSubject } = useApp();
  const [lessons, setLessons] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const activeSubjectId = subjectId || selectedSubject?.id || 'math';
  const activeSubjectTitle = selectedSubject?.title || 'Curriculum Lessons';

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        let subjectLessons = await sqliteService.getLessons(activeSubjectId);
        if (!subjectLessons || subjectLessons.length === 0) {
          if (selectedSubject && selectedSubject.lessons && selectedSubject.lessons.length > 0) {
            subjectLessons = selectedSubject.lessons;
          } else {
            subjectLessons = await sqliteService.getLessons();
          }
        }
        setLessons(subjectLessons);
      } catch (err) {
        console.warn('Error fetching lessons:', err);
      }
    };
    fetchLessons();
  }, [activeSubjectId, selectedSubject]);

  const handleLessonSelect = (lesson) => {
    setActiveLesson(lesson);
    setIsPlayingAudio(false);
    voiceService.stopSpeaking();
  };

  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      voiceService.stopSpeaking();
      setIsPlayingAudio(false);
    } else if (activeLesson) {
      setIsPlayingAudio(true);
      const textToRead = activeLesson.summary + '. ' + (activeLesson.audioText || activeLesson.content || '');
      voiceService.speakText(textToRead, {
        onEnd: () => setIsPlayingAudio(false),
        onError: () => setIsPlayingAudio(false)
      });
    }
  };

  const handleCompleteLesson = async () => {
    if (activeLesson && activeStudent) {
      await sqliteService.saveLessonProgress(activeStudent.id, subjectId, activeLesson.id, 1, 0);
      await updateStudentProgress(activeLesson.id);
      setActiveLesson(prev => ({ ...prev, isCompleted: true }));
    }
  };

  if (activeLesson) {
    return (
      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Lesson Reader Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            onClick={() => {
              voiceService.stopSpeaking();
              setActiveLesson(null);
            }}
            className="btn btn-outline"
            style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <ArrowLeft size={14} />
            <span>Back to Lessons</span>
          </button>

          <button
            onClick={handleToggleAudio}
            className={`btn ${isPlayingAudio ? 'btn-accent' : 'btn-primary'}`}
            style={{ padding: '6px 14px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            {isPlayingAudio ? <Square size={14} /> : <Play size={14} />}
            <span>{isPlayingAudio ? 'Pause Audio' : 'Listen Lesson'}</span>
          </button>
        </div>

        {/* Lesson Content Card */}
        <div className="card" style={{ border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{activeLesson.duration || '10 mins'}</span>
            <span className="badge badge-green" style={{ fontSize: '0.7rem' }}>📥 Offline Available</span>
          </div>

          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '10px' }}>{activeLesson.title}</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: 1.5 }}>
            {activeLesson.summary}
          </p>

          <div
            style={{
              padding: '14px',
              backgroundColor: 'var(--bg-app)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.88rem',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
              marginBottom: '20px'
            }}
          >
            {activeLesson.content || 'Content for this offline lesson is stored locally.'}
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleCompleteLesson}
              className="btn btn-primary"
              style={{ flex: 1, padding: '10px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            >
              <CheckCircle size={16} />
              <span>Mark as Completed</span>
            </button>

            <button
              onClick={() => {
                voiceService.stopSpeaking();
                if (onNavigate) onNavigate('quizzes');
              }}
              className="btn btn-accent"
              style={{ flex: 1, padding: '10px', fontSize: '0.85rem' }}
            >
              Take Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{activeSubjectTitle}</h2>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Read or listen to lessons offline</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {lessons.map(lesson => (
          <div
            key={lesson.id}
            onClick={() => handleLessonSelect(lesson)}
            className="card"
            style={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              border: '1px solid var(--border-color)',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <BookOpen size={20} />
              </div>

              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{lesson.title}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {lesson.duration || '10 mins'} • Offline Ready
                </div>
              </div>
            </div>

            <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
              Read Lesson
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
