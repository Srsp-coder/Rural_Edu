// ==========================================================================
// Offline Voice Interaction Service (STT & TTS)
// Handles Speech-To-Text (Voice Recognition) & Text-To-Speech (Audio Readout)
// Operates offline where supported on Android devices and Web browsers
// ==========================================================================

class VoiceService {
  constructor() {
    this.synthesis = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.recognition = null;
    this.isListening = false;
    this.isSpeaking = false;
    this.voices = [];
    this.initVoices();
  }

  initVoices() {
    if (!this.synthesis) return;
    const loadVoices = () => {
      try {
        this.voices = this.synthesis.getVoices() || [];
      } catch (e) {
        this.voices = [];
      }
    };
    loadVoices();
    if (this.synthesis.onvoiceschanged !== undefined) {
      this.synthesis.onvoiceschanged = loadVoices;
    }
  }

  // --- 1. Text-To-Speech (TTS Audio Readout) ---
  speakText(text, options = {}) {
    if (!this.synthesis) {
      console.warn('SpeechSynthesis is not supported in this environment.');
      if (options.onError) options.onError('TTS SpeechSynthesis unsupported on this device.');
      return false;
    }

    // Cancel any ongoing speech output
    this.stopSpeaking();

    const cleanText = text.replace(/[*#_`]/g, '').trim();
    if (!cleanText) return false;

    try {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = options.rate || 0.95; // Slower pace for primary students
      utterance.pitch = options.pitch || 1.0;
      utterance.volume = options.volume || 1.0;

      // Re-populate voices if empty
      if (!this.voices || this.voices.length === 0) {
        this.voices = this.synthesis.getVoices() || [];
      }

      // Prefer Indian English or Hindi voices if available on mobile
      const indianVoice = this.voices.find(
        v => v.lang.includes('en-IN') || v.lang.includes('hi-IN') || v.name.includes('India')
      ) || this.voices.find(v => v.lang.startsWith('en')) || (this.voices.length > 0 ? this.voices[0] : null);

      if (indianVoice) {
        utterance.voice = indianVoice;
      }

      utterance.onstart = () => {
        this.isSpeaking = true;
        if (options.onStart) options.onStart();
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        if (options.onEnd) options.onEnd();
      };

      utterance.onerror = (err) => {
        this.isSpeaking = false;
        console.warn('TTS Speech Error:', err);
        if (options.onError) options.onError(err);
      };

      this.synthesis.speak(utterance);
      return true;
    } catch (err) {
      this.isSpeaking = false;
      console.warn('TTS Execution Error:', err);
      if (options.onError) options.onError(err.message);
      return false;
    }
  }

  stopSpeaking() {
    if (this.synthesis) {
      try {
        this.synthesis.cancel();
      } catch (e) {}
      this.isSpeaking = false;
    }
  }

  // --- 2. Speech-To-Text (STT Voice Microphone Input) ---
  listenSpeech(onResult, onError, onEnd) {
    const SpeechRecognition = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition || window.mozSpeechRecognition || window.msSpeechRecognition)
      : null;

    if (!SpeechRecognition) {
      console.warn('SpeechRecognition API is not supported in this mobile browser.');
      if (onError) onError('Microphone SpeechRecognition unavailable on this browser/device.');
      return false;
    }

    try {
      if (this.recognition) {
        try {
          this.recognition.abort();
        } catch (e) {}
      }

      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.maxAlternatives = 1;
      this.recognition.lang = 'en-IN'; // Default to Indian English / Hindi mix

      this.recognition.onstart = () => {
        this.isListening = true;
      };

      this.recognition.onresult = (event) => {
        this.isListening = false;
        if (event.results && event.results[0] && event.results[0][0]) {
          const transcript = event.results[0][0].transcript;
          if (onResult) onResult(transcript);
        }
      };

      this.recognition.onerror = (event) => {
        this.isListening = false;
        console.warn('STT Error Event:', event.error);
        let errorMsg = `Voice input error: ${event.error}`;
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          errorMsg = 'Microphone permission denied. Please allow mic access in your mobile browser settings.';
        } else if (event.error === 'no-speech') {
          errorMsg = 'No speech detected. Please speak clearly into your microphone.';
        } else if (event.error === 'network') {
          errorMsg = 'Network speech recognition requires internet on some devices. You can also type your question!';
        }
        if (onError) onError(errorMsg);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (onEnd) onEnd();
      };

      this.recognition.start();
      return true;
    } catch (err) {
      this.isListening = false;
      if (onError) onError(err.message || 'Failed to start microphone speech input.');
      return false;
    }
  }

  stopListening() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {}
      this.isListening = false;
    }
  }

  isSpeechSupported() {
    if (typeof window === 'undefined') return false;
    return !!(window.speechSynthesis || window.SpeechRecognition || window.webkitSpeechRecognition);
  }
}

export const voiceService = new VoiceService();
