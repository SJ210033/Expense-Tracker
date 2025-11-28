import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Calendar, DateData } from 'react-native-calendars';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { Expense, RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

export default function ExpenseTrackScreen() {
  const { colors, theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [markedDates, setMarkedDates] = useState<any>({});

  useFocusEffect(
    React.useCallback(() => {
      loadExpenses();
    }, [])
  );

  const loadExpenses = async () => {
    const savedExpenses = await storageService.getExpenses();
    setExpenses(savedExpenses);
  };

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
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

  const filteredExpenses = selectedDate
    ? expenses.filter(exp => exp.date.split('T')[0] === selectedDate)
    : expenses;

  const totalExpense = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const handleDeleteExpense = async (id: string) => {
    await storageService.deleteExpense(id);
    await loadExpenses();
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
            <View
              key={expense.id}
              style={[styles.expenseItem, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.expenseLeft}>
                <Text style={[styles.expenseCategory, { color: colors.text }]}>
                  {expense.category}
                </Text>
                <Text style={[styles.expenseDescription, { color: colors.textSecondary }]}>
                  {expense.description}
                </Text>
                <Text style={[styles.expensePayment, { color: colors.textSecondary }]}>
                  {expense.paymentType === 'cash' ? '💵 Cash' : '🏦 Bank'}
                </Text>
              </View>
              <View style={styles.expenseRight}>
                <Text style={[styles.expenseAmount, { color: colors.danger }]}>
                  -₹{expense.amount.toFixed(2)}
                </Text>
                <TouchableOpacity onPress={() => handleDeleteExpense(expense.id)}>
                  <Text style={[styles.deleteButton, { color: colors.danger }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('AddExpense')}
      >
        <Text style={styles.addButtonText}>+ Add Expense</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  summaryCard: {
    padding: 16,
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryAmount: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  expenseList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
  },
  expenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  expenseLeft: {
    flex: 1,
  },
  expenseCategory: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  expenseDescription: {
    fontSize: 14,
    marginBottom: 4,
  },
  expensePayment: {
    fontSize: 12,
  },
  expenseRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  deleteButton: {
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  addButton: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
