import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Card } from './UI';
import HapticService from '../utils/haptics';
import { Expense } from '../types';

interface ExpenseItemProps {
  expense: Expense;
  onDelete: (id: string) => void;
  getExpenseIcon: (category?: string) => string;
  formatDate: (dateString: string) => string;
}

export default function ExpenseItem({
  expense,
  onDelete,
  getExpenseIcon,
  formatDate,
}: ExpenseItemProps) {
  const { colors } = useTheme();

  const handleDelete = () => {
    HapticService.warning();
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            HapticService.error();
            onDelete(expense.id);
          },
        },
      ]
    );
  };

  return (
    <Card variant="elevated" style={styles.expenseCard}>
      <View style={styles.expenseContent}>
        <View style={styles.expenseIconContainer}>
          <View style={[styles.expenseIcon, { backgroundColor: colors.primary + '20' }]}>
            <Text style={styles.expenseIconText}>
              {getExpenseIcon()}
            </Text>
          </View>
        </View>
        
        <View style={styles.expenseDetails}>
          <Text style={[styles.expenseTitle, { color: colors.text }]}>
            {expense.description}
          </Text>
          <View style={styles.expenseMetaContainer}>
            <View style={[styles.paymentChip, { 
              backgroundColor: expense.paymentType === 'cash' ? colors.success + '20' : colors.info + '20' 
            }]}>
              <Text style={{ 
                color: expense.paymentType === 'cash' ? colors.success : colors.info,
                fontSize: 12,
                fontWeight: '600'
              }}>
                {expense.paymentType === 'cash' ? '💵 Cash' : '🏦 Bank'}
              </Text>
            </View>
            <Text style={[styles.expenseDate, { color: colors.textSecondary }]}>
              {formatDate(expense.date)}
            </Text>
          </View>
        </View>
        
        <View style={styles.expenseActions}>
          <Text style={[styles.expenseAmount, { color: colors.danger }]}>
            -₹{expense.amount.toFixed(2)}
          </Text>
          <TouchableOpacity
            style={[styles.deleteButton, { backgroundColor: colors.danger + '20' }]}
            onPress={handleDelete}
          >
            <Text style={{ color: colors.danger, fontSize: 16 }}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  expenseCard: {
    marginBottom: 12,
  },
  expenseContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expenseIconContainer: {
    marginRight: 16,
  },
  expenseIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  expenseIconText: {
    fontSize: 20,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  expenseMetaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 12,
  },
  expenseDate: {
    fontSize: 12,
  },
  expenseActions: {
    alignItems: 'flex-end',
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});