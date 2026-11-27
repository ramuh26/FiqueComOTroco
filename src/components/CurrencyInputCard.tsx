import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  digitsToCents,
  formatBRL,
  QUICK_PAYMENT_NOTES,
} from '../utils/currency';
import { NumericKeypadModal } from './NumericKeypadModal';

interface CurrencyInputCardProps {
  title: string;
  subtitle?: string;
  cents: number;
  onChangeCents: (cents: number) => void;
  showQuickNotes?: boolean;
  accentColor?: string;
  highContrastLarge?: boolean;
}

/**
 * Cartão de entrada monetária com digitação automática em centavos,
 * teclado numérico gigante opcional e atalhos rápidos de cédulas.
 */
export function CurrencyInputCard({
  title,
  subtitle,
  cents,
  onChangeCents,
  showQuickNotes = false,
  accentColor = '#0F172A',
  highContrastLarge = false,
}: CurrencyInputCardProps) {
  const [keypadOpen, setKeypadOpen] = useState(false);

  const handleTextChange = (text: string) => {
    onChangeCents(digitsToCents(text));
  };

  const handleAddNote = (noteCents: number) => {
    onChangeCents(cents + noteCents);
  };

  return (
    <View style={[styles.card, highContrastLarge && styles.cardContrast]}>
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <Text style={[styles.title, highContrastLarge && styles.titleContrast]}>
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                highContrastLarge && styles.subtitleContrast,
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
        {cents > 0 ? (
          <TouchableOpacity
            onPress={() => onChangeCents(0)}
            style={styles.clearButton}
            accessibilityRole="button"
            accessibilityLabel={`Limpar ${title}`}
          >
            <Text style={styles.clearButtonText}>Limpar</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View
        style={[
          styles.inputBox,
          { borderColor: highContrastLarge ? '#FACC15' : accentColor },
          highContrastLarge && styles.inputBoxContrast,
        ]}
      >
        <Text
          style={[
            styles.displayValue,
            { color: highContrastLarge ? '#FFFFFF' : accentColor },
            highContrastLarge && styles.displayValueContrast,
          ]}
        >
          {formatBRL(cents)}
        </Text>
        <TextInput
          value={cents === 0 ? '' : String(cents)}
          onChangeText={handleTextChange}
          keyboardType="number-pad"
          placeholder="0"
          style={styles.hiddenInput}
          accessibilityLabel={`${title}, valor atual ${formatBRL(cents)}`}
          accessibilityHint="Digite os números em centavos ou use o botão de teclado grande abaixo"
          maxLength={8}
        />
      </View>

      <View style={styles.helperRow}>
        <Text
          style={[
            styles.hintText,
            highContrastLarge && styles.hintTextContrast,
          ]}
        >
          Digite os números (ex: 1550 = R$ 15,50)
        </Text>
        <TouchableOpacity
          style={[
            styles.keypadTrigger,
            highContrastLarge && styles.keypadTriggerContrast,
          ]}
          onPress={() => setKeypadOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Abrir teclado grande para ${title}`}
        >
          <Text
            style={[
              styles.keypadTriggerText,
              highContrastLarge && styles.keypadTriggerTextContrast,
            ]}
          >
            ⌨️ Teclado grande
          </Text>
        </TouchableOpacity>
      </View>

      {showQuickNotes && (
        <View style={styles.quickNotesSection}>
          <Text
            style={[
              styles.quickNotesLabel,
              highContrastLarge && styles.quickNotesLabelContrast,
            ]}
          >
            Ou some rápido as notas entregues:
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickNotesRow}
          >
            {[...QUICK_PAYMENT_NOTES].reverse().map((note) => (
              <TouchableOpacity
                key={note.cents}
                style={[
                  styles.quickNoteButton,
                  {
                    backgroundColor: note.bgColor,
                    borderColor: note.borderColor,
                  },
                ]}
                onPress={() => handleAddNote(note.cents)}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={`Somar ${note.label} ao valor entregue`}
              >
                <Text
                  style={[
                    styles.quickNoteText,
                    { color: note.textColor },
                    highContrastLarge && styles.quickNoteTextContrast,
                  ]}
                >
                  + {note.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <NumericKeypadModal
        visible={keypadOpen}
        title={title}
        cents={cents}
        highContrastLarge={highContrastLarge}
        onChangeCents={onChangeCents}
        onClose={() => setKeypadOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardContrast: {
    backgroundColor: '#111827',
    borderColor: '#FACC15',
    borderWidth: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  titleBlock: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  titleContrast: {
    fontSize: 20,
    color: '#FACC15',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  subtitleContrast: {
    fontSize: 14,
    color: '#E2E8F0',
  },
  clearButton: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  inputBox: {
    borderWidth: 2,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'center',
    position: 'relative',
  },
  inputBoxContrast: {
    backgroundColor: '#000000',
    borderWidth: 3,
  },
  displayValue: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  displayValueContrast: {
    fontSize: 40,
  },
  hiddenInput: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.02,
    fontSize: 32,
  },
  helperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    gap: 8,
    flexWrap: 'wrap',
  },
  hintText: {
    fontSize: 12,
    color: '#64748B',
  },
  hintTextContrast: {
    fontSize: 13,
    color: '#CBD5E1',
  },
  keypadTrigger: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  keypadTriggerContrast: {
    backgroundColor: '#FACC15',
  },
  keypadTriggerText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  keypadTriggerTextContrast: {
    color: '#000000',
    fontSize: 14,
  },
  quickNotesSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  quickNotesLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  quickNotesLabelContrast: {
    fontSize: 15,
    color: '#FFFFFF',
  },
  quickNotesRow: {
    gap: 8,
    paddingRight: 4,
  },
  quickNoteButton: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  quickNoteText: {
    fontSize: 14,
    fontWeight: '800',
  },
  quickNoteTextContrast: {
    fontSize: 17,
  },
});
