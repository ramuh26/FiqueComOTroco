import AsyncStorage from '@react-native-async-storage/async-storage';
import type { VerificationStatus } from './currency';

export type StoredVerificationStatus = VerificationStatus | 'not_checked';

export interface HistoryEntry {
  id: string;
  timestamp: number;
  purchaseCents: number;
  paidCents: number;
  changeCents: number;
  receivedCents: number;
  verifiedStatus: StoredVerificationStatus;
}

const HISTORY_STORAGE_KEY = '@fique_com_o_troco:history_v1';
const SETTINGS_STORAGE_KEY = '@fique_com_o_troco:a11y_settings_v1';
const MAX_HISTORY_ITEMS = 50;

export interface AccessibilitySettings {
  highContrastLarge: boolean;
  autoSpeak: boolean;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  highContrastLarge: false,
  autoSpeak: false,
};

export async function loadAccessibilitySettings(): Promise<AccessibilitySettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      highContrastLarge: Boolean(parsed?.highContrastLarge),
      autoSpeak: Boolean(parsed?.autoSpeak),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveAccessibilitySettings(
  settings: AccessibilitySettings
): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignora falha de escrita
  }
}

export async function loadHistory(): Promise<HistoryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveHistoryEntry(
  entry: Omit<HistoryEntry, 'id' | 'timestamp'>
): Promise<HistoryEntry[]> {
  const current = await loadHistory();
  const nextEntry: HistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
  };

  const updated = [nextEntry, ...current].slice(0, MAX_HISTORY_ITEMS);
  await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export async function deleteHistoryEntry(id: string): Promise<HistoryEntry[]> {
  const current = await loadHistory();
  const updated = current.filter((item) => item.id !== id);
  await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
}
