// ==========================================================================
// Storage Service (Delegates directly to SQLite Service)
// Stores all data locally in SQLite with sync_status fields for cloud sync
// ==========================================================================

import { sqliteService } from './sqliteService';

export const storageService = {
  getStorageEngineName: () => {
    return sqliteService.isNative ? 'Capacitor Native SQLite (vidyasetu_db)' : 'Web SQLite Store (vidyasetu_db)';
  },

  // Student Profiles
  getProfiles: async () => {
    return await sqliteService.getStudentProfiles();
  },

  saveProfile: async (profile) => {
    return await sqliteService.saveStudentProfile(profile);
  },

  // Quiz Results & Attempts
  saveQuizResult: async (quizResult) => {
    const { studentId, quizId, score, total, percentage, selectedOptions } = quizResult;
    return await sqliteService.saveQuizAttempt(
      studentId || 'student_1',
      quizId || 'quiz_1',
      score,
      total,
      percentage,
      selectedOptions || []
    );
  },

  getQuizResults: async (studentId = 'student_1') => {
    return await sqliteService.getQuizAttempts(studentId);
  },

  // Lesson Progress & Bookmarks
  saveLessonProgress: async (studentId, subjectId, lessonId, isCompleted, isBookmarked) => {
    return await sqliteService.saveLessonProgress(studentId, subjectId, lessonId, isCompleted, isBookmarked);
  },

  // AI Chat History
  saveChatMessage: async (studentId, sender, text, stats) => {
    return await sqliteService.saveChatMessage(studentId, sender, text, stats);
  },

  getChatHistory: async (studentId) => {
    return await sqliteService.getChatHistory(studentId);
  },

  // Sync Queue
  getSyncQueue: async () => {
    return await sqliteService.getPendingSyncRecords();
  },

  addToSyncQueue: async (studentId, actionType, payload) => {
    await sqliteService.addSyncRecord(studentId, actionType, payload);
    const pending = await sqliteService.getPendingSyncRecords();
    return pending.length;
  },

  clearSyncQueue: async () => {
    await sqliteService.clearSyncQueue();
  },

  // Database Stats
  getDatabaseStats: async () => {
    return await sqliteService.getDatabaseStats();
  },

  resetDatabase: async () => {
    await sqliteService.resetDatabase();
  }
};
