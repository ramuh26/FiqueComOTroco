import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

/**
 * Fala uma mensagem em Português do Brasil, com fallback para Web Speech API no navegador/PWA.
 */
export async function speakPortuguese(text: string): Promise<void> {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const ptVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith('pt-br')
      );
      if (ptVoice) {
        utterance.voice = ptVoice;
      }

      window.speechSynthesis.speak(utterance);
      return;
    } catch {
      // Continua para tentar expo-speech
    }
  }

  try {
    const speaking = await Speech.isSpeakingAsync();
    if (speaking) {
      await Speech.stop();
    }
    Speech.speak(text, {
      language: 'pt-BR',
      rate: 0.95,
      pitch: 1.0,
    });
  } catch {
    // Silencioso caso TTS não esteja disponível
  }
}

export async function stopSpeaking(): Promise<void> {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignora falhas
    }
  }

  try {
    await Speech.stop();
  } catch {
    // Ignora falhas de parada
  }
}
