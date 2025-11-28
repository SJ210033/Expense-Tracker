import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { Expense } from '../types';

interface ExpenseTrackScreenTestProps {
  onAddExpense?: () => void;
}

export default function ExpenseTrackScreenTest({ onAddExpense }: ExpenseTrackScreenTestProps) {
  const { colors } = useTheme();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [markedDates, setMarkedDates] = useState<any>({});

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    const savedExpenses = await storageService.getExpenses();
    setExpenses(savedExpenses);
  };

  // Update marked dates when selectedDate changes
  React.useEffect(() => {
    if (expenses.length > 0) {
      const marks: any = {};
      expenses.forEach(expense => {
        const date = expense.date.split('T')[0];
        marks[date] = { marked: true, dotColor: colors.primary };
      });
      
      // Add selected date highlighting
      if (selectedDate) {
        marks[selectedDate] = {
          ...marks[selectedDate],
          selected: true,
          selectedColor: colors.primary,
        };
      }
      
      setMarkedDates(marks);
    }
  }, [selectedDate, expenses, colors.primary]);

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
  };

  const filteredExpenses = selectedDate
    ? expenses.filter(exp => exp.date.split('T')[0] === selectedDate)
    : expenses;

  const totalExpense = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const handleDeleteExpense = async (id: string) => {
    await storageService.deleteExpense(id);
    await loadExpenses();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Calendar
        markedDates={markedDates}
        onDayPress={handleDayPress}
        hideExtraDays={true}
        firstDay={1}
        showWeekNumbers={false}
        disableMonthChange={false}
        hideArrows={false}
        hideDayNames={false}
        enableSwipeMonths={true}
        theme={{
          calendarBackground: colors.card,
          textSectionTitleColor: colors.textSecondary,
          selectedDayBackgroundColor: colors.primary,
          selectedDayTextColor: '#ffffff',
          todayTextColor: colors.primary,
          dayTextColor: colors.text,
          textDisabledColor: colors.textSecondary,
          monthTextColor: colors.text,
          arrowColor: colors.primary,
          backgroundColor: colors.background,
          dotColor: colors.primary,
          selectedDotColor: '#ffffff',
        }}
      />

      <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
          {selectedDate ? `Expenses on ${selectedDate}` : 'All Expenses'}
        </Text>
        <Text style={[styles.summaryAmount, { color: colors.danger }]}>
          -₹{totalExpense.toFixed(2)}
        </Text>
      </View>

      <ScrollView 
        style={styles.expenseList}
        showsVerticalScrollIndicator={false}
      >
        {filteredExpenses.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {selectedDate ? 'No expenses on this date' : 'No expenses yet'}
            </Text>
          </View>
        ) : (
          filteredExpenses.map(expense => (
            <View key={expense.id} style={[styles.expenseItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.expenseInfo}>
                <Text style={[styles.expenseDescription, { color: colors.text }]}>{expense.description}</Text>
                <Text style={[styles.expensePayment, { color: colors.textSecondary }]}>
                  {expense.paymentType === 'cash' ? '💵 Cash' : '🏦 Bank'} • {formatDate(expense.date)}
                </Text>
              </View>
              <View style={styles.expenseActions}>
                <Text style={[styles.expenseAmount, { color: colors.danger }]}>-₹{expense.amount.toFixed(2)}</Text>
                <TouchableOpacity
                  style={[styles.deleteButton, { backgroundColor: colors.danger }]}
                  onPress={() => handleDeleteExpense(expense.id)}
                >
                  <Text style={styles.deleteButtonText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {onAddExpense && (
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={onAddExpense}
        >
          <Text style={styles.addButtonText}>+ Add Expense</Text>
        </TouchableOpacity>
      )}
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
    marginVertical: 16,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  expenseList: {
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
  expenseItem: {
    flexDirection: 'row',
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  expenseInfo: {
    flex: 1,
  },
  expenseDescription: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  expensePayment: {
    fontSize: 12,
  },
  expenseActions: {
    alignItems: 'flex-end',
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  deleteButton: {
    borderRadius: 6,
    padding: 4,
    minWidth: 32,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
  },
  addButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    borderRadius: 50,
    padding: 16,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});