# ==========================================================================
# Flask Cloud Backend Server for VidyaSetu Offline AI Tutor
# Handles REST APIs, PostgreSQL Synchronization, Content Upload & Download
# ==========================================================================

import os
import json
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from models import db, StudentProfile, StudentProgress, QuizAttempt, QuizScore, AIChatHistory, SyncRecord

app = Flask(__name__)
CORS(app)

# Database Configuration (PostgreSQL with SQLite fallback)
pg_url = os.getenv('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5432/vidyasetu_cloud')
if pg_url.startswith('postgres://'):
    pg_url = pg_url.replace('postgres://', 'postgresql://', 1)

# Default to SQLite local database file if PostgreSQL is not specified or unavailable
use_sqlite = os.getenv('USE_SQLITE', 'false').lower() == 'true'

if use_sqlite:
    db_uri = "sqlite:///" + os.path.join(os.path.dirname(__file__), "cloud_vidyasetu.db")
else:
    # Test connection attempt or fallback to SQLite
    try:
        import psycopg2
        conn = psycopg2.connect("dbname=vidyasetu_cloud user=postgres password=postgres host=localhost port=5432", connect_timeout=1)
        conn.close()
        db_uri = pg_url
    except Exception:
        db_uri = "sqlite:///" + os.path.join(os.path.dirname(__file__), "cloud_vidyasetu.db")

app.config['SQLALCHEMY_DATABASE_URI'] = db_uri
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

with app.app_context():
    db.create_all()
    print(f"Connected to Cloud Database: {db_uri}")

# --- 1. Health & Server Status Endpoints ---

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "online",
        "service": "VidyaSetu Cloud Backend",
        "database_uri": app.config['SQLALCHEMY_DATABASE_URI'].split('@')[-1] if '@' in app.config['SQLALCHEMY_DATABASE_URI'] else "SQLite Cloud Database",
        "server_time": datetime.utcnow().isoformat()
    }), 200

@app.route('/api/sync/status', methods=['GET'])
def sync_status():
    with app.app_context():
        profile_count = StudentProfile.query.count()
        attempt_count = QuizAttempt.query.count()
        chat_count = AIChatHistory.query.count()
        record_count = SyncRecord.query.count()

    return jsonify({
        "status": "ready",
        "total_students": profile_count,
        "total_quiz_attempts": attempt_count,
        "total_ai_chats": chat_count,
        "total_sync_records": record_count,
        "server_timestamp": datetime.utcnow().isoformat()
    }), 200

# --- 2. Bi-Directional Synchronization Endpoints ---

@app.route('/api/sync/upload', methods=['POST'])
def sync_upload():
    """
    Receives batch array of pending local SQLite records.
    Upserts records into PostgreSQL / Cloud DB, preventing duplicates.
    Returns list of synced record IDs to mark as 'synced' in client SQLite.
    """
    data = request.get_json(silent=True) or {}
    records = data.get('records', [])
    synced_ids = []
    errors = []

    if not records and 'payload' in data:
        records = [data['payload']]

    for rec in records:
        try:
            rec_id = rec.get('id')
            action_type = rec.get('actionType') or rec.get('action_type') or rec.get('type')
            payload = rec.get('payload') or rec.get('payload_json') or rec
            student_id = rec.get('studentId') or rec.get('student_id') or 'student_1'

            if isinstance(payload, str):
                try:
                    payload = json.loads(payload)
                except Exception:
                    pass

            # A. Student Profile Upload
            if action_type == 'PROFILE_UPDATE' or 'avatar' in payload:
                pid = payload.get('id', student_id)
                prof = StudentProfile.query.get(pid)
                if not prof:
                    prof = StudentProfile(id=pid, name=payload.get('name', 'Student'))
                    db.session.add(prof)

                prof.name = payload.get('name', prof.name)
                prof.avatar = payload.get('avatar', prof.avatar)
                prof.grade = payload.get('grade', prof.grade)
                prof.school = payload.get('school', prof.school)
                prof.village = payload.get('village', prof.village)
                prof.points = payload.get('points', prof.points)
                prof.streak_days = payload.get('streakDays', prof.streak_days)
                prof.completed_lessons = payload.get('completedLessons', prof.completed_lessons)
                prof.quizzes_taken = payload.get('quizzesTaken', prof.quizzes_taken)
                prof.average_quiz_score = payload.get('averageQuizScore', prof.average_quiz_score)
                if 'badges' in payload:
                    prof.badges_json = json.dumps(payload['badges'])

            # B. Quiz Attempt Upload
            elif action_type == 'QUIZ_ATTEMPT' or 'quizId' in payload or 'score' in payload:
                qid = payload.get('attemptId') or rec_id
                attempt = QuizAttempt.query.get(qid)
                if not attempt:
                    attempt = QuizAttempt(
                        id=qid,
                        student_id=student_id,
                        quiz_id=payload.get('quizId', 'quiz_1'),
                        selected_options_json=json.dumps(payload.get('selectedOptions', [])),
                        score=payload.get('score', 0),
                        total=payload.get('total', 1),
                        percentage=payload.get('percentage', 0.0),
                        timestamp=datetime.utcnow()
                    )
                    db.session.add(attempt)

            # C. Lesson Progress Upload
            elif action_type == 'LESSON_PROGRESS' or 'lessonId' in payload:
                prog_id = f"prog_{student_id}_{payload.get('lessonId')}"
                prog = StudentProgress.query.get(prog_id)
                if not prog:
                    prog = StudentProgress(
                        id=prog_id,
                        student_id=student_id,
                        subject_id=payload.get('subjectId', 'math'),
                        lesson_id=payload.get('lessonId', 'lesson_1')
                    )
                    db.session.add(prog)

                prog.is_completed = bool(payload.get('isCompleted', True))
                prog.is_bookmarked = bool(payload.get('isBookmarked', False))

            # D. AI Chat History Upload
            elif action_type == 'AI_CHAT_MESSAGE' or 'text' in payload:
                msg_id = payload.get('msgId') or rec_id
                chat = AIChatHistory.query.get(msg_id)
                if not chat:
                    chat = AIChatHistory(
                        id=msg_id,
                        student_id=student_id,
                        sender=payload.get('sender', 'user'),
                        text=payload.get('text', ''),
                        timestamp=payload.get('timestamp', 'Just now'),
                        stats_json=json.dumps(payload.get('stats', {})) if payload.get('stats') else None
                    )
                    db.session.add(chat)

            # Log generic sync record
            srec = SyncRecord.query.get(rec_id)
            if not srec:
                srec = SyncRecord(
                    id=rec_id,
                    student_id=student_id,
                    action_type=action_type or 'SYNC_EVENT',
                    payload_json=json.dumps(payload) if not isinstance(payload, str) else payload
                )
                db.session.add(srec)

            if rec_id:
                synced_ids.append(rec_id)

        except Exception as err:
            db.session.rollback()
            errors.append(str(err))

    try:
        db.session.commit()
    except Exception as commit_err:
        db.session.rollback()
        return jsonify({"success": False, "message": f"Database commit failed: {commit_err}"}), 500

    return jsonify({
        "success": True,
        "synced_count": len(synced_ids),
        "synced_ids": synced_ids,
        "errors": errors,
        "message": f"Successfully uploaded and synchronized {len(synced_ids)} records to Flask cloud database!"
    }), 200

@app.route('/api/sync/download', methods=['GET'])
def sync_download():
    """
    Downloads updated cloud records (student profiles, quiz attempts, lesson progress)
    so client can merge them into local SQLite database.
    """
    student_id = request.args.get('student_id', 'student_1')

    profiles = StudentProfile.query.filter_by(id=student_id).all()
    attempts = QuizAttempt.query.filter_by(student_id=student_id).all()
    progress = StudentProgress.query.filter_by(student_id=student_id).all()

    return jsonify({
        "success": True,
        "student_profiles": [p.to_dict() for p in profiles],
        "quiz_attempts": [a.to_dict() for a in attempts],
        "student_progress": [pr.to_dict() for pr in progress],
        "download_timestamp": datetime.utcnow().isoformat()
    }), 200

# --- 3. Analytics & Students Endpoints ---

@app.route('/api/students', methods=['GET'])
def get_students():
    students = StudentProfile.query.all()
    return jsonify({
        "count": len(students),
        "students": [s.to_dict() for s in students]
    }), 200

@app.route('/api/progress', methods=['GET'])
def get_progress():
    attempts = QuizAttempt.query.all()
    chats = AIChatHistory.query.all()
    return jsonify({
        "total_quiz_attempts": len(attempts),
        "total_ai_chats": len(chats),
        "recent_attempts": [a.to_dict() for a in attempts[-5:]]
    }), 200

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
