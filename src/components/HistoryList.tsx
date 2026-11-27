import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { formatBRL } from '../utils/currency';
import type { HistoryEntry, StoredVerificationStatus } from '../utils/storage';

interface HistoryListProps {
  entries: HistoryEntry[];
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

const STATUS_BADGE: Record<
  StoredVerificationStatus,
  { label: string; bg: string; text: string }
> = {
  exact: { label: 'Conferido ✓', bg: '#DCFCE7', text: '#166534' },
  missing: { label: 'Faltou troco', bg: '#DBEAFE', text: '#1E40AF' },
  excess: { label: 'Passou troco', bg: '#FEE2E2', text: '#991B1B' },
  not_checked: { label: 'Só calculado', bg: '#F1F5F9', text: '#475569' },
};

function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month} às ${hours}:${minutes}`;
}

/**
 * Lista local das últimas conferências de troco salvas no dispositivo.
 */
export function HistoryList({
  entries,
  onDeleteEntry,
  onClearAll,
}: HistoryListProps) {
  if (entries.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Nenhuma conferência salva</Text>
        <Text style={styles.emptyText}>
          Quando você calcular ou conferir um troco, clique em "Salvar" para
          manter um registro aqui.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.countText}>
          {entries.length} {entries.length === 1 ? 'registro' : 'registros'}
        </Text>
        <TouchableOpacity onPress={onClearAll} style={styles.clearBtn}>
          <Text style={styles.clearBtnText}>Limpar tudo</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const badge = STATUS_BADGE[item.verifiedStatus];
          return (
            <View style={styles.itemCard}>
              <View style={styles.itemTop}>
                <Text style={styles.dateText}>
                  {formatDateTime(item.timestamp)}
                </Text>
                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.badgeText, { color: badge.text }]}>
                    {badge.label}
                  </Text>
                </View>
              </View>

              <View style={styles.valuesRow}>
                <View style={styles.valueCol}>
                  <Text style={styles.colLabel}>Compra</Text>
                  <Text style={styles.colValue}>
                    {formatBRL(item.purchaseCents)}
                  </Text>
                </View>
                <View style={styles.valueCol}>
                  <Text style={styles.colLabel}>Entregue</Text>
                  <Text style={styles.colValue}>
                    {formatBRL(item.paidCents)}
                  </Text>
                </View>
                <View style={styles.valueCol}>
                  <Text style={styles.colLabel}>Troco</Text>
                  <Text style={[styles.colValue, styles.changeHighlight]}>
                    {formatBRL(item.changeCents)}
                  </Text>
                </View>
              </View>

              {item.verifiedStatus !== 'not_checked' && (
                <Text style={styles.receivedText}>
                  Contado na mão: {formatBRL(item.receivedCents)}
                </Text>
              )}

              <TouchableOpacity
                onPress={() => onDeleteEntry(item.id)}
                style={styles.deleteBtn}
              >
                <Text style={styles.deleteBtnText}>Remover</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  countText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  clearBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  clearBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B91C1C',
  },
  listContent: {
    gap: 12,
    paddingBottom: 24,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  valuesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  valueCol: {
    flex: 1,
  },
  colLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  colValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 2,
  },
  changeHighlight: {
    color: '#059669',
  },
  receivedText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  deleteBtn: {
    alignSelf: 'flex-end',
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  deleteBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },
});
