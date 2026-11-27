import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  appendDigitToCents,
  backspaceCents,
  formatBRL,
} from '../utils/currency';

interface NumericKeypadModalProps {
  visible: boolean;
  title: string;
  cents: number;
  highContrastLarge?: boolean;
  onChangeCents: (cents: number) => void;
  onClose: () => void;
}

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['00', '0', '⌫'],
] as const;

/**
 * Teclado numérico gigante na própria tela para digitação fácil
 * sem depender do teclado pequeno do sistema.
 */
export function NumericKeypadModal({
  visible,
  title,
  cents,
  highContrastLarge = false,
  onChangeCents,
  onClose,
}: NumericKeypadModalProps) {
  const handleKeyPress = (key: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    if (key === '⌫') {
      onChangeCents(backspaceCents(cents));
      return;
    }
    if (key === '00') {
      const step1 = appendDigitToCents(cents, 0);
      onChangeCents(appendDigitToCents(step1, 0));
      return;
    }
    onChangeCents(appendDigitToCents(cents, Number(key)));
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[
          styles.safeArea,
          highContrastLarge && styles.safeAreaContrast,
        ]}
      >
        <View style={styles.header}>
          <Text
            style={[
              styles.title,
              highContrastLarge && styles.titleContrast,
            ]}
          >
            {title}
          </Text>
          <TouchableOpacity
            onPress={() => onChangeCents(0)}
            style={styles.clearBtn}
            accessibilityRole="button"
            accessibilityLabel="Zerar valor digitado"
          >
            <Text style={styles.clearBtnText}>Zerar</Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.displayBox,
            highContrastLarge && styles.displayBoxContrast,
          ]}
          accessibilityLiveRegion="polite"
        >
          <Text
            style={[
              styles.displayValue,
              highContrastLarge && styles.displayValueContrast,
            ]}
          >
            {formatBRL(cents)}
          </Text>
        </View>

        <View style={styles.keypad}>
          {KEY_ROWS.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.row}>
              {row.map((key) => {
                const isBackspace = key === '⌫';
                return (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.keyButton,
                      isBackspace && styles.backspaceButton,
                      highContrastLarge && styles.keyButtonContrast,
                    ]}
                    onPress={() => handleKeyPress(key)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isBackspace ? 'Apagar último número' : `Número ${key}`
                    }
                  >
                    <Text
                      style={[
                        styles.keyText,
                        isBackspace && styles.backspaceText,
                        highContrastLarge && styles.keyTextContrast,
                      ]}
                    >
                      {key}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.confirmBtn,
              highContrastLarge && styles.confirmBtnContrast,
            ]}
            onPress={onClose}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Confirmar valor"
          >
            <Text
              style={[
                styles.confirmBtnText,
                highContrastLarge && styles.confirmBtnTextContrast,
              ]}
            >
              Confirmar valor
            </Text>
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
    padding: 16,
    justifyContent: 'space-between',
  },
  safeAreaContrast: {
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
    flex: 1,
  },
  titleContrast: {
    color: '#FACC15',
    fontSize: 22,
  },
  clearBtn: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  clearBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  displayBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#0F172A',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 18,
    alignItems: 'flex-end',
  },
  displayBoxContrast: {
    backgroundColor: '#111827',
    borderColor: '#FACC15',
    borderWidth: 3,
  },
  displayValue: {
    fontSize: 40,
    fontWeight: '900',
    color: '#0F172A',
  },
  displayValueContrast: {
    fontSize: 46,
    color: '#FFFFFF',
  },
  keypad: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  keyButton: {
    flex: 1,
    height: 68,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyButtonContrast: {
    backgroundColor: '#1E293B',
    borderColor: '#FACC15',
    borderWidth: 2,
    height: 74,
  },
  backspaceButton: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
  },
  keyText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
  },
  keyTextContrast: {
    fontSize: 32,
    color: '#FFFFFF',
  },
  backspaceText: {
    color: '#991B1B',
  },
  footer: {
    paddingTop: 6,
  },
  confirmBtn: {
    backgroundColor: '#059669',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  confirmBtnContrast: {
    backgroundColor: '#FACC15',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  confirmBtnTextContrast: {
    color: '#000000',
    fontSize: 20,
  },
});
