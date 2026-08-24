import React from 'react';
import { NetworkProvider } from './context/NetworkContext';
import { AppProvider, useApp } from './context/AppContext';
import { NetworkBanner } from './components/layout/NetworkBanner';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';

// 9 Required Screens
import { SplashScreen } from './pages/SplashScreen';
import { ProfileScreen } from './pages/ProfileScreen';
import { DashboardScreen } from './pages/DashboardScreen';
import { SubjectsScreen } from './pages/SubjectsScreen';
import { LessonsScreen } from './pages/LessonsScreen';
import { AITutorScreen } from './pages/AITutorScreen';
import { QuizzesScreen } from './pages/QuizzesScreen';
import { ProgressScreen } from './pages/ProgressScreen';
import { SettingsScreen } from './pages/SettingsScreen';

const MainScreenRouter = () => {
  const { activeScreen } = useApp();

  const renderScreen = () => {
    switch (activeScreen) {
      case 'splash':
        return <SplashScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'dashboard':
        return <DashboardScreen />;
      case 'subjects':
        return <SubjectsScreen />;
      case 'lessons':
        return <LessonsScreen />;
      case 'ai-tutor':
        return <AITutorScreen />;
      case 'quizzes':
        return <QuizzesScreen />;
      case 'progress':
        return <ProgressScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <div className="app-container">
      {/* Real-time Network Status Banner */}
      <NetworkBanner />

      {/* Top Header Bar */}
      <Header />

      {/* Main Content Area */}
      <main className="app-content">
        {renderScreen()}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav />
    </div>
  );
};

export default function App() {
  return (
    <NetworkProvider>
      <AppProvider>
        <MainScreenRouter />
      </AppProvider>
    </NetworkProvider>
  );
}
