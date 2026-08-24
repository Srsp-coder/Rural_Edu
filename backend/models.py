# ==========================================================================
# Flask Cloud Backend - SQLAlchemy Database Models (PostgreSQL Compatible)
# Matches client local SQLite schema for seamless cloud sync
# ==========================================================================

from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class StudentProfile(db.Model):
    __tablename__ = 'student_profiles'

    id = db.Column(db.String(100), primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    avatar = db.Column(db.String(20))
    grade = db.Column(db.String(50))
    school = db.Column(db.String(200))
    village = db.Column(db.String(200))
    points = db.Column(db.Integer, default=0)
    streak_days = db.Column(db.Integer, default=0)
    completed_lessons = db.Column(db.Integer, default=0)
    quizzes_taken = db.Column(db.Integer, default=0)
    average_quiz_score = db.Column(db.Float, default=0.0)
    badges_json = db.Column(db.Text)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "avatar": self.avatar,
            "grade": self.grade,
            "school": self.school,
            "village": self.village,
            "points": self.points,
            "streak_days": self.streak_days,
            "completed_lessons": self.completed_lessons,
            "quizzes_taken": self.quizzes_taken,
            "average_quiz_score": self.average_quiz_score,
            "badges_json": self.badges_json,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }

class StudentProgress(db.Model):
    __tablename__ = 'student_progress'

    id = db.Column(db.String(100), primary_key=True)
    student_id = db.Column(db.String(100), nullable=False)
    subject_id = db.Column(db.String(100), nullable=False)
    lesson_id = db.Column(db.String(100), nullable=False)
    is_completed = db.Column(db.Boolean, default=False)
    is_bookmarked = db.Column(db.Boolean, default=False)
    last_accessed_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "subject_id": self.subject_id,
            "lesson_id": self.lesson_id,
            "is_completed": self.is_completed,
            "is_bookmarked": self.is_bookmarked,
            "last_accessed_at": self.last_accessed_at.isoformat() if self.last_accessed_at else None
        }

class QuizAttempt(db.Model):
    __tablename__ = 'quiz_attempts'

    id = db.Column(db.String(100), primary_key=True)
    student_id = db.Column(db.String(100), nullable=False)
    quiz_id = db.Column(db.String(100), nullable=False)
    selected_options_json = db.Column(db.Text)
    score = db.Column(db.Integer, nullable=False)
    total = db.Column(db.Integer, nullable=False)
    percentage = db.Column(db.Float, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "quiz_id": self.quiz_id,
            "selected_options_json": self.selected_options_json,
            "score": self.score,
            "total": self.total,
            "percentage": self.percentage,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None
        }

class QuizScore(db.Model):
    __tablename__ = 'quiz_scores'

    id = db.Column(db.String(100), primary_key=True)
    student_id = db.Column(db.String(100), nullable=False)
    subject_id = db.Column(db.String(100), nullable=False)
    highest_score = db.Column(db.Float, nullable=False)
    total_attempts = db.Column(db.Integer, default=1)
    last_attempt_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "subject_id": self.subject_id,
            "highest_score": self.highest_score,
            "total_attempts": self.total_attempts,
            "last_attempt_at": self.last_attempt_at.isoformat() if self.last_attempt_at else None
        }

class AIChatHistory(db.Model):
    __tablename__ = 'ai_chat_history'

    id = db.Column(db.String(100), primary_key=True)
    student_id = db.Column(db.String(100), nullable=False)
    sender = db.Column(db.String(20), nullable=False)
    text = db.Column(db.Text, nullable=False)
    timestamp = db.Column(db.String(100))
    stats_json = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "sender": self.sender,
            "text": self.text,
            "timestamp": self.timestamp,
            "stats_json": self.stats_json,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }

class SyncRecord(db.Model):
    __tablename__ = 'sync_records'

    id = db.Column(db.String(100), primary_key=True)
    student_id = db.Column(db.String(100))
    action_type = db.Column(db.String(100), nullable=False)
    payload_json = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "action_type": self.action_type,
            "payload_json": self.payload_json,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
