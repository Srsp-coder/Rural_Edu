import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { sqliteService } from '../services/sqliteService';
import { quizGeneratorService } from '../services/quizGeneratorService';
import { Trophy, HelpCircle, CheckCircle2, XCircle, Clock, Award, Sparkles, RefreshCw, ArrowLeft, ArrowRight } from 'lucide-react';

export const QuizzesScreen = ({ initialSubjectId = null }) => {
  const { activeStudent, addStudentPoints, refreshAppData } = useApp();
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizResult, setQuizResult] = useState(null);

  // AI Quiz Generator modal state
  const [showGeneratorModal, setShowGeneratorModal] = useState(false);
  const [genSubject, setGenSubject] = useState('science');
  const [genTopic, setGenTopic] = useState('Photosynthesis & Plants');
  const [isGenerating, setIsGenerating] = useState(false);

  const loadQuizzesAndAttempts = async () => {
    if (!activeStudent) return;
    const qList = await sqliteService.getQuizzes();
    setQuizzes(qList);
    const aList = await sqliteService.getQuizAttempts(activeStudent.id);
    setAttempts(aList);
  };

  useEffect(() => {
    loadQuizzesAndAttempts();
  }, [activeStudent]);

  const handleStartQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setCurrentQIndex(0);
    setSelectedAnswers({});
    setQuizCompleted(false);
    setQuizResult(null);
  };

  const handleSelectOption = (questionId, optionIndex) => {
    if (quizCompleted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleGenerateAIQuiz = async () => {
    if (!genTopic.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
      const newQuiz = await quizGeneratorService.generateQuiz({
        subjectId: genSubject,
        topic: genTopic.trim(),
        questionCount: 4
      });
      await loadQuizzesAndAttempts();
      setIsGenerating(false);
      setShowGeneratorModal(false);
      handleStartQuiz(newQuiz);
    } catch (err) {
      console.warn('AI Quiz Generation failed:', err);
      setIsGenerating(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz || !activeStudent) return;

    let score = 0;
    const total = activeQuiz.questions ? activeQuiz.questions.length : 4;

    try {
      if (activeQuiz.questions) {
        activeQuiz.questions.forEach(q => {
          if (selectedAnswers[q.id] === q.correctIndex) {
            score++;
          }
        });
      }

      const percentage = Math.round((score / Math.max(total, 1)) * 100);
      const earnedPoints = score * 10;

      // 1. Save quiz attempt into SQLite database
      await sqliteService.saveQuizAttempt(
        activeStudent.id,
        activeQuiz.id,
        score,
        total,
        percentage,
        selectedAnswers
      );

      // 2. Update student points in SQLite
      if (earnedPoints > 0 && addStudentPoints) {
        await addStudentPoints(earnedPoints);
      }

      setQuizResult({ score, total, percentage, earnedPoints });
      setQuizCompleted(true);
      await loadQuizzesAndAttempts();
      if (refreshAppData) await refreshAppData();
    } catch (err) {
      console.warn('Quiz submission error handled:', err);
      const percentage = Math.round((score / Math.max(total, 1)) * 100);
      setQuizResult({ score, total, percentage, earnedPoints: score * 10 });
      setQuizCompleted(true);
    }
  };

  // Render Interactive Quiz Runner View
  if (activeQuiz) {
    const currentQ = activeQuiz.questions[currentQIndex];

    return (
      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Quiz Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            onClick={() => setActiveQuiz(null)}
            className="btn btn-outline"
            style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <ArrowLeft size={14} />
            <span>Back to Quizzes</span>
          </button>
          <div className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
            Question {currentQIndex + 1} of {activeQuiz.questions.length}
          </div>
        </div>

        {!quizCompleted ? (
          <div className="card" style={{ border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '14px', lineHeight: 1.4 }}>
              {currentQ.text}
            </h3>

            {/* Options List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedAnswers[currentQ.id] === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(currentQ.id, idx)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                      backgroundColor: isSelected ? 'var(--primary-light)' : 'var(--bg-app)',
                      color: isSelected ? 'var(--primary)' : 'var(--text-main)',
                      fontWeight: isSelected ? 700 : 500,
                      textAlign: 'left',
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: 'var(--radius-full)',
                        border: isSelected ? '2px solid var(--primary)' : '1px solid var(--text-muted)',
                        backgroundColor: isSelected ? 'var(--primary)' : 'transparent',
                        color: isSelected ? 'white' : 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 700
                      }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span style={{ flex: 1 }}>{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Step Navigation Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
              <button
                onClick={() => setCurrentQIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQIndex === 0}
                className="btn btn-outline"
                style={{ padding: '8px 16px', fontSize: '0.8rem' }}
              >
                Previous
              </button>

              {currentQIndex < activeQuiz.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQIndex(prev => prev + 1)}
                  disabled={selectedAnswers[currentQ.id] === undefined}
                  className="btn btn-primary"
                  style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                >
                  Next Question
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(selectedAnswers).length < activeQuiz.questions.length}
                  className="btn btn-accent"
                  style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Quiz Results Completion Card */
          <div className="card text-center" style={{ padding: '24px 16px', border: '1px solid var(--border-color)' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: quizResult.percentage >= 70 ? 'var(--accent-green-light)' : 'var(--accent-amber-light)',
                color: quizResult.percentage >= 70 ? 'var(--accent-green)' : 'var(--accent-amber)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px auto'
              }}
            >
              <Trophy size={32} />
            </div>

            <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Quiz Completed!</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Saved locally to SQLite database
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
                padding: '14px',
                backgroundColor: 'var(--bg-app)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '16px'
              }}
            >
              <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{quizResult.score} / {quizResult.total}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Score</div>
              </div>
              <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-green)' }}>{quizResult.percentage}%</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Accuracy</div>
              </div>
              <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-amber)' }}>+{quizResult.earnedPoints}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Points Earned</div>
              </div>
            </div>

            {/* Answer Explanations Review */}
            <div style={{ textAlign: 'left', marginBottom: '20px' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '10px' }}>Question Review:</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {activeQuiz.questions.map((q, idx) => {
                  const isCorrect = selectedAnswers[q.id] === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      style={{
                        padding: '10px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: isCorrect ? 'var(--accent-green-light)' : 'var(--accent-rose-light)',
                        border: `1px solid ${isCorrect ? 'var(--accent-green)' : 'var(--accent-rose)'}`
                      }}
                    >
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, display: 'flex', gap: '6px' }}>
                        <span>{idx + 1}.</span>
                        <span style={{ flex: 1 }}>{q.text}</span>
                        <span>{isCorrect ? '✅' : '❌'}</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', marginTop: '4px', opacity: 0.9 }}>
                        💡 <strong>Explanation:</strong> {q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button onClick={() => setActiveQuiz(null)} className="btn btn-primary" style={{ width: '100%', padding: '10px' }}>
              Back to Quizzes Dashboard
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top Banner & AI Quiz Generator Trigger */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, var(--accent-purple), var(--primary))',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 18px'
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Practice Quizzes</h2>
          <p style={{ fontSize: '0.78rem', opacity: 0.9 }}>Take quizzes offline & earn learning points</p>
        </div>

        <button
          onClick={() => setShowGeneratorModal(true)}
          className="btn"
          style={{
            backgroundColor: 'white',
            color: 'var(--accent-purple)',
            fontWeight: 800,
            fontSize: '0.8rem',
            padding: '8px 14px',
            borderRadius: 'var(--radius-full)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: 'var(--shadow-md)'
          }}
        >
          <Sparkles size={16} />
          <span>Generate AI Quiz</span>
        </button>
      </div>

      {/* AI Quiz Generator Modal */}
      {showGeneratorModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <div className="card" style={{ width: '100%', maxWidth: '380px', backgroundColor: 'var(--bg-card)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={18} style={{ color: 'var(--accent-purple)' }} />
              Generate AI Quiz (100% Offline)
            </h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
              Choose a subject & topic. The local AI will build 4 multiple-choice questions for you.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Subject:</label>
                <select
                  value={genSubject}
                  onChange={e => setGenSubject(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-app)',
                    color: 'var(--text-main)'
                  }}
                >
                  <option value="science">🔬 Science & Physics</option>
                  <option value="math">📐 Mathematics & Fractions</option>
                  <option value="english">📖 English Grammar & Vocabulary</option>
                  <option value="social">🌍 Social Studies & Village Governance</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Topic Name:</label>
                <input
                  type="text"
                  value={genTopic}
                  onChange={e => setGenTopic(e.target.value)}
                  placeholder="e.g. Photosynthesis, Fractions, Gravity"
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-app)',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setShowGeneratorModal(false)}
                className="btn btn-outline"
                style={{ flex: 1, padding: '8px' }}
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateAIQuiz}
                disabled={isGenerating || !genTopic.trim()}
                className="btn btn-primary"
                style={{ flex: 1, padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <RefreshCw size={14} className={isGenerating ? 'animate-spin' : ''} />
                <span>{isGenerating ? 'Generating...' : 'Start AI Quiz'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Available Quizzes List */}
      <div>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '10px' }}>Available Quizzes</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {quizzes.map(quiz => (
            <div
              key={quiz.id}
              className="card"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 16px',
                border: '1px solid var(--border-color)'
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{quiz.title}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', gap: '10px' }}>
                  <span>{quiz.totalQuestions} Questions</span>
                  <span>•</span>
                  <span>{quiz.timeMinutes} Mins</span>
                </div>
              </div>

              <button
                onClick={() => handleStartQuiz(quiz)}
                className="btn btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.78rem' }}
              >
                Start Quiz
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Previous Quiz Attempts History */}
      <div>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '10px' }}>Previous Quiz Attempts</h3>
        {attempts.length === 0 ? (
          <div className="card text-center" style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            No quiz attempts recorded yet. Start a quiz above!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {attempts.slice(0, 5).map(att => (
              <div
                key={att.id}
                style={{
                  padding: '10px 14px',
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>Quiz Attempt ({att.quiz_id})</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-light)' }}>
                    {new Date(att.timestamp).toLocaleDateString()} at {new Date(att.timestamp).toLocaleTimeString()}
                  </div>
                </div>

                <div className={`badge ${att.percentage >= 70 ? 'badge-success' : 'badge-amber'}`} style={{ fontSize: '0.78rem' }}>
                  {att.score} / {att.total} ({att.percentage}%)
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
