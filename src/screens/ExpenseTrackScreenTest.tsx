import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { Expense } from '../types';
import { Card } from '../components/UI';
import { useFocusEffect } from '@react-navigation/native';

interface ExpenseTrackScreenTestProps {
  onAddExpense?: () => void;
}

export default function ExpenseTrackScreenTest({ onAddExpense }: ExpenseTrackScreenTestProps) {
  const { colors, spacing, shadows, typography } = useTheme();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [markedDates, setMarkedDates] = useState<any>({});
  const [showAllExpenses, setShowAllExpenses] = useState(false);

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

  const handleDayPress = (day: any) => {
    setSelectedDate(day.dateString);
  };

  const filteredExpenses = selectedDate
    ? expenses.filter(exp => exp.date.split('T')[0] === selectedDate)
        .sort((a, b) => {
          const dateA = new Date(a.date || a.createdAt).getTime();
          const dateB = new Date(b.date || b.createdAt).getTime();
          return dateB - dateA;
        })
    : expenses;

  const displayExpenses = showAllExpenses ? filteredExpenses : filteredExpenses.slice(0, 3);
  const hasMoreExpenses = filteredExpenses.length > 3;

  const handleEditExpense = async (id: string) => {
    // TODO: Navigate to edit expense screen or show edit modal
    console.log('Edit expense:', id);
    // For now, just show an alert
    Alert.alert('Edit Expense', 'Edit functionality will be implemented soon.');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getExpenseIcon = (category?: string) => {
    switch (category?.toLowerCase()) {
      case 'food': return '🍔';
      case 'transport': return '🚗';
      case 'entertainment': return '🎬';
      case 'shopping': return '🛍️';
      case 'bills': return '💡';
      case 'health': return '⚕️';
      case 'education': return '📚';
      default: return '💰';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Enhanced Calendar */}
      <Card variant="elevated" style={styles.calendarCard}>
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
      </Card>

      <View style={styles.expensesHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Expenses on {new Date(selectedDate).toLocaleDateString()}
        </Text>
        {filteredExpenses.length > 0 && (
          <Text style={[styles.expenseCount, { color: colors.textSecondary }]}>
            {filteredExpenses.length} {filteredExpenses.length === 1 ? 'expense' : 'expenses'}
          </Text>
        )}
      </View>

      {/* Enhanced Expense List */}
      <ScrollView 
        style={styles.expensesList} 
        contentContainerStyle={styles.expensesContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredExpenses.length === 0 ? (
          <Card style={styles.emptyState}>
            <Text style={{ fontSize: 48, textAlign: 'center', marginBottom: 16 }}>📊</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No expenses found</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {selectedDate ? 'No expenses on this date' : 'Start tracking your expenses'}
            </Text>
          </Card>
        ) : (
          <>
            {displayExpenses.map((expense: any) => (
              <Card key={expense.id} variant="elevated" style={styles.expenseCard}>
                <View style={styles.expenseContent}>
                  <View style={styles.expenseIconContainer}>
                    <View style={[styles.expenseIcon, { backgroundColor: colors.primary + '20' }]}>
                      <Text style={styles.expenseIconText}>
                        {getExpenseIcon(expense.category)}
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
                    style={[styles.editButton, { backgroundColor: colors.primary + '20' }]}
                    onPress={() => handleEditExpense(expense.id)}
                  >
                    <Text style={{ color: colors.primary, fontSize: 16 }}>✏️</Text>
                  </TouchableOpacity>
                  </View>
                </View>
              </Card>
            ))}
            
            {hasMoreExpenses && !showAllExpenses && (
              <TouchableOpacity
                style={[styles.showAllButton, { backgroundColor: colors.primary + '15' }]}
                onPress={() => setShowAllExpenses(true)}
              >
                <Text style={[styles.showAllText, { color: colors.primary }]}>
                  Show All {filteredExpenses.length} Expenses
                </Text>
              </TouchableOpacity>
            )}
            
            {showAllExpenses && hasMoreExpenses && (
              <TouchableOpacity
                style={[styles.showAllButton, { backgroundColor: colors.textSecondary + '15' }]}
                onPress={() => setShowAllExpenses(false)}
              >
                <Text style={[styles.showAllText, { color: colors.textSecondary }]}>
                  Show Less
                </Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  calendarCard: {
    margin: 16,
    padding: 0,
  },
  expensesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  expenseCount: {
    fontSize: 14,
    fontWeight: '500',
  },
  expensesList: {
    flex: 1,
  },
  expensesContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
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
  editButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  showAllButton: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  showAllText: {
    fontSize: 16,
    fontWeight: '600',
  },
});