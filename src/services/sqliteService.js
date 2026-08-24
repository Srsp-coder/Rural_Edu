// ==========================================================================
// VidyaSetu Local SQLite Database Service
// Full Local SQLite Engine for Capacitor (Android & Web Fallback)
// Stores: Profiles, Subjects, Lessons, Quizzes, Attempts, Progress, AI Chat & Sync Queue
// ==========================================================================

import { Capacitor } from '@capacitor/core';
import { INITIAL_STUDENT_PROFILES, SUBJECTS_DATA, MOCK_QUIZZES } from '../data/dummyData';

// Local storage key for web SQLite store fallback
const WEB_DB_PREFIX = 'vidyasetu_sqlite_tbl_';

class SQLiteService {
  constructor() {
    this.isNative = Capacitor.isNativePlatform();
    this.dbName = 'vidyasetu_db';
    this.isInitialized = false;
    this.sqlitePlugin = null;
    this.dbConnection = null;
  }

  // Initialize SQLite Database and create tables
  async initialize() {
    if (this.isInitialized) return true;

    // Set flag immediately to prevent recursive re-entry
    this.isInitialized = true;

    try {
      if (this.isNative) {
        // Native Capacitor SQLite Plugin setup
        const { CapacitorSQLite, SQLiteConnection } = await import('@capacitor-community/sqlite');
        const sqlite = new SQLiteConnection(CapacitorSQLite);
        this.sqlitePlugin = sqlite;
        const isRet = await sqlite.checkConnectionsConsistency();
        const isConn = (await sqlite.isConnection(this.dbName, false)).result;
        
        if (isRet.result && isConn) {
          this.dbConnection = await sqlite.retrieveConnection(this.dbName, false);
        } else {
          this.dbConnection = await sqlite.createConnection(this.dbName, false, 'no-encryption', 1, false);
        }
        await this.dbConnection.open();
      }

      // Create all 10 SQL tables
      await this.createTables();

      // Seed initial data if database is empty
      await this.seedInitialData();

      console.log('VidyaSetu SQLite Database initialized successfully!');
      return true;
    } catch (err) {
      console.error('SQLite initialization failed, using web database fallback:', err);
      // Fallback initialization
      await this.createTablesWeb();
      await this.seedInitialDataWeb();
      return true;
    }
  }

  // SQL DDL - Table Definitions
  async createTables() {
    const ddlQueries = `
      CREATE TABLE IF NOT EXISTS student_profiles (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        avatar TEXT,
        grade TEXT,
        school TEXT,
        village TEXT,
        points INTEGER DEFAULT 0,
        streak_days INTEGER DEFAULT 0,
        completed_lessons INTEGER DEFAULT 0,
        quizzes_taken INTEGER DEFAULT 0,
        average_quiz_score REAL DEFAULT 0.0,
        badges_json TEXT,
        sync_status TEXT DEFAULT 'synced',
        updated_at TEXT
      );

      CREATE TABLE IF NOT EXISTS subjects (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        icon TEXT,
        color TEXT,
        bg_color TEXT,
        chapters_count INTEGER DEFAULT 0,
        completed_percentage REAL DEFAULT 0.0,
        description TEXT,
        sync_status TEXT DEFAULT 'synced'
      );

      CREATE TABLE IF NOT EXISTS lessons (
        id TEXT PRIMARY KEY,
        subject_id TEXT NOT NULL,
        title TEXT NOT NULL,
        duration TEXT,
        downloaded INTEGER DEFAULT 1,
        summary TEXT,
        content TEXT,
        audio_text TEXT,
        key_points_json TEXT,
        sync_status TEXT DEFAULT 'synced',
        FOREIGN KEY (subject_id) REFERENCES subjects(id)
      );

      CREATE TABLE IF NOT EXISTS quizzes (
        id TEXT PRIMARY KEY,
        subject_id TEXT NOT NULL,
        title TEXT NOT NULL,
        total_questions INTEGER DEFAULT 0,
        time_minutes INTEGER DEFAULT 5,
        sync_status TEXT DEFAULT 'synced',
        FOREIGN KEY (subject_id) REFERENCES subjects(id)
      );

      CREATE TABLE IF NOT EXISTS quiz_questions (
        id TEXT PRIMARY KEY,
        quiz_id TEXT NOT NULL,
        text TEXT NOT NULL,
        options_json TEXT NOT NULL,
        correct_index INTEGER NOT NULL,
        explanation TEXT,
        sync_status TEXT DEFAULT 'synced',
        FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
      );

      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        quiz_id TEXT NOT NULL,
        selected_options_json TEXT,
        score INTEGER NOT NULL,
        total INTEGER NOT NULL,
        percentage REAL NOT NULL,
        timestamp TEXT NOT NULL,
        sync_status TEXT DEFAULT 'pending'
      );

      CREATE TABLE IF NOT EXISTS quiz_scores (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        subject_id TEXT NOT NULL,
        highest_score REAL NOT NULL,
        total_attempts INTEGER DEFAULT 1,
        last_attempt_at TEXT NOT NULL,
        sync_status TEXT DEFAULT 'pending'
      );

      CREATE TABLE IF NOT EXISTS student_progress (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        subject_id TEXT NOT NULL,
        lesson_id TEXT NOT NULL,
        is_completed INTEGER DEFAULT 0,
        is_bookmarked INTEGER DEFAULT 0,
        last_accessed_at TEXT NOT NULL,
        sync_status TEXT DEFAULT 'pending'
      );

      CREATE TABLE IF NOT EXISTS ai_chat_history (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        sender TEXT NOT NULL,
        text TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        stats_json TEXT,
        sync_status TEXT DEFAULT 'pending'
      );

      CREATE TABLE IF NOT EXISTS sync_queue (
        id TEXT PRIMARY KEY,
        student_id TEXT,
        action_type TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        sync_status TEXT DEFAULT 'pending'
      );
    `;

    if (this.isNative && this.dbConnection) {
      await this.dbConnection.execute(ddlQueries);
    } else {
      await this.createTablesWeb();
    }
  }

  // Web Fallback Database helper using IndexedDB/LocalStorage state layer
  async createTablesWeb() {
    const tables = [
      'student_profiles', 'subjects', 'lessons', 'quizzes',
      'quiz_questions', 'quiz_attempts', 'quiz_scores',
      'student_progress', 'ai_chat_history', 'sync_queue'
    ];
    tables.forEach(table => {
      const key = WEB_DB_PREFIX + table;
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify([]));
      }
    });
  }

  getTableWeb(tableName) {
    const key = WEB_DB_PREFIX + tableName;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  }

  setTableWeb(tableName, rows) {
    const key = WEB_DB_PREFIX + tableName;
    localStorage.setItem(key, JSON.stringify(rows));
  }

  // Seed Initial Curriculum, Profiles & Quizzes if database is empty
  async seedInitialData() {
    let isEmpty = false;
    if (this.isNative && this.dbConnection) {
      const res = await this.dbConnection.query(`SELECT COUNT(*) as count FROM student_profiles`);
      const count = res.values && res.values[0] ? (res.values[0].count || res.values[0]['COUNT(*)']) : 0;
      isEmpty = count === 0;
    } else {
      const rows = this.getTableWeb('student_profiles');
      isEmpty = rows.length === 0;
    }

    if (isEmpty) {
      if (this.isNative && this.dbConnection) {
        // Native SQL Seed
        for (const p of INITIAL_STUDENT_PROFILES) {
          await this.dbConnection.run(
            `INSERT INTO student_profiles (id, name, avatar, grade, school, village, points, streak_days, completed_lessons, quizzes_taken, average_quiz_score, badges_json, sync_status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?)`,
            [p.id, p.name, p.avatar, p.grade, p.school, p.village, p.points, p.streakDays, p.completedLessons, p.quizzesTaken, p.averageQuizScore, JSON.stringify(p.badges), new Date().toISOString()]
          );
        }
        for (const s of SUBJECTS_DATA) {
          await this.dbConnection.run(
            `INSERT INTO subjects (id, title, icon, color, bg_color, chapters_count, completed_percentage, description, sync_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'synced')`,
            [s.id, s.title, s.icon, s.color, s.bgColor, s.chaptersCount, s.completedPercentage, s.description]
          );
          for (const l of s.lessons) {
            await this.dbConnection.run(
              `INSERT INTO lessons (id, subject_id, title, duration, downloaded, summary, content, audio_text, key_points_json, sync_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced')`,
              [l.id, s.id, l.title, l.duration, l.downloaded ? 1 : 0, l.summary, l.content, l.audioText, JSON.stringify(l.keyPoints || [])]
            );
          }
        }
        for (const q of MOCK_QUIZZES) {
          await this.dbConnection.run(
            `INSERT INTO quizzes (id, subject_id, title, total_questions, time_minutes, sync_status) VALUES (?, ?, ?, ?, ?, 'synced')`,
            [q.id, q.subjectId, q.title, q.totalQuestions, q.timeMinutes]
          );
          for (const qn of q.questions) {
            await this.dbConnection.run(
              `INSERT INTO quiz_questions (id, quiz_id, text, options_json, correct_index, explanation, sync_status) VALUES (?, ?, ?, ?, ?, ?, 'synced')`,
              [qn.id, q.id, qn.text, JSON.stringify(qn.options), qn.correctIndex, qn.explanation]
            );
          }
        }
      } else {
        await this.seedInitialDataWeb();
      }
    }
  }

  async seedInitialDataWeb() {
    this.setTableWeb('student_profiles', INITIAL_STUDENT_PROFILES.map(p => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      grade: p.grade,
      school: p.school,
      village: p.village,
      points: p.points,
      streak_days: p.streakDays,
      completed_lessons: p.completedLessons,
      quizzes_taken: p.quizzesTaken,
      average_quiz_score: p.averageQuizScore,
      badges_json: JSON.stringify(p.badges),
      sync_status: 'synced',
      updated_at: new Date().toISOString()
    })));

    this.setTableWeb('subjects', SUBJECTS_DATA.map(s => ({
      id: s.id,
      title: s.title,
      icon: s.icon,
      color: s.color,
      bg_color: s.bgColor,
      chapters_count: s.chaptersCount,
      completed_percentage: s.completedPercentage,
      description: s.description,
      sync_status: 'synced'
    })));

    const allLessons = [];
    SUBJECTS_DATA.forEach(s => {
      s.lessons.forEach(l => {
        allLessons.push({
          id: l.id,
          subject_id: s.id,
          title: l.title,
          duration: l.duration,
          downloaded: l.downloaded ? 1 : 0,
          summary: l.summary,
          content: l.content,
          audio_text: l.audioText,
          key_points_json: JSON.stringify(l.keyPoints || []),
          sync_status: 'synced'
        });
      });
    });
    this.setTableWeb('lessons', allLessons);

    this.setTableWeb('quizzes', MOCK_QUIZZES.map(q => ({
      id: q.id,
      subject_id: q.subjectId,
      title: q.title,
      total_questions: q.totalQuestions,
      time_minutes: q.timeMinutes,
      sync_status: 'synced'
    })));

    const allQuestions = [];
    MOCK_QUIZZES.forEach(q => {
      q.questions.forEach(qn => {
        allQuestions.push({
          id: qn.id,
          quiz_id: q.id,
          text: qn.text,
          options_json: JSON.stringify(qn.options),
          correct_index: qn.correctIndex,
          explanation: qn.explanation,
          sync_status: 'synced'
        });
      });
    });
    this.setTableWeb('quiz_questions', allQuestions);
  }

  // ==========================================================================
  // REUSABLE CRUD OPERATIONS FOR ALL 10 DOMAINS
  // ==========================================================================

  // --- 1. Student Profiles ---
  async getStudentProfiles() {
    await this.initialize();
    if (this.isNative && this.dbConnection) {
      const res = await this.dbConnection.query(`SELECT * FROM student_profiles`);
      return (res.values || []).map(p => this.formatProfileRow(p));
    } else {
      const rows = this.getTableWeb('student_profiles');
      return rows.map(p => this.formatProfileRow(p));
    }
  }

  formatProfileRow(p) {
    return {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      grade: p.grade,
      school: p.school,
      village: p.village,
      points: p.points,
      streakDays: p.streak_days,
      completedLessons: p.completed_lessons,
      quizzesTaken: p.quizzes_taken,
      averageQuizScore: p.average_quiz_score,
      badges: typeof p.badges_json === 'string' ? JSON.parse(p.badges_json || '[]') : (p.badges || []),
      syncStatus: p.sync_status || 'synced'
    };
  }

  async saveStudentProfile(profile) {
    await this.initialize();
    const syncStatus = 'pending';
    const updatedAt = new Date().toISOString();

    if (this.isNative && this.dbConnection) {
      await this.dbConnection.run(
        `INSERT INTO student_profiles (id, name, avatar, grade, school, village, points, streak_days, completed_lessons, quizzes_taken, average_quiz_score, badges_json, sync_status, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
         name=excluded.name, avatar=excluded.avatar, grade=excluded.grade, school=excluded.school, village=excluded.village,
         points=excluded.points, streak_days=excluded.streak_days, completed_lessons=excluded.completed_lessons,
         quizzes_taken=excluded.quizzes_taken, average_quiz_score=excluded.average_quiz_score, badges_json=excluded.badges_json,
         sync_status=?, updated_at=?`,
        [
          profile.id, profile.name, profile.avatar, profile.grade, profile.school, profile.village,
          profile.points || 0, profile.streakDays || 0, profile.completedLessons || 0, profile.quizzesTaken || 0, profile.averageQuizScore || 0,
          JSON.stringify(profile.badges || []), syncStatus, updatedAt,
          syncStatus, updatedAt
        ]
      );
    } else {
      const rows = this.getTableWeb('student_profiles');
      const idx = rows.findIndex(r => r.id === profile.id);
      const row = {
        id: profile.id,
        name: profile.name,
        avatar: profile.avatar,
        grade: profile.grade,
        school: profile.school,
        village: profile.village,
        points: profile.points || 0,
        streak_days: profile.streakDays || 0,
        completed_lessons: profile.completedLessons || 0,
        quizzes_taken: profile.quizzesTaken || 0,
        average_quiz_score: profile.averageQuizScore || 0,
        badges_json: JSON.stringify(profile.badges || []),
        sync_status: syncStatus,
        updated_at: updatedAt
      };
      if (idx >= 0) {
        rows[idx] = row;
      } else {
        rows.push(row);
      }
      this.setTableWeb('student_profiles', rows);
    }

    // Add record to sync queue
    await this.addSyncRecord(profile.id, 'PROFILE_UPDATE', profile);
    return profile;
  }

  // --- 2. Subjects & Lessons ---
  async getSubjects() {
    await this.initialize();
    let subjectRows = [];
    let lessonRows = [];

    if (this.isNative && this.dbConnection) {
      const sRes = await this.dbConnection.query(`SELECT * FROM subjects`);
      const lRes = await this.dbConnection.query(`SELECT * FROM lessons`);
      subjectRows = sRes.values || [];
      lessonRows = lRes.values || [];
    } else {
      subjectRows = this.getTableWeb('subjects');
      lessonRows = this.getTableWeb('lessons');
    }

    return subjectRows.map(s => {
      const lessonsForSubject = lessonRows
        .filter(l => l.subject_id === s.id)
        .map(l => ({
          id: l.id,
          title: l.title,
          duration: l.duration,
          downloaded: l.downloaded === 1 || l.downloaded === true,
          summary: l.summary,
          content: l.content,
          audioText: l.audio_text,
          keyPoints: typeof l.key_points_json === 'string' ? JSON.parse(l.key_points_json || '[]') : (l.key_points || [])
        }));

      return {
        id: s.id,
        title: s.title,
        icon: s.icon,
        color: s.color,
        bgColor: s.bg_color,
        chaptersCount: s.chapters_count,
        completedPercentage: s.completed_percentage,
        description: s.description,
        lessons: lessonsForSubject
      };
    });
  }

  async getLessons(subjectId = null) {
    await this.initialize();
    let lessonRows = [];

    if (this.isNative && this.dbConnection) {
      if (subjectId) {
        const res = await this.dbConnection.query(`SELECT * FROM lessons WHERE subject_id = ?`, [subjectId]);
        lessonRows = res.values || [];
      } else {
        const res = await this.dbConnection.query(`SELECT * FROM lessons`);
        lessonRows = res.values || [];
      }
    } else {
      const all = this.getTableWeb('lessons');
      lessonRows = subjectId ? all.filter(l => l.subject_id === subjectId) : all;
    }

    return lessonRows.map(l => ({
      id: l.id,
      subject_id: l.subject_id,
      subjectId: l.subject_id,
      title: l.title,
      duration: l.duration,
      downloaded: l.downloaded === 1 || l.downloaded === true,
      summary: l.summary,
      content: l.content,
      audioText: l.audio_text,
      keyPoints: typeof l.key_points_json === 'string' ? JSON.parse(l.key_points_json || '[]') : (l.key_points || [])
    }));
  }

  // --- 3. Quizzes & Quiz Questions ---
  async getQuizzes() {
    await this.initialize();
    let quizRows = [];
    let questionRows = [];

    if (this.isNative && this.dbConnection) {
      const qRes = await this.dbConnection.query(`SELECT * FROM quizzes`);
      const qnRes = await this.dbConnection.query(`SELECT * FROM quiz_questions`);
      quizRows = qRes.values || [];
      questionRows = qnRes.values || [];
    } else {
      quizRows = this.getTableWeb('quizzes');
      questionRows = this.getTableWeb('quiz_questions');
    }

    return quizRows.map(q => {
      const questionsForQuiz = questionRows
        .filter(qn => qn.quiz_id === q.id)
        .map(qn => ({
          id: qn.id,
          text: qn.text,
          options: typeof qn.options_json === 'string' ? JSON.parse(qn.options_json || '[]') : (qn.options || []),
          correctIndex: qn.correct_index,
          explanation: qn.explanation
        }));

      return {
        id: q.id,
        subjectId: q.subject_id,
        title: q.title,
        totalQuestions: q.total_questions,
        timeMinutes: q.time_minutes,
        questions: questionsForQuiz
      };
    });
  }

  async saveGeneratedQuiz(quizData) {
    await this.initialize();
    const { id, subjectId, title, totalQuestions, timeMinutes, questions } = quizData;

    if (this.isNative && this.dbConnection) {
      await this.dbConnection.run(
        `INSERT INTO quizzes (id, subject_id, title, total_questions, time_minutes) VALUES (?, ?, ?, ?, ?)`,
        [id, subjectId, title, totalQuestions, timeMinutes]
      );

      for (const q of questions) {
        await this.dbConnection.run(
          `INSERT INTO quiz_questions (id, quiz_id, text, options_json, correct_index, explanation) VALUES (?, ?, ?, ?, ?, ?)`,
          [q.id, id, q.text, JSON.stringify(q.options), q.correctIndex, q.explanation || '']
        );
      }
    } else {
      const quizRows = this.getTableWeb('quizzes');
      quizRows.unshift({ id, subject_id: subjectId, title, total_questions: totalQuestions, time_minutes: timeMinutes });
      this.setTableWeb('quizzes', quizRows);

      const qnRows = this.getTableWeb('quiz_questions');
      for (const q of questions) {
        qnRows.push({
          id: q.id,
          quiz_id: id,
          text: q.text,
          options_json: JSON.stringify(q.options),
          correct_index: q.correctIndex,
          explanation: q.explanation || ''
        });
      }
      this.setTableWeb('quiz_questions', qnRows);
    }
  }

  // --- 4. Quiz Attempts & Quiz Scores ---
  async saveQuizAttempt(studentId, quizId, score, total, percentage, selectedOptions = []) {
    await this.initialize();
    const attemptId = 'attempt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const timestamp = new Date().toISOString();
    const syncStatus = 'pending';

    if (this.isNative && this.dbConnection) {
      await this.dbConnection.run(
        `INSERT INTO quiz_attempts (id, student_id, quiz_id, selected_options_json, score, total, percentage, timestamp, sync_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [attemptId, studentId, quizId, JSON.stringify(selectedOptions), score, total, percentage, timestamp, syncStatus]
      );
    } else {
      const rows = this.getTableWeb('quiz_attempts');
      rows.push({
        id: attemptId,
        student_id: studentId,
        quiz_id: quizId,
        selected_options_json: JSON.stringify(selectedOptions),
        score,
        total,
        percentage,
        timestamp,
        sync_status: syncStatus
      });
      this.setTableWeb('quiz_attempts', rows);
    }

    // Add to sync queue
    await this.addSyncRecord(studentId, 'QUIZ_ATTEMPT', { attemptId, quizId, score, total, percentage, timestamp });
    return attemptId;
  }

  async getQuizAttempts(studentId) {
    await this.initialize();
    if (this.isNative && this.dbConnection) {
      const res = await this.dbConnection.query(`SELECT * FROM quiz_attempts WHERE student_id = ? ORDER BY timestamp DESC`, [studentId]);
      return res.values || [];
    } else {
      const rows = this.getTableWeb('quiz_attempts');
      return rows
        .filter(r => r.student_id === studentId)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }
  }

  // --- 5. Student Progress ---
  async saveLessonProgress(studentId, subjectId, lessonId, isCompleted = 1, isBookmarked = 0) {
    await this.initialize();
    const progressId = `prog_${studentId}_${lessonId}`;
    const timestamp = new Date().toISOString();
    const syncStatus = 'pending';

    if (this.isNative && this.dbConnection) {
      await this.dbConnection.run(
        `INSERT INTO student_progress (id, student_id, subject_id, lesson_id, is_completed, is_bookmarked, last_accessed_at, sync_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
         is_completed=excluded.is_completed, is_bookmarked=excluded.is_bookmarked, last_accessed_at=?, sync_status=?`,
        [progressId, studentId, subjectId, lessonId, isCompleted ? 1 : 0, isBookmarked ? 1 : 0, timestamp, syncStatus, timestamp, syncStatus]
      );
    } else {
      const rows = this.getTableWeb('student_progress');
      const idx = rows.findIndex(r => r.id === progressId);
      const row = {
        id: progressId,
        student_id: studentId,
        subject_id: subjectId,
        lesson_id: lessonId,
        is_completed: isCompleted ? 1 : 0,
        is_bookmarked: isBookmarked ? 1 : 0,
        last_accessed_at: timestamp,
        sync_status: syncStatus
      };
      if (idx >= 0) {
        rows[idx] = row;
      } else {
        rows.push(row);
      }
      this.setTableWeb('student_progress', rows);
    }

    await this.addSyncRecord(studentId, 'LESSON_PROGRESS', { lessonId, subjectId, isCompleted, isBookmarked });
  }

  // --- 6. AI Chat History ---
  async saveChatMessage(studentId, sender, text, stats = null) {
    await this.initialize();
    const msgId = 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const syncStatus = 'pending';

    if (this.isNative && this.dbConnection) {
      await this.dbConnection.run(
        `INSERT INTO ai_chat_history (id, student_id, sender, text, timestamp, stats_json, sync_status) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [msgId, studentId, sender, text, timestamp, stats ? JSON.stringify(stats) : null, syncStatus]
      );
    } else {
      const rows = this.getTableWeb('ai_chat_history');
      rows.push({
        id: msgId,
        student_id: studentId,
        sender,
        text,
        timestamp,
        stats_json: stats ? JSON.stringify(stats) : null,
        sync_status: syncStatus
      });
      this.setTableWeb('ai_chat_history', rows);
    }

    await this.addSyncRecord(studentId, 'AI_CHAT_MESSAGE', { msgId, sender, text, timestamp });
    return msgId;
  }

  async getChatHistory(studentId) {
    await this.initialize();
    if (this.isNative && this.dbConnection) {
      const res = await this.dbConnection.query(`SELECT * FROM ai_chat_history WHERE student_id = ? ORDER BY rowid ASC`, [studentId]);
      return (res.values || []).map(m => ({
        id: m.id,
        sender: m.sender,
        text: m.text,
        timestamp: m.timestamp,
        stats: m.stats_json ? JSON.parse(m.stats_json) : null,
        syncStatus: m.sync_status || 'pending'
      }));
    } else {
      const rows = this.getTableWeb('ai_chat_history');
      return rows
        .filter(m => m.student_id === studentId)
        .map(m => ({
          id: m.id,
          sender: m.sender,
          text: m.text,
          timestamp: m.timestamp,
          stats: typeof m.stats_json === 'string' ? JSON.parse(m.stats_json || 'null') : m.stats,
          syncStatus: m.sync_status || 'pending'
        }));
    }
  }

  // --- 7. Sync Queue ---
  async addSyncRecord(studentId, actionType, payload) {
    await this.initialize();
    const id = 'sync_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const createdAt = new Date().toISOString();
    const syncStatus = 'pending';

    if (this.isNative && this.dbConnection) {
      await this.dbConnection.run(
        `INSERT INTO sync_queue (id, student_id, action_type, payload_json, created_at, sync_status) VALUES (?, ?, ?, ?, ?, ?)`,
        [id, studentId, actionType, JSON.stringify(payload), createdAt, syncStatus]
      );
    } else {
      const rows = this.getTableWeb('sync_queue');
      rows.push({
        id,
        student_id: studentId,
        action_type: actionType,
        payload_json: JSON.stringify(payload),
        created_at: createdAt,
        sync_status: syncStatus
      });
      this.setTableWeb('sync_queue', rows);
    }
  }

  async getPendingSyncRecords() {
    await this.initialize();
    if (this.isNative && this.dbConnection) {
      const res = await this.dbConnection.query(`SELECT * FROM sync_queue WHERE sync_status = 'pending'`);
      return res.values || [];
    } else {
      const rows = this.getTableWeb('sync_queue');
      return rows.filter(r => r.sync_status === 'pending');
    }
  }

  async clearSyncQueue() {
    await this.initialize();
    if (this.isNative && this.dbConnection) {
      await this.dbConnection.run(`DELETE FROM sync_queue WHERE sync_status = 'pending'`);
    } else {
      this.setTableWeb('sync_queue', []);
    }
  }

  // --- 8. Bi-Directional Synchronization Helpers ---
  async getAllPendingSyncRecords() {
    await this.initialize();
    const pendingRecords = [];

    const queue = await this.getPendingSyncRecords();
    queue.forEach(q => pendingRecords.push(q));

    if (this.isNative && this.dbConnection) {
      const attempts = (await this.dbConnection.query(`SELECT * FROM quiz_attempts WHERE sync_status = 'pending'`)).values || [];
      attempts.forEach(a => pendingRecords.push({ id: a.id, actionType: 'QUIZ_ATTEMPT', payload: a }));
      const progress = (await this.dbConnection.query(`SELECT * FROM student_progress WHERE sync_status = 'pending'`)).values || [];
      progress.forEach(pr => pendingRecords.push({ id: pr.id, actionType: 'LESSON_PROGRESS', payload: pr }));
      const chats = (await this.dbConnection.query(`SELECT * FROM ai_chat_history WHERE sync_status = 'pending'`)).values || [];
      chats.forEach(c => pendingRecords.push({ id: c.id, actionType: 'AI_CHAT_MESSAGE', payload: c }));
    } else {
      const attempts = this.getTableWeb('quiz_attempts').filter(a => a.sync_status === 'pending');
      attempts.forEach(a => pendingRecords.push({ id: a.id, actionType: 'QUIZ_ATTEMPT', payload: a }));
      const progress = this.getTableWeb('student_progress').filter(pr => pr.sync_status === 'pending');
      progress.forEach(pr => pendingRecords.push({ id: pr.id, actionType: 'LESSON_PROGRESS', payload: pr }));
      const chats = this.getTableWeb('ai_chat_history').filter(c => c.sync_status === 'pending');
      chats.forEach(c => pendingRecords.push({ id: c.id, actionType: 'AI_CHAT_MESSAGE', payload: c }));
    }

    return pendingRecords;
  }

  async markRecordsSynced(syncedIds = []) {
    if (!syncedIds || syncedIds.length === 0) return;
    await this.initialize();

    const tables = ['sync_queue', 'quiz_attempts', 'student_progress', 'ai_chat_history', 'student_profiles'];

    for (const tbl of tables) {
      if (this.isNative && this.dbConnection) {
        const placeholders = syncedIds.map(() => '?').join(',');
        await this.dbConnection.run(
          `UPDATE ${tbl} SET sync_status = 'synced' WHERE id IN (${placeholders})`,
          syncedIds
        );
      } else {
        const rows = this.getTableWeb(tbl);
        rows.forEach(r => {
          if (syncedIds.includes(r.id)) {
            r.sync_status = 'synced';
          }
        });
        this.setTableWeb(tbl, rows);
      }
    }
  }

  async applyCloudUpdates(cloudData = {}) {
    await this.initialize();
    const { student_profiles, quiz_attempts, student_progress } = cloudData;

    if (student_profiles && Array.isArray(student_profiles)) {
      for (const p of student_profiles) {
        await this.saveStudentProfile(p);
      }
    }

    if (quiz_attempts && Array.isArray(quiz_attempts)) {
      for (const a of quiz_attempts) {
        await this.saveQuizAttempt(
          a.student_id, a.quiz_id, a.score, a.total, a.percentage,
          typeof a.selected_options_json === 'string' ? JSON.parse(a.selected_options_json || '[]') : []
        );
      }
    }

    if (student_progress && Array.isArray(student_progress)) {
      for (const pr of student_progress) {
        await this.saveLessonProgress(pr.student_id, pr.subject_id, pr.lesson_id, pr.is_completed ? 1 : 0, pr.is_bookmarked ? 1 : 0);
      }
    }
  }

  // --- Diagnostics & Database Stats ---
  async getDatabaseStats() {
    await this.initialize();
    const stats = {};
    const tables = [
      'student_profiles', 'subjects', 'lessons', 'quizzes',
      'quiz_questions', 'quiz_attempts', 'quiz_scores',
      'student_progress', 'ai_chat_history', 'sync_queue'
    ];

    for (const tbl of tables) {
      if (this.isNative && this.dbConnection) {
        const res = await this.dbConnection.query(`SELECT COUNT(*) as cnt FROM ${tbl}`);
        stats[tbl] = res.values && res.values[0] ? res.values[0].cnt : 0;
      } else {
        const rows = this.getTableWeb(tbl);
        stats[tbl] = rows.length;
      }
    }
    return stats;
  }

  async resetDatabase() {
    const tables = [
      'student_profiles', 'subjects', 'lessons', 'quizzes',
      'quiz_questions', 'quiz_attempts', 'quiz_scores',
      'student_progress', 'ai_chat_history', 'sync_queue'
    ];
    for (const tbl of tables) {
      if (this.isNative && this.dbConnection) {
        await this.dbConnection.run(`DELETE FROM ${tbl}`);
      } else {
        this.setTableWeb(tbl, []);
      }
    }
    await this.seedInitialData();
  }
}

export const sqliteService = new SQLiteService();
