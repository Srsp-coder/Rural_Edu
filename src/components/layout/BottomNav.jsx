import React from 'react';
import { useApp } from '../../context/AppContext';
import { Home, BookOpen, Bot, Award, BarChart3, Settings } from 'lucide-react';

export const BottomNav = () => {
  const { activeScreen, navigateTo } = useApp();

  // Hide bottom nav on splash screen
  if (activeScreen === 'splash') return null;

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'ai-tutor', label: 'AI Tutor', icon: Bot, highlight: true },
    { id: 'quizzes', label: 'Quizzes', icon: Award },
    { id: 'progress', label: 'Progress', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <nav
      style={{
        height: 'var(--bottom-nav-height)',
        backgroundColor: 'var(--bg-card)',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden',
        zIndex: 100,
        boxShadow: '0 -4px 16px rgba(0, 0, 0, 0.04)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)'
      }}
    >
      {navItems.map(item => {
        const Icon = item.icon;
        const isActive = activeScreen === item.id || (item.id === 'subjects' && activeScreen === 'lessons');

        return (
          <button
            key={item.id}
            onClick={() => navigateTo(item.id)}
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '2px',
              background: 'none',
              border: 'none',
              color: isActive ? 'var(--primary)' : 'var(--text-muted)',
              cursor: 'pointer',
              padding: '4px 1px',
              transition: 'all 0.2s ease',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {item.highlight ? (
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--primary-gradient)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(79, 70, 229, 0.35)',
                  marginTop: '-10px',
                  flexShrink: 0
                }}
              >
                <Icon size={20} />
              </div>
            ) : (
              <Icon size={18} strokeWidth={isActive ? 2.4 : 1.8} style={{ flexShrink: 0 }} />
            )}

            <span
              style={{
                fontSize: '0.62rem',
                fontWeight: isActive ? 700 : 500,
                marginTop: item.highlight ? '1px' : '0',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%'
              }}
            >
              {item.label}
            </span>

            {isActive && !item.highlight && (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  width: '16px',
                  height: '3px',
                  backgroundColor: 'var(--primary)',
                  borderRadius: '0 0 4px 4px'
                }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};
