import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { PaymentType } from '../types';

interface AddExpenseScreenTestProps {
  onClose?: () => void;
}

export default function AddExpenseScreenTest({ onClose }: AddExpenseScreenTestProps) {
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [paymentType, setPaymentType] = useState<PaymentType>('cash');

  const handleAddExpense = async () => {
    if (!amount || !description) {
      Alert.alert('Error', 'Please fill in amount and description');
      return;
    }

    const expense = {
      id: Date.now().toString(),
      amount: parseFloat(amount),
      description,
      paymentType,
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    await storageService.addExpense(expense);
    Alert.alert('Success', 'Expense added successfully');
    
    // Reset form
    setAmount('');
    setDescription('');
    
    // Close modal if callback provided
    if (onClose) {
      onClose();
    }
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.text }]}>Amount *</Text>
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          placeholder="0.00"
          placeholderTextColor={colors.textSecondary}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.text }]}>Payment Type *</Text>
        <View style={styles.paymentTypeContainer}>
          <TouchableOpacity
            style={[
              styles.paymentTypeButton,
              paymentType === 'cash' ? { backgroundColor: colors.primary } : {},
              { borderColor: colors.border }
            ]}
            onPress={() => setPaymentType('cash')}
          >
            <Text style={[styles.paymentTypeText, paymentType === 'cash' ? { color: '#fff' } : { color: colors.text }]}>
              💵 Cash
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.paymentTypeButton,
              paymentType === 'bank' ? { backgroundColor: colors.primary } : {},
              { borderColor: colors.border }
            ]}
            onPress={() => setPaymentType('bank')}
          >
            <Text style={[styles.paymentTypeText, paymentType === 'bank' ? { color: '#fff' } : { color: colors.text }]}>
              🏦 Bank
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.text }]}>What is it for? *</Text>
        <TextInput
          style={[styles.input, styles.textArea, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
          value={description}
          onChangeText={setDescription}
          placeholder="What did you spend on..."
          placeholderTextColor={colors.textSecondary}
          multiline={true}
          numberOfLines={4}
          autoCorrect={false}
          autoCapitalize="sentences"
        />
      </View>

      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.primary }]}
        onPress={handleAddExpense}
      >
        <Text style={styles.addButtonText}>Add Expense</Text>
      </TouchableOpacity>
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
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    textAlignVertical: 'top',
    minHeight: 80,
  },
  paymentTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentTypeButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  paymentTypeText: {
    fontSize: 16,
    fontWeight: '500',
  },
  addButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});