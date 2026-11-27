import * as Haptics from 'expo-haptics';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BRL_DENOMINATIONS,
  evaluateVerification,
  formatBRL,
  formatBRLSpeech,
  type VerificationStatus,
} from '../utils/currency';
import { speakPortuguese } from '../utils/speech';
import { MoneyChip } from './MoneyChip';

interface VerifyChangeModalProps {
  visible: boolean;
  expectedChangeCents: number;
  onClose: () => void;
  onSaveResult: (receivedCents: number, status: VerificationStatus) => void;
}

/**
 * Modal de conferência interativa: o usuário toca nas notas e moedas recebidas
 * do caixa e vê imediatamente se o troco bateu, faltou ou passou.
 */
export function VerifyChangeModal({
  visible,
  expectedChangeCents,
  onClose,
  onSaveResult,
}: VerifyChangeModalProps) {
  const [counts, setCounts] = useState<Record<number, number>>({});

  const receivedCents = useMemo(() => {
    return Object.entries(counts).reduce((acc, [centsStr, qty]) => {
      return acc + Number(centsStr) * qty;
    }, 0);
  }, [counts]);

  const verification = useMemo(
    () => evaluateVerification(expectedChangeCents, receivedCents),
    [expectedChangeCents, receivedCents]
  );

  const handleAdd = (cents: number) => {
    const nextReceived = receivedCents + cents;
    const nextEval = evaluateVerification(expectedChangeCents, nextReceived);

    if (nextEval.status === 'exact') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
    } else if (nextEval.status === 'excess') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
        () => {}
      );
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    setCounts((prev) => ({
      ...prev,
      [cents]: (prev[cents] ?? 0) + 1,
    }));
  };

  const handleDecrement = (cents: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setCounts((prev) => {
      const current = prev[cents] ?? 0;
      if (current <= 1) {
        const copy = { ...prev };
        delete copy[cents];
        return copy;
      }
      return { ...prev, [cents]: current - 1 };
    });
  };

  const handleReset = () => {
    setCounts({});
  };

  const handleSpeakStatus = () => {
    if (verification.status === 'exact') {
      speakPortuguese(
        `Troco conferido! Você recebeu ${formatBRLSpeech(receivedCents)}, está certinho.`
      );
    } else if (verification.status === 'missing') {
      speakPortuguese(
        `Você já contou ${formatBRLSpeech(receivedCents)}. Ainda faltam ${formatBRLSpeech(verification.differenceCents)}.`
      );
    } else {
      speakPortuguese(
        `Atenção! Você contou ${formatBRLSpeech(receivedCents)}. Passou ${formatBRLSpeech(verification.differenceCents)} do troco esperado.`
      );
    }
  };

  const handleFinish = () => {
    onSaveResult(receivedCents, verification.status);
    setCounts({});
  };

  const handleClose = () => {
    setCounts({});
    onClose();
  };

  const statusConfig = {
    exact: {
      bg: '#ECFDF5',
      border: '#10B981',
      titleColor: '#065F46',
      title: 'TROCO CERTINHO!',
      subtitle: 'O valor na sua mão bate exatamente com o esperado.',
    },
    missing: {
      bg: '#EFF6FF',
      border: '#3B82F6',
      titleColor: '#1E40AF',
      title: `FALTA RECEBER ${formatBRL(verification.differenceCents)}`,
      subtitle: 'Continue tocando nas cédulas e moedas que recebeu.',
    },
    excess: {
      bg: '#FEF2F2',
      border: '#EF4444',
      titleColor: '#991B1B',
      title: `PASSOU ${formatBRL(verification.differenceCents)}`,
      subtitle: 'Você recebeu mais do que o troco calculado. Confira!',
    },
  }[verification.status];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Conferir Troco na Mão</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>Fechar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.summaryBar}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Esperado</Text>
            <Text style={styles.summaryValue}>
              {formatBRL(expectedChangeCents)}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Contado</Text>
            <Text style={styles.summaryValue}>{formatBRL(receivedCents)}</Text>
          </View>
        </View>

        <View
          style={[
            styles.statusBanner,
            {
              backgroundColor: statusConfig.bg,
              borderColor: statusConfig.border,
            },
          ]}
        >
          <View style={styles.statusTextBlock}>
            <Text style={[styles.statusTitle, { color: statusConfig.titleColor }]}>
              {statusConfig.title}
            </Text>
            <Text style={styles.statusSubtitle}>{statusConfig.subtitle}</Text>
          </View>
          <TouchableOpacity
            style={styles.voiceBtn}
            onPress={handleSpeakStatus}
            accessibilityRole="button"
            accessibilityLabel="Ouvir situação da conferência"
          >
            <Text style={styles.voiceBtnText}>🔊</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>
            Toque nas notas e moedas que o caixa te entregou:
          </Text>

          <View style={styles.chipsGrid}>
            {BRL_DENOMINATIONS.filter((d) => d.cents >= 5).map((denom) => (
              <MoneyChip
                key={denom.cents}
                denomination={denom}
                count={counts[denom.cents] ?? 0}
                interactive
                onPress={() => handleAdd(denom.cents)}
                onDecrement={() => handleDecrement(denom.cents)}
              />
            ))}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={handleReset}
            accessibilityRole="button"
          >
            <Text style={styles.resetBtnText}>Zerar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.finishBtn}
            onPress={handleFinish}
            accessibilityRole="button"
          >
            <Text style={styles.finishBtnText}>Concluir e Salvar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  closeBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
  },
  summaryBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#E2E8F0',
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 2,
  },
  statusBanner: {
    margin: 16,
    marginBottom: 8,
    borderRadius: 16,
    borderWidth: 2,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusTextBlock: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '900',
  },
  statusSubtitle: {
    fontSize: 13,
    color: '#334155',
    marginTop: 2,
  },
  voiceBtn: {
    backgroundColor: '#0F172A',
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceBtnText: {
    fontSize: 20,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 14,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  resetBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    justifyContent: 'center',
  },
  resetBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#334155',
  },
  finishBtn: {
    flex: 1,
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishBtnText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
});
