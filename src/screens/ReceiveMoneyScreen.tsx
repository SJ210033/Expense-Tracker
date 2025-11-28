import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { PaymentType, IncomeType, LendRecord } from '../types';

interface ReceiveMoneyScreenProps {
  onClose?: () => void;
  onReceiveSuccess?: () => void;
}

export default function ReceiveMoneyScreen({ onClose, onReceiveSuccess }: ReceiveMoneyScreenProps) {
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [paymentType, setPaymentType] = useState<PaymentType>('cash');

  const handleReceiveMoney = async () => {
    if (!amount || !description.trim()) {
      Alert.alert('Error', 'Please fill in amount and description');
      return;
    }

    const amountNum = parseFloat(amount);
    if (amountNum <= 0) {
      Alert.alert('Error', 'Amount must be greater than 0');
      return;
    }

    try {
      const income = {
        id: Date.now().toString(),
        amount: amountNum,
        description: description.trim(),
        incomeType: 'other' as const,
        paymentType,
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      await storageService.addIncome(income);
      
      Alert.alert('Success', `₹${amountNum.toFixed(2)} received via ${paymentType}`);
      
      // Reset form
      setAmount('');
      setDescription('');
      
      // Call success callback if provided
      if (onReceiveSuccess) {
        onReceiveSuccess();
      }
      
      // Close modal if callback provided
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Error receiving money:', error);
      Alert.alert('Error', 'Failed to record income. Please try again.');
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
        <Text style={[styles.label, { color: colors.text }]}>Payment Mode *</Text>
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
          placeholder="Salary, freelance, gift, etc..."
          placeholderTextColor={colors.textSecondary}
          multiline={true}
          numberOfLines={4}
          autoCorrect={false}
          autoCapitalize="sentences"
        />
      </View>

      <TouchableOpacity
        style={[styles.receiveButton, { backgroundColor: colors.success }]}
        onPress={handleReceiveMoney}
      >
        <Text style={styles.receiveButtonText}>Receive Money</Text>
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
  incomeTypeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  incomeTypeButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  incomeTypeText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  borrowerList: {
    maxHeight: 100,
  },
  borrowerItem: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginRight: 8,
    alignItems: 'center',
    minWidth: 80,
  },
  borrowerName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  borrowerAmount: {
    fontSize: 12,
  },
  noBorrowersText: {
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
    padding: 20,
  },
  receiveButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  receiveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});