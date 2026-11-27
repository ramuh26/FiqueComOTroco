import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ChangeResultCard } from './src/components/ChangeResultCard';
import { CurrencyInputCard } from './src/components/CurrencyInputCard';
import { HistoryList } from './src/components/HistoryList';
import { VerifyChangeModal } from './src/components/VerifyChangeModal';
import type { VerificationStatus } from './src/utils/currency';
import {
  clearHistory,
  deleteHistoryEntry,
  loadAccessibilitySettings,
  loadHistory,
  saveAccessibilitySettings,
  saveHistoryEntry,
  type AccessibilitySettings,
  type HistoryEntry,
} from './src/utils/storage';

type ActiveTab = 'calculator' | 'history';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('calculator');
  const [purchaseCents, setPurchaseCents] = useState<number>(0);
  const [paidCents, setPaidCents] = useState<number>(0);
  const [verifyOpen, setVerifyOpen] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [a11y, setA11y] = useState<AccessibilitySettings>({
    highContrastLarge: false,
    autoSpeak: false,
  });

  useEffect(() => {
    loadHistory().then(setHistory);
    loadAccessibilitySettings().then(setA11y);
  }, []);

  const updateA11y = (patch: Partial<AccessibilitySettings>) => {
    setA11y((prev) => {
      const next = { ...prev, ...patch };
      saveAccessibilitySettings(next);
      return next;
    });
  };

  const changeCents = Math.max(0, paidCents - purchaseCents);

  const showSavedBanner = (message: string) => {
    setSavedFeedback(message);
    setTimeout(() => {
      setSavedFeedback((prev) => (prev === message ? null : prev));
    }, 2500);
  };

  const handleSaveWithoutVerify = async () => {
    const updated = await saveHistoryEntry({
      purchaseCents,
      paidCents,
      changeCents,
      receivedCents: 0,
      verifiedStatus: 'not_checked',
    });
    setHistory(updated);
    showSavedBanner('Cálculo salvo no histórico!');
  };

  const handleSaveVerified = async (
    receivedCents: number,
    status: VerificationStatus
  ) => {
    setVerifyOpen(false);
    const updated = await saveHistoryEntry({
      purchaseCents,
      paidCents,
      changeCents,
      receivedCents,
      verifiedStatus: status,
    });
    setHistory(updated);
    showSavedBanner('Conferência salva no histórico!');
  };

  const handleDeleteEntry = async (id: string) => {
    const updated = await deleteHistoryEntry(id);
    setHistory(updated);
  };

  const handleClearHistory = () => {
    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined' &&
        window.confirm('Deseja apagar todas as conferências salvas?');
      if (confirmed) {
        clearHistory().then(() => setHistory([]));
      }
      return;
    }

    Alert.alert(
      'Limpar histórico',
      'Deseja apagar todas as conferências salvas?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar tudo',
          style: 'destructive',
          onPress: async () => {
            await clearHistory();
            setHistory([]);
          },
        },
      ]
    );
  };

  const handleResetAll = () => {
    setPurchaseCents(0);
    setPaidCents(0);
  };

  const highContrast = a11y.highContrastLarge;

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safeArea, highContrast && styles.safeAreaContrast]}
      >
        <StatusBar style={highContrast ? 'light' : 'dark'} />

        <View style={[styles.header, highContrast && styles.headerContrast]}>
          <View style={styles.brandRow}>
            <Image
              source={require('./assets/icon.png')}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="Ícone do aplicativo Fique Com o Troco"
            />
            <View>
              <Text
                style={[styles.appTitle, highContrast && styles.appTitleContrast]}
              >
                Fique Com o Troco
              </Text>
              <Text
                style={[
                  styles.appSubtitle,
                  highContrast && styles.appSubtitleContrast,
                ]}
              >
                Calcule e confira seu troco na hora
              </Text>
            </View>
          </View>

          {activeTab === 'calculator' &&
            (purchaseCents > 0 || paidCents > 0) && (
              <TouchableOpacity
                onPress={handleResetAll}
                style={styles.newCalcBtn}
                accessibilityRole="button"
                accessibilityLabel="Limpar valores e iniciar nova conta"
              >
                <Text style={styles.newCalcText}>Nova conta</Text>
              </TouchableOpacity>
            )}
        </View>

        <View
          style={[
            styles.a11yBar,
            highContrast && styles.a11yBarContrast,
          ]}
        >
          <TouchableOpacity
            style={[
              styles.a11yPill,
              highContrast && styles.a11yPillActive,
            ]}
            onPress={() =>
              updateA11y({ highContrastLarge: !a11y.highContrastLarge })
            }
            accessibilityRole="switch"
            accessibilityState={{ checked: a11y.highContrastLarge }}
            accessibilityLabel="Modo letra gigante e alto contraste"
          >
            <Text
              style={[
                styles.a11yPillText,
                highContrast && styles.a11yPillTextActive,
              ]}
            >
              A+ Alto Contraste
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.a11yPill,
              a11y.autoSpeak && styles.a11yPillActive,
            ]}
            onPress={() => updateA11y({ autoSpeak: !a11y.autoSpeak })}
            accessibilityRole="switch"
            accessibilityState={{ checked: a11y.autoSpeak }}
            accessibilityLabel="Leitura automática do troco por voz"
          >
            <Text
              style={[
                styles.a11yPillText,
                a11y.autoSpeak && styles.a11yPillTextActive,
              ]}
            >
              🔊 Voz Automática
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'calculator' && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab('calculator')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'calculator' }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'calculator' && styles.tabTextActive,
              ]}
            >
              Calcular Troco
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'history' && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab('history')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'history' }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'history' && styles.tabTextActive,
              ]}
            >
              Histórico ({history.length})
            </Text>
          </TouchableOpacity>
        </View>

        {savedFeedback && (
          <View style={styles.toast} accessibilityLiveRegion="polite">
            <Text style={styles.toastText}>{savedFeedback}</Text>
          </View>
        )}

        {activeTab === 'calculator' ? (
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <CurrencyInputCard
                title="1. Valor da compra"
                subtitle="Quanto deu no caixa?"
                cents={purchaseCents}
                onChangeCents={setPurchaseCents}
                accentColor="#0F172A"
                highContrastLarge={highContrast}
              />

              <CurrencyInputCard
                title="2. Quanto você entregou?"
                subtitle="Digite ou some as cédulas abaixo"
                cents={paidCents}
                onChangeCents={setPaidCents}
                showQuickNotes
                accentColor="#0369A1"
                highContrastLarge={highContrast}
              />

              <ChangeResultCard
                purchaseCents={purchaseCents}
                paidCents={paidCents}
                highContrastLarge={highContrast}
                autoSpeak={a11y.autoSpeak}
                onStartVerify={() => setVerifyOpen(true)}
                onSaveWithoutVerify={handleSaveWithoutVerify}
              />
            </ScrollView>
          </KeyboardAvoidingView>
        ) : (
          <View style={styles.historyWrapper}>
            <HistoryList
              entries={history}
              onDeleteEntry={handleDeleteEntry}
              onClearAll={handleClearHistory}
            />
          </View>
        )}

        <VerifyChangeModal
          visible={verifyOpen}
          expectedChangeCents={changeCents}
          onClose={() => setVerifyOpen(false)}
          onSaveResult={handleSaveVerified}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  safeAreaContrast: {
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerContrast: {
    backgroundColor: '#111827',
    borderBottomColor: '#FACC15',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  appTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  appTitleContrast: {
    color: '#FACC15',
    fontSize: 20,
  },
  appSubtitle: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  appSubtitleContrast: {
    color: '#E2E8F0',
  },
  newCalcBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  newCalcText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  a11yBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  a11yBarContrast: {
    backgroundColor: '#000000',
  },
  a11yPill: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  a11yPillActive: {
    backgroundColor: '#FACC15',
    borderColor: '#000000',
  },
  a11yPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
  },
  a11yPillTextActive: {
    color: '#000000',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#0F172A',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#475569',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  toast: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: '#065F46',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  scrollContent: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
  },
  historyWrapper: {
    flex: 1,
    padding: 16,
  },
});
