import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { LendRecord } from '../types';

export default function LendRecordsScreen() {
  const { colors } = useTheme();
  const [lendRecords, setLendRecords] = useState<LendRecord[]>([]);
  const [expandedRecords, setExpandedRecords] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadLendRecords();
  }, []);

  const loadLendRecords = async () => {
    const records = await storageService.getLendRecords();
    // Sort by total amount descending
    records.sort((a, b) => b.totalAmount - a.totalAmount);
    setLendRecords(records);
  };

  const toggleRecordExpansion = (recordId: string) => {
    const newExpanded = new Set(expandedRecords);
    if (newExpanded.has(recordId)) {
      newExpanded.delete(recordId);
    } else {
      newExpanded.add(recordId);
    }
    setExpandedRecords(newExpanded);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getTotalLent = () => {
    return lendRecords.reduce((sum, record) => sum + record.totalAmount, 0);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Summary Card */}
      <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
          Total Money Lent
        </Text>
        <Text style={[styles.summaryAmount, { color: colors.primary }]}>
          ₹{getTotalLent().toFixed(2)}
        </Text>
        <Text style={[styles.summarySubtext, { color: colors.textSecondary }]}>
          to {lendRecords.length} {lendRecords.length === 1 ? 'person' : 'people'}
        </Text>
      </View>

      <ScrollView 
        style={styles.recordsList}
        showsVerticalScrollIndicator={false}
      >
        {lendRecords.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No lending records yet
            </Text>
          </View>
        ) : (
          lendRecords.map(record => (
            <View key={record.id} style={[styles.recordCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TouchableOpacity
                style={styles.recordHeader}
                onPress={() => toggleRecordExpansion(record.id)}
              >
                <View style={styles.recordInfo}>
                  <Text style={[styles.personName, { color: colors.text }]}>
                    {record.name}
                  </Text>
                  <Text style={[styles.lastUpdate, { color: colors.textSecondary }]}>
                    Last updated: {formatDate(record.updatedAt)}
                  </Text>
                </View>
                <View style={styles.recordAmount}>
                  <Text style={[styles.totalAmount, { color: colors.primary }]}>
                    ₹{record.totalAmount.toFixed(2)}
                  </Text>
                  <Text style={[styles.transactionCount, { color: colors.textSecondary }]}>
                    {record.transactions.length} {record.transactions.length === 1 ? 'transaction' : 'transactions'}
                  </Text>
                </View>
                <Text style={[styles.expandIcon, { color: colors.textSecondary }]}>
                  {expandedRecords.has(record.id) ? '▼' : '▶'}
                </Text>
              </TouchableOpacity>

              {expandedRecords.has(record.id) && (
                <View style={styles.transactionsList}>
                  <Text style={[styles.transactionsTitle, { color: colors.text }]}>
                    Transaction History:
                  </Text>
                  {record.transactions.map(transaction => (
                    <View key={transaction.id} style={[styles.transactionItem, { borderColor: colors.border }]}>
                      <Text style={[
                        styles.transactionAmount, 
                        { color: transaction.amount > 0 ? colors.danger : colors.success }
                      ]}>
                        {transaction.amount > 0 ? '+₹' : '-₹'}{Math.abs(transaction.amount).toFixed(2)}
                        <Text style={[styles.transactionType, { color: colors.textSecondary }]}>
                          {transaction.amount > 0 ? ' (lent)' : ' (returned)'}
                        </Text>
                      </Text>
                      <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
                        {formatDate(transaction.date)}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  summaryCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  summarySubtext: {
    fontSize: 14,
  },
  recordsList: {
    flex: 1,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  recordCard: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    overflow: 'hidden',
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  recordInfo: {
    flex: 1,
  },
  personName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  lastUpdate: {
    fontSize: 12,
  },
  recordAmount: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  transactionCount: {
    fontSize: 12,
  },
  expandIcon: {
    fontSize: 16,
    paddingHorizontal: 8,
  },
  transactionsList: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    padding: 16,
    paddingTop: 12,
  },
  transactionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    marginBottom: 4,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  transactionType: {
    fontSize: 12,
    fontWeight: '400',
  },
  transactionDate: {
    fontSize: 14,
  },
});