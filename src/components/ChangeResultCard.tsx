import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  calculateChangeBreakdown,
  formatBRL,
  formatBRLSpeech,
  formatBreakdownSpeech,
} from '../utils/currency';
import { speakPortuguese } from '../utils/speech';
import { MoneyChip } from './MoneyChip';

interface ChangeResultCardProps {
  purchaseCents: number;
  paidCents: number;
  highContrastLarge?: boolean;
  autoSpeak?: boolean;
  onStartVerify: () => void;
  onSaveWithoutVerify: () => void;
}

/**
 * Exibe o troco calculado, leitura em voz alta (manual ou automática)
 * e a sugestão visual de cédulas/moedas.
 */
export function ChangeResultCard({
  purchaseCents,
  paidCents,
  highContrastLarge = false,
  autoSpeak = false,
  onStartVerify,
  onSaveWithoutVerify,
}: ChangeResultCardProps) {
  const hasValues = purchaseCents > 0 || paidCents > 0;
  const diffCents = paidCents - purchaseCents;
  const isShort = diffCents < 0;
  const isExact = diffCents === 0 && purchaseCents > 0;
  const breakdown =
    !isShort && diffCents > 0 ? calculateChangeBreakdown(diffCents) : [];

  const lastSpokenKeyRef = useRef<string>('');

  const buildSpeechMessage = () => {
    if (isShort) {
      return `Atenção! Ainda faltam ${formatBRLSpeech(Math.abs(diffCents))} para pagar a compra.`;
    }
    if (isExact) {
      return 'Valor exato! Não há troco a receber.';
    }
    const notesText = formatBreakdownSpeech(breakdown);
    return notesText
      ? `Seu troco é de ${formatBRLSpeech(diffCents)}. Sugestão: ${notesText}.`
      : `Seu troco é de ${formatBRLSpeech(diffCents)}.`;
  };

  useEffect(() => {
    if (!autoSpeak || !hasValues || purchaseCents === 0) return;

    const currentKey = `${purchaseCents}-${paidCents}`;
    if (lastSpokenKeyRef.current === currentKey) return;

    const timer = setTimeout(() => {
      lastSpokenKeyRef.current = currentKey;
      speakPortuguese(buildSpeechMessage());
    }, 750);

    return () => clearTimeout(timer);
  }, [autoSpeak, hasValues, purchaseCents, paidCents]);

  if (!hasValues) {
    return (
      <View
        style={[
          styles.emptyCard,
          highContrastLarge && styles.emptyCardContrast,
        ]}
      >
        <Text
          style={[
            styles.emptyTitle,
            highContrastLarge && styles.emptyTitleContrast,
          ]}
        >
          Pronto para calcular
        </Text>
        <Text
          style={[
            styles.emptyText,
            highContrastLarge && styles.emptyTextContrast,
          ]}
        >
          Informe o valor da compra e quanto você entregou em dinheiro para ver
          o troco na hora.
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        isShort ? styles.cardError : styles.cardSuccess,
        highContrastLarge &&
          (isShort ? styles.cardErrorContrast : styles.cardSuccessContrast),
      ]}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.topRow}>
        <View style={styles.labelBlock}>
          <Text
            style={[
              styles.statusLabel,
              isShort ? styles.textError : styles.textSuccess,
              highContrastLarge && styles.statusLabelContrast,
            ]}
          >
            {isShort
              ? 'FALTA COMPLETAR O PAGAMENTO'
              : isExact
                ? 'PAGAMENTO EXATO'
                : 'SEU TROCO DEVE SER'}
          </Text>
          <Text
            style={[
              styles.amountText,
              isShort ? styles.textError : styles.textSuccess,
              highContrastLarge && styles.amountTextContrast,
            ]}
          >
            {formatBRL(Math.abs(diffCents))}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.speakButton,
            isShort ? styles.speakButtonError : styles.speakButtonSuccess,
          ]}
          onPress={() => speakPortuguese(buildSpeechMessage())}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Ouvir valor do troco e notas sugeridas em voz alta"
        >
          <Text style={styles.speakButtonText}>🔊 Ouvir</Text>
        </TouchableOpacity>
      </View>

      {isShort ? (
        <Text
          style={[
            styles.helperTextError,
            highContrastLarge && styles.helperTextContrast,
          ]}
        >
          O valor entregue é menor que o total da compra.
        </Text>
      ) : isExact ? (
        <Text
          style={[
            styles.helperTextSuccess,
            highContrastLarge && styles.helperTextContrast,
          ]}
        >
          Você entregou o valor exato da compra. Sem troco!
        </Text>
      ) : (
        <>
          <View style={styles.breakdownSection}>
            <Text
              style={[
                styles.breakdownTitle,
                highContrastLarge && styles.breakdownTitleContrast,
              ]}
            >
              Sugestão de notas e moedas para receber:
            </Text>
            <View style={styles.chipsWrap}>
              {breakdown.map((item) => (
                <MoneyChip
                  key={item.denomination.cents}
                  denomination={item.denomination}
                  count={item.count}
                />
              ))}
            </View>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[
                styles.verifyButton,
                highContrastLarge && styles.verifyButtonContrast,
              ]}
              onPress={onStartVerify}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Conferir notas recebidas na mão"
            >
              <Text
                style={[
                  styles.verifyButtonText,
                  highContrastLarge && styles.verifyButtonTextContrast,
                ]}
              >
                Conferir notas recebidas
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={onSaveWithoutVerify}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Salvar cálculo no histórico"
            >
              <Text style={styles.saveButtonText}>Salvar</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  emptyCardContrast: {
    backgroundColor: '#111827',
    borderColor: '#FACC15',
    borderWidth: 2,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#334155',
    marginBottom: 6,
  },
  emptyTitleContrast: {
    fontSize: 20,
    color: '#FACC15',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyTextContrast: {
    fontSize: 16,
    color: '#FFFFFF',
    lineHeight: 24,
  },
  card: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
  },
  cardSuccess: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  cardSuccessContrast: {
    backgroundColor: '#064E3B',
    borderColor: '#34D399',
    borderWidth: 3,
  },
  cardError: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
  },
  cardErrorContrast: {
    backgroundColor: '#7F1D1D',
    borderColor: '#FCA5A5',
    borderWidth: 3,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  labelBlock: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  statusLabelContrast: {
    fontSize: 15,
    color: '#FACC15',
  },
  amountText: {
    fontSize: 38,
    fontWeight: '900',
    marginTop: 2,
    letterSpacing: -0.8,
  },
  amountTextContrast: {
    fontSize: 46,
    color: '#FFFFFF',
  },
  textSuccess: {
    color: '#065F46',
  },
  textError: {
    color: '#991B1B',
  },
  speakButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  speakButtonSuccess: {
    backgroundColor: '#059669',
  },
  speakButtonError: {
    backgroundColor: '#DC2626',
  },
  speakButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  helperTextSuccess: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
    color: '#047857',
  },
  helperTextError: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
    color: '#B91C1C',
  },
  helperTextContrast: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  breakdownSection: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#A7F3D0',
  },
  breakdownTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#065F46',
    marginBottom: 12,
  },
  breakdownTitleContrast: {
    fontSize: 16,
    color: '#FACC15',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  verifyButton: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  verifyButtonContrast: {
    backgroundColor: '#FACC15',
  },
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  verifyButtonTextContrast: {
    color: '#000000',
    fontSize: 17,
  },
  saveButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#059669',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#065F46',
    fontSize: 15,
    fontWeight: '800',
  },
});
