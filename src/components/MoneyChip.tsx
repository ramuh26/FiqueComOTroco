import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Denomination } from '../utils/currency';

interface MoneyChipProps {
  denomination: Denomination;
  count?: number;
  interactive?: boolean;
  onPress?: () => void;
  onDecrement?: () => void;
}

/**
 * Representação visual de cédula ou moeda do Real (BRL).
 * Suporta modo apenas leitura (sugestão) ou interativo (+ / - na conferência).
 */
export function MoneyChip({
  denomination,
  count = 0,
  interactive = false,
  onPress,
  onDecrement,
}: MoneyChipProps) {
  const isCoin = denomination.kind === 'coin';

  const content = (
    <View
      style={[
        styles.chip,
        isCoin ? styles.coinShape : styles.noteShape,
        {
          backgroundColor: denomination.bgColor,
          borderColor: denomination.borderColor,
        },
        interactive && count > 0 && styles.activeChip,
      ]}
    >
      <Text style={[styles.kindTag, { color: denomination.textColor }]}>
        {isCoin ? 'MOEDA' : 'CÉDULA'}
      </Text>
      <Text style={[styles.valueText, { color: denomination.textColor }]}>
        {denomination.label}
      </Text>

      {count > 0 && (
        <View
          style={[
            styles.badge,
            { backgroundColor: denomination.borderColor },
          ]}
        >
          <Text style={styles.badgeText}>{count}x</Text>
        </View>
      )}
    </View>
  );

  if (!interactive) {
    return content;
  }

  return (
    <View style={styles.interactiveWrapper}>
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Adicionar ${denomination.label} recebido`}
      >
        {content}
      </TouchableOpacity>

      {count > 0 && onDecrement && (
        <TouchableOpacity
          style={styles.decrementButton}
          onPress={onDecrement}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={`Remover uma unidade de ${denomination.label}`}
        >
          <Text style={styles.decrementText}>− 1</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  interactiveWrapper: {
    alignItems: 'center',
    gap: 4,
  },
  chip: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 82,
  },
  noteShape: {
    borderRadius: 12,
    minHeight: 58,
  },
  coinShape: {
    borderRadius: 28,
    minHeight: 58,
    minWidth: 74,
  },
  activeChip: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 3,
  },
  kindTag: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
    opacity: 0.75,
  },
  valueText: {
    fontSize: 17,
    fontWeight: '800',
    marginTop: 1,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    borderRadius: 12,
    paddingHorizontal: 7,
    paddingVertical: 2,
    minWidth: 26,
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  decrementButton: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  decrementText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
});
