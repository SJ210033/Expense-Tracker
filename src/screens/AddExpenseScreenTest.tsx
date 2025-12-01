import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { PaymentType } from '../types';
import { Card, Button, InputField } from '../components/UI';
import HapticService from '../utils/haptics';

interface AddExpenseScreenTestProps {
  onClose?: () => void;
  onExpenseAdded?: () => void;
}

const expenseCategories = [
  { id: 'food', name: 'Food & Dining', icon: '🍔', color: '#FF6B6B' },
  { id: 'transport', name: 'Transport', icon: '🚗', color: '#4ECDC4' },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#45B7D1' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#96CEB4' },
  { id: 'bills', name: 'Bills & Utilities', icon: '💡', color: '#FFEAA7' },
  { id: 'health', name: 'Healthcare', icon: '⚕️', color: '#FD79A8' },
  { id: 'education', name: 'Education', icon: '📚', color: '#A29BFE' },
  { id: 'other', name: 'Other', icon: '💰', color: '#6C5CE7' },
];

export default function AddExpenseScreenTest({ onClose, onExpenseAdded }: AddExpenseScreenTestProps) {
  const { colors, spacing, shadows } = useTheme();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [paymentType, setPaymentType] = useState<PaymentType>('cash');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!amount) {
      newErrors.amount = 'Amount is required';
    } else if (parseFloat(amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    } else if (parseFloat(amount) > 100000) {
      newErrors.amount = 'Amount seems too high';
    }

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    } else if (description.trim().length < 3) {
      newErrors.description = 'Description must be at least 3 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddExpense = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const expense = {
        id: Date.now().toString(),
        amount: parseFloat(amount),
        description: description.trim(),
        paymentType,
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      await storageService.addExpense(expense);
      HapticService.success();
      
      // Call the callback to refresh parent screen
      if (onExpenseAdded) {
        onExpenseAdded();
      }
      
      Alert.alert('Success', 'Expense added successfully', [
        { text: 'OK', onPress: () => {
          // Reset form
          setAmount('');
          setDescription('');
          setErrors({});
          
          // Close modal if callback provided
          if (onClose) {
            onClose();
          }
        }}
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to add expense. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Amount Input */}
      <Card variant="elevated" style={styles.section}>
        <InputField
          label="Amount"
          value={amount}
          onChangeText={(text) => {
            setAmount(text);
            if (errors.amount) {
              setErrors(prev => ({ ...prev, amount: '' }));
            }
          }}
          keyboardType="numeric"
          placeholder="0.00"
          error={errors.amount}
          leftIcon={<Text style={{ fontSize: 20, color: colors.primary }}>₹</Text>}
        />
      </Card>



      {/* Payment Type */}
      <Card variant="elevated" style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>
        <View style={styles.paymentTypeContainer}>
          <TouchableOpacity
            style={[
              styles.paymentTypeButton,
              { 
                backgroundColor: paymentType === 'cash' ? colors.success : colors.surface,
                borderColor: paymentType === 'cash' ? colors.success : colors.border,
              }
            ]}
            onPress={() => {
              HapticService.selection();
              setPaymentType('cash');
            }}
          >
            <Text style={styles.paymentIcon}>💵</Text>
            <Text style={[
              styles.paymentText,
              { color: paymentType === 'cash' ? '#ffffff' : colors.text }
            ]}>
              Cash
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.paymentTypeButton,
              { 
                backgroundColor: paymentType === 'bank' ? colors.info : colors.surface,
                borderColor: paymentType === 'bank' ? colors.info : colors.border,
              }
            ]}
            onPress={() => {
              HapticService.selection();
              setPaymentType('bank');
            }}
          >
            <Text style={styles.paymentIcon}>🏦</Text>
            <Text style={[
              styles.paymentText,
              { color: paymentType === 'bank' ? '#ffffff' : colors.text }
            ]}>
              Bank
            </Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Description */}
      <Card variant="elevated" style={styles.section}>
        <InputField
          label="Description"
          value={description}
          onChangeText={(text) => {
            setDescription(text);
            if (errors.description) {
              setErrors(prev => ({ ...prev, description: '' }));
            }
          }}
          placeholder="What did you spend on..."
          multiline={true}
          numberOfLines={3}
          error={errors.description}
          hint="Add details about your expense"
        />
      </Card>

      {/* Add Button */}
      <Button
        title="Add Expense"
        onPress={handleAddExpense}
        loading={isLoading}
        disabled={isLoading}
        style={{ marginTop: spacing.lg, marginBottom: spacing.xl }}
        size="lg"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  paymentTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentTypeButton: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  paymentIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  paymentText: {
    fontSize: 16,
    fontWeight: '600',
  },
});