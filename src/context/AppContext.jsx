import React, { createContext, useContext, useState, useEffect } from 'react';
import { sqliteService } from '../services/sqliteService';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [activeScreen, setActiveScreen] = useState('splash');
  const [activeStudent, setActiveStudent] = useState(null);
  const [allProfiles, setAllProfiles] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]);
  const [quizzesList, setQuizzesList] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [appTheme, setAppTheme] = useState('light');
  const [appLanguage, setAppLanguage] = useState('English');
  const [autoSpeakResponse, setAutoSpeakResponse] = useState(true);
  const [isDbReady, setIsDbReady] = useState(false);

  // Initialize SQLite Database and load data on app startup
  useEffect(() => {
    const initDatabase = async () => {
      try {
        await sqliteService.initialize();
        const profiles = await sqliteService.getStudentProfiles();
        const subjects = await sqliteService.getSubjects();
        const quizzes = await sqliteService.getQuizzes();

        setAllProfiles(profiles);
        setSubjectsList(subjects);
        setQuizzesList(quizzes);

        if (profiles.length > 0) {
          setActiveStudent(profiles[0]);
        }

        if (subjects.length > 0) {
          setSelectedSubject(subjects[0]);
          if (subjects[0].lessons && subjects[0].lessons.length > 0) {
            setSelectedLesson(subjects[0].lessons[0]);
          }
        }

        setIsDbReady(true);
      } catch (err) {
        console.error('Failed to initialize SQLite context:', err);
        setIsDbReady(true);
      }
    };

    initDatabase();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', appTheme);
  }, [appTheme]);

  const navigateTo = (screenId, params = {}) => {
    if (params.subject) setSelectedSubject(params.subject);
    if (params.lesson) setSelectedLesson(params.lesson);
    setActiveScreen(screenId);
  };

  const switchStudentProfile = (studentId) => {
    const found = allProfiles.find(p => p.id === studentId);
    if (found) {
      setActiveStudent(found);
    }
  };

  const updateStudentProfile = async (updatedFields) => {
    if (!activeStudent) return;
    const updated = { ...activeStudent, ...updatedFields };
    setActiveStudent(updated);
    
    // Save to SQLite
    await sqliteService.saveStudentProfile(updated);
    
    // Refresh profiles from SQLite
    const refreshed = await sqliteService.getStudentProfiles();
    setAllProfiles(refreshed);
  };

  const addStudentPoints = async (pointsToAdd) => {
    if (!activeStudent) return;
    const newPoints = (activeStudent.points || 0) + pointsToAdd;
    await updateStudentProfile({ points: newPoints });
  };

  const refreshAppData = async () => {
    const profiles = await sqliteService.getStudentProfiles();
    const subjects = await sqliteService.getSubjects();
    const quizzes = await sqliteService.getQuizzes();
    setAllProfiles(profiles);
    setSubjectsList(subjects);
    setQuizzesList(quizzes);
    if (activeStudent) {
      const refreshedActive = profiles.find(p => p.id === activeStudent.id);
      if (refreshedActive) setActiveStudent(refreshedActive);
    }
  };

  const toggleTheme = () => {
    setAppTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <AppContext.Provider
      value={{
        activeScreen,
        setActiveScreen,
        navigateTo,
        activeStudent,
        switchStudentProfile,
        updateStudentProfile,
        addStudentPoints,
        allProfiles,
        subjectsList,
        quizzesList,
        selectedSubject,
        setSelectedSubject,
        selectedLesson,
        setSelectedLesson,
        appTheme,
        toggleTheme,
        appLanguage,
        setAppLanguage,
        autoSpeakResponse,
        setAutoSpeakResponse,
        isDbReady,
        refreshAppData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
