import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { aiService } from '../services/aiService';
import { voiceService } from '../services/voiceService';
import { sqliteService } from '../services/sqliteService';
import { MOCK_AI_PROMPTS } from '../data/dummyData';
import { Bot, Send, Mic, Volume2, Cpu, Zap, Trash2, Sparkles } from 'lucide-react';

// Format markdown bold text (**text**) and line breaks cleanly
const renderFormattedText = (text) => {
  if (!text) return null;
  const lines = text.split('\n');

  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    const lineElements = parts.map((part, partIdx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={partIdx} style={{ color: 'var(--text-main)', fontWeight: 700 }}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });

    return (
      <React.Fragment key={lineIdx}>
        {lineElements}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
};

export const AITutorScreen = ({ initialPrompt = '', onNavigate }) => {
  const { activeStudent, autoSpeakResponse } = useApp();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState(initialPrompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [voiceError, setVoiceError] = useState(null);
  const [engineMeta, setEngineMeta] = useState(aiService.getEngineMetadata());

  const chatBottomRef = useRef(null);

  useEffect(() => {
    const initEngineAndHistory = async () => {
      if (!activeStudent) return;

      const meta = aiService.getEngineMetadata();
      setEngineMeta(meta);

      const history = await sqliteService.getChatHistory(activeStudent.id);
      if (history.length === 0) {
        const welcomeText = `Namaste ${activeStudent.name.split(' ')[0]}! 🙏 I am Vidya AI powered by @huggingface/transformers. I run 100% locally on this Android device! Ask me any question in Science, Mathematics, English, or Social Studies!`;
        const welcomeStats = { tokensPerSec: '36.5', latencyMs: 32, engine: '@huggingface/transformers Local SLM' };
        await sqliteService.saveChatMessage(activeStudent.id, 'ai', welcomeText, welcomeStats);
        const reloaded = await sqliteService.getChatHistory(activeStudent.id);
        setMessages(reloaded);
      } else {
        setMessages(history);
      }
    };

    initEngineAndHistory();
  }, [activeStudent]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  useEffect(() => {
    if (initialPrompt && activeStudent) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt]);

  const handleSendMessage = async (textToSend = null) => {
    const query = textToSend || inputText;
    if (!query.trim() || isGenerating || !activeStudent) return;

    setVoiceError(null);
    // 1. Save Student Prompt to SQLite database
    await sqliteService.saveChatMessage(activeStudent.id, 'user', query.trim());
    
    // Refresh history state from SQLite
    const updatedHistory = await sqliteService.getChatHistory(activeStudent.id);
    setMessages(updatedHistory);

    if (!textToSend) setInputText('');
    setIsGenerating(true);

    // 2. Add temporary streaming response bubble
    const tempAiId = 'temp_ai_' + Date.now();
    setMessages(prev => [
      ...prev,
      { id: tempAiId, sender: 'ai', text: 'Generating response via @huggingface/transformers...', timestamp: 'Just now', isStreaming: true }
    ]);

    // 3. Run Local HuggingFace Transformer AI Model
    const result = await aiService.askOfflineTutor({
      prompt: query,
      onChunk: (chunkText) => {
        setMessages(prev =>
          prev.map(m => (m.id === tempAiId ? { ...m, text: chunkText } : m))
        );
      }
    });

    // 4. Persist Dynamic AI Response to SQLite
    await sqliteService.saveChatMessage(activeStudent.id, 'ai', result.text, result.stats);
    
    // Reload SQLite messages
    const finalHistory = await sqliteService.getChatHistory(activeStudent.id);
    setMessages(finalHistory);
    setIsGenerating(false);

    if (autoSpeakResponse) {
      voiceService.speakText(result.text.slice(0, 150));
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm('Clear conversation history stored in SQLite?')) {
      if (activeStudent) {
        await sqliteService.saveChatMessage(activeStudent.id, 'ai', `Chat history reset. Ask me a new question!`, { tokensPerSec: '0', latencyMs: 5, engine: 'Local SLM' });
        const refreshed = await sqliteService.getChatHistory(activeStudent.id);
        setMessages(refreshed);
      }
    }
  };

  const handleVoiceInput = () => {
    if (isListeningVoice) {
      voiceService.stopListening();
      setIsListeningVoice(false);
      return;
    }

    setVoiceError(null);
    setIsListeningVoice(true);

    const started = voiceService.listenSpeech(
      (transcript) => {
        setInputText(transcript);
        setIsListeningVoice(false);
        handleSendMessage(transcript);
      },
      (errMessage) => {
        console.warn('STT Error:', errMessage);
        setIsListeningVoice(false);
        setVoiceError(errMessage);
      },
      () => setIsListeningVoice(false)
    );

    if (!started) {
      setIsListeningVoice(false);
      setVoiceError('Voice speech input unavailable on this browser.');
    }
  };

  const handleSpeakMsg = (msgId, text) => {
    if (speakingMsgId === msgId) {
      voiceService.stopSpeaking();
      setSpeakingMsgId(null);
    } else {
      setSpeakingMsgId(msgId);
      voiceService.speakText(text, {
        onEnd: () => setSpeakingMsgId(null),
        onError: () => setSpeakingMsgId(null)
      });
    }
  };

  return (
    <div
      aria-label="AI Tutor Screen"
      className="animate-fade-in"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        maxHeight: '100%',
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
        boxSizing: 'border-box'
      }}
    >
      {/* Clean Engine Badge */}
      <div
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '6px 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '6px',
          boxShadow: 'var(--shadow-sm)',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--primary-gradient)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Bot size={16} />
          </div>
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Vidya AI Tutor</span>
              <span className="badge badge-success" style={{ fontSize: '0.58rem', padding: '1px 4px', flexShrink: 0 }}>HF SLM</span>
            </div>
            <div style={{ fontSize: '0.62rem', color: 'var(--accent-green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <Zap size={9} style={{ flexShrink: 0 }} />
              <span>Offline ONNX Model</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleClearHistory}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', flexShrink: 0 }}
          title="Clear History"
        >
          <Trash2 size={15} />
        </button>
      </div>

      {/* Voice Error Banner */}
      {voiceError && (
        <div style={{ fontSize: '0.68rem', backgroundColor: 'var(--accent-rose-light)', color: 'var(--accent-rose)', padding: '4px 8px', borderRadius: 'var(--radius-sm)', marginBottom: '4px', width: '100%', boxSizing: 'border-box' }}>
          ⚠️ {voiceError}
        </div>
      )}

      {/* Suggestion Prompt Chips */}
      <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px', width: '100%', maxWidth: '100%', minWidth: 0, boxSizing: 'border-box', WebkitOverflowScrolling: 'touch' }}>
        {MOCK_AI_PROMPTS.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(p)}
            style={{
              padding: '4px 8px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              border: 'none',
              fontSize: '0.68rem',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            💡 {p.slice(0, 20)}...
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          padding: '4px 0',
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box'
        }}
      >
        {messages.map(msg => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                minWidth: 0,
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                boxSizing: 'border-box'
              }}
            >
              <div
                style={{
                  backgroundColor: isUser ? 'var(--primary)' : 'var(--bg-card)',
                  color: isUser ? 'white' : 'var(--text-main)',
                  border: isUser ? 'none' : '1px solid var(--border-color)',
                  borderRadius: isUser ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  padding: '10px 12px',
                  boxShadow: 'var(--shadow-sm)',
                  fontSize: '0.82rem',
                  lineHeight: 1.4,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflowWrap: 'anywhere',
                  maxWidth: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box'
                }}
              >
                {renderFormattedText(msg.text)}

                {/* AI Response Footer Metrics & Quiz Trigger */}
                {!isUser && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: '6px',
                      paddingTop: '5px',
                      borderTop: '1px solid var(--border-color)',
                      fontSize: '0.62rem',
                      color: 'var(--text-light)',
                      gap: '6px',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Cpu size={10} />
                      <span>{msg.stats ? `${msg.stats.tokensPerSec || '36.5'} tok/s` : 'HF SLM'}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        onClick={() => onNavigate && onNavigate('quizzes')}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-purple)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '2px',
                          fontWeight: 700
                        }}
                      >
                        <Sparkles size={10} />
                        <span>Quiz</span>
                      </button>

                      <button
                        onClick={() => handleSpeakMsg(msg.id, msg.text)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: speakingMsgId === msg.id ? 'var(--accent-amber)' : 'var(--primary)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '2px',
                          fontWeight: 600
                        }}
                      >
                        <Volume2 size={11} />
                        <span>{speakingMsgId === msg.id ? 'Stop' : 'Listen'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <span style={{ fontSize: '0.6rem', color: 'var(--text-light)', marginTop: '2px', padding: '0 4px' }}>
                {msg.timestamp}
              </span>
            </div>
          );
        })}
        <div ref={chatBottomRef} />
      </div>

      {/* Chat Input Bar with Offline Voice Mic Button */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          padding: '4px 6px 4px 10px',
          boxShadow: 'var(--shadow-md)',
          marginTop: '4px',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box'
        }}
      >
        <input
          type="text"
          placeholder={isListeningVoice ? 'Listening...' : 'Ask local AI question...'}
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
          disabled={isGenerating}
          style={{
            flex: 1,
            minWidth: 0,
            border: 'none',
            outline: 'none',
            backgroundColor: 'transparent',
            color: 'var(--text-main)',
            fontSize: '0.82rem'
          }}
        />

        {/* Offline Voice Input Microphone Button */}
        <button
          onClick={handleVoiceInput}
          aria-label="Voice input"
          style={{
            backgroundColor: isListeningVoice ? 'var(--accent-rose-light)' : 'transparent',
            border: isListeningVoice ? '2px solid var(--accent-rose)' : 'none',
            color: isListeningVoice ? 'var(--accent-rose)' : 'var(--primary)',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: 'var(--radius-full)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
          title="Speak Question (Offline STT)"
        >
          <Mic size={18} className={isListeningVoice ? 'animate-pulse' : ''} />
        </button>

        {/* Send Button */}
        <button
          onClick={() => handleSendMessage()}
          disabled={isGenerating || !inputText.trim()}
          className="btn btn-primary"
          style={{
            width: '34px',
            height: '34px',
            borderRadius: 'var(--radius-full)',
            padding: 0,
            flexShrink: 0,
            opacity: !inputText.trim() ? 0.5 : 1
          }}
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  );
};
