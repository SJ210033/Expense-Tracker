import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Modal, TextInput } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { Expense, LendRecord, Income } from '../types';

interface ReportScreenProps {
  onClose?: () => void;
}

export default function ReportScreen({ onClose }: ReportScreenProps) {
  const { colors } = useTheme();
  const [selectedPeriod, setSelectedPeriod] = useState('thisMonth');
  const [showCustomRange, setShowCustomRange] = useState(false);
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [reportData, setReportData] = useState({
    expenses: [] as Expense[],
    lendRecords: [] as LendRecord[],
    income: [] as Income[],
    dateRange: { start: '', end: '' }
  });

  useEffect(() => {
    generateReport();
  }, [selectedPeriod]);

  const getDateRange = (period: string) => {
    if (period === 'custom' && customStartDate && customEndDate) {
      return {
        start: new Date(customStartDate + 'T00:00:00.000Z').toISOString(),
        end: new Date(customEndDate + 'T23:59:59.999Z').toISOString()
      };
    }

    const now = new Date();
    const start = new Date();
    const end = new Date();

    switch (period) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'thisWeek':
        const day = now.getDay();
        const diff = now.getDate() - day;
        start.setDate(diff);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'thisMonth':
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
        end.setDate(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate());
        end.setHours(23, 59, 59, 999);
        break;
      case 'last30Days':
        start.setDate(now.getDate() - 30);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case 'thisYear':
        start.setMonth(0, 1);
        start.setHours(0, 0, 0, 0);
        end.setMonth(11, 31);
        end.setHours(23, 59, 59, 999);
        break;
    }

    return {
      start: start.toISOString(),
      end: end.toISOString()
    };
  };

  const generateReport = async () => {
    try {
      const dateRange = getDateRange(selectedPeriod);
      
      const [expenses, lendRecords, income] = await Promise.all([
        storageService.getExpenses(),
        storageService.getLendRecords(),
        storageService.getIncome()
      ]);

      // Filter data by date range
      const filteredExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= new Date(dateRange.start) && expenseDate <= new Date(dateRange.end);
      });

      const filteredIncome = income.filter(inc => {
        const incomeDate = new Date(inc.date);
        return incomeDate >= new Date(dateRange.start) && incomeDate <= new Date(dateRange.end);
      });

      // Filter lend transactions by date range
      const filteredLendRecords = lendRecords.map(record => ({
        ...record,
        transactions: record.transactions.filter(transaction => {
          const transactionDate = new Date(transaction.date);
          return transactionDate >= new Date(dateRange.start) && transactionDate <= new Date(dateRange.end);
        })
      })).filter(record => record.transactions.length > 0);

      setReportData({
        expenses: filteredExpenses,
        lendRecords: filteredLendRecords,
        income: filteredIncome,
        dateRange
      });
    } catch (error) {
      console.error('Error generating report:', error);
      Alert.alert('Error', 'Failed to generate report');
    }
  };

  const calculateTotals = () => {
    const totalExpenses = reportData.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const totalLent = reportData.lendRecords.reduce((sum, record) => 
      sum + record.transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0), 0);
    const totalReceived = reportData.income.reduce((sum, inc) => sum + inc.amount, 0);
    const totalLentReceived = reportData.lendRecords.reduce((sum, record) => 
      sum + record.transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0), 0);

    return {
      totalExpenses,
      totalLent,
      totalReceived,
      totalLentReceived,
      netCashFlow: totalReceived + totalLentReceived - totalExpenses - totalLent
    };
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short',
      year: 'numeric'
    });
  };

  const formatPeriodTitle = (period: string) => {
    switch (period) {
      case 'today': return 'Today';
      case 'thisWeek': return 'This Week';
      case 'thisMonth': return 'This Month';
      case 'last30Days': return 'Last 30 Days';
      case 'thisYear': return 'This Year';
      case 'custom': return 'Custom Range';
      default: return 'Selected Period';
    }
  };

  const totals = calculateTotals();

  const handleCustomRangeSubmit = () => {
    if (!customStartDate || !customEndDate) {
      Alert.alert('Error', 'Please select both start and end dates');
      return;
    }
    
    if (new Date(customStartDate) > new Date(customEndDate)) {
      Alert.alert('Error', 'Start date cannot be after end date');
      return;
    }
    
    setSelectedPeriod('custom');
    setShowCustomRange(false);
  };

  const formatDateForInput = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  // Set default dates for custom range
  useEffect(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    if (!customStartDate) setCustomStartDate(formatDateForInput(thirtyDaysAgo));
    if (!customEndDate) setCustomEndDate(formatDateForInput(today));
  }, []);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Period Selection */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Period</Text>
        <View style={styles.periodButtons}>
          {[
            { key: 'today', label: 'Today' },
            { key: 'thisWeek', label: 'This Week' },
            { key: 'thisMonth', label: 'This Month' },
            { key: 'last30Days', label: 'Last 30 Days' },
            { key: 'thisYear', label: 'This Year' },
            { key: 'custom', label: 'Custom Range' }
          ].map(period => (
            <TouchableOpacity
              key={period.key}
              style={[
                styles.periodButton,
                { borderColor: colors.border },
                selectedPeriod === period.key && { backgroundColor: colors.primary }
              ]}
              onPress={() => {
                if (period.key === 'custom') {
                  setShowCustomRange(true);
                } else {
                  setSelectedPeriod(period.key);
                }
              }}
            >
              <Text style={[
                styles.periodButtonText,
                { color: selectedPeriod === period.key ? '#fff' : colors.text }
              ]}>
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Summary Card */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {formatPeriodTitle(selectedPeriod)} Summary
        </Text>
        <Text style={[styles.dateRange, { color: colors.textSecondary }]}>
          {formatDate(reportData.dateRange.start)} - {formatDate(reportData.dateRange.end)}
        </Text>

        <View style={styles.summaryGrid}>
          <View style={[styles.summaryItem, { backgroundColor: colors.danger + '20' }]}>
            <Text style={[styles.summaryLabel, { color: colors.danger }]}>Expenses</Text>
            <Text style={[styles.summaryAmount, { color: colors.danger }]}>-₹{totals.totalExpenses.toFixed(2)}</Text>
          </View>
          
          <View style={[styles.summaryItem, { backgroundColor: colors.primary + '20' }]}>
            <Text style={[styles.summaryLabel, { color: colors.primary }]}>Lent</Text>
            <Text style={[styles.summaryAmount, { color: colors.primary }]}>-₹{totals.totalLent.toFixed(2)}</Text>
          </View>
          
          <View style={[styles.summaryItem, { backgroundColor: colors.success + '20' }]}>
            <Text style={[styles.summaryLabel, { color: colors.success }]}>Received</Text>
            <Text style={[styles.summaryAmount, { color: colors.success }]}>+₹{totals.totalReceived.toFixed(2)}</Text>
          </View>
          
          <View style={[styles.summaryItem, { backgroundColor: colors.success + '20' }]}>
            <Text style={[styles.summaryLabel, { color: colors.success }]}>Lent Returned</Text>
            <Text style={[styles.summaryAmount, { color: colors.success }]}>+₹{totals.totalLentReceived.toFixed(2)}</Text>
          </View>
        </View>

        <View style={[styles.netCashFlow, { borderColor: colors.border }]}>
          <Text style={[styles.netLabel, { color: colors.text }]}>Net Cash Flow</Text>
          <Text style={[
            styles.netAmount,
            { color: totals.netCashFlow >= 0 ? colors.success : colors.danger }
          ]}>
            {totals.netCashFlow >= 0 ? '+' : ''}₹{totals.netCashFlow.toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Detailed Breakdown */}
      {reportData.expenses.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            💸 Expenses ({reportData.expenses.length})
          </Text>
          {reportData.expenses.map(expense => (
            <View key={expense.id} style={[styles.detailItem, { borderColor: colors.border }]}>
              <View style={styles.detailInfo}>
                <Text style={[styles.detailDescription, { color: colors.text }]}>{expense.description}</Text>
                <Text style={[styles.detailDate, { color: colors.textSecondary }]}>
                  {formatDate(expense.date)} • {expense.paymentType === 'cash' ? '💵' : '🏦'}
                </Text>
              </View>
              <Text style={[styles.detailAmount, { color: colors.danger }]}>-₹{expense.amount.toFixed(2)}</Text>
            </View>
          ))}
        </View>
      )}

      {reportData.lendRecords.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            💸 Lent Money
          </Text>
          {reportData.lendRecords.map(record => 
            record.transactions.map(transaction => (
              <View key={transaction.id} style={[styles.detailItem, { borderColor: colors.border }]}>
                <View style={styles.detailInfo}>
                  <Text style={[styles.detailDescription, { color: colors.text }]}>
                    {transaction.amount > 0 ? `Lent to ${record.name}` : `Received from ${record.name}`}
                  </Text>
                  <Text style={[styles.detailDate, { color: colors.textSecondary }]}>
                    {formatDate(transaction.date)} • {transaction.paymentType === 'cash' ? '💵' : '🏦'}
                  </Text>
                </View>
                <Text style={[
                  styles.detailAmount, 
                  { color: transaction.amount > 0 ? colors.primary : colors.success }
                ]}>
                  {transaction.amount > 0 ? '-' : '+'}₹{Math.abs(transaction.amount).toFixed(2)}
                </Text>
              </View>
            ))
          )}
        </View>
      )}

      {reportData.income.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            💰 Income ({reportData.income.length})
          </Text>
          {reportData.income.map(income => (
            <View key={income.id} style={[styles.detailItem, { borderColor: colors.border }]}>
              <View style={styles.detailInfo}>
                <Text style={[styles.detailDescription, { color: colors.text }]}>{income.description}</Text>
                <Text style={[styles.detailDate, { color: colors.textSecondary }]}>
                  {formatDate(income.date)} • {income.paymentType === 'cash' ? '💵' : '🏦'} • {income.incomeType}
                </Text>
              </View>
              <Text style={[styles.detailAmount, { color: colors.success }]}>+₹{income.amount.toFixed(2)}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Custom Date Range Modal */}
      <Modal
        visible={showCustomRange}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Custom Date Range</Text>
            
            <View style={styles.dateInputContainer}>
              <Text style={[styles.dateLabel, { color: colors.text }]}>Start Date</Text>
              <TextInput
                style={[styles.dateInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
                value={customStartDate}
                onChangeText={setCustomStartDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            
            <View style={styles.dateInputContainer}>
              <Text style={[styles.dateLabel, { color: colors.text }]}>End Date</Text>
              <TextInput
                style={[styles.dateInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
                value={customEndDate}
                onChangeText={setCustomEndDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.border }]}
                onPress={() => setShowCustomRange(false)}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                onPress={handleCustomRangeSubmit}
              >
                <Text style={[styles.modalButtonText, { color: '#fff' }]}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  dateRange: {
    fontSize: 12,
    marginBottom: 16,
    textAlign: 'center',
  },
  periodButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  periodButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  periodButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  summaryItem: {
    flex: 1,
    minWidth: '45%',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  netCashFlow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
  },
  netLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  netAmount: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  detailInfo: {
    flex: 1,
  },
  detailDescription: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  detailDate: {
    fontSize: 12,
  },
  detailAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    margin: 20,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    width: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  dateInputContainer: {
    marginBottom: 16,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  dateInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});