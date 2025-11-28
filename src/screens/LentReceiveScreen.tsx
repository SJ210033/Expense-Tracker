import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { PaymentType, LendRecord } from '../types';

interface LentReceiveScreenProps {
  onClose?: () => void;
  onReceiveSuccess?: () => void;
}

export default function LentReceiveScreen({ onClose, onReceiveSuccess }: LentReceiveScreenProps) {
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [paymentType, setPaymentType] = useState<PaymentType>('cash');
  const [selectedBorrower, setSelectedBorrower] = useState<string>('');
  const [lendRecords, setLendRecords] = useState<LendRecord[]>([]);

  useEffect(() => {
    loadLendRecords();
  }, []);

  const loadLendRecords = async () => {
    try {
      const records = await storageService.getLendRecords();
      setLendRecords(records.filter(record => record.totalAmount > 0));
    } catch (error) {
      console.error('Error loading lend records:', error);
    }
  };

  const handleReceiveLentMoney = async () => {
    if (!amount || !selectedBorrower) {
      Alert.alert('Error', 'Please fill in amount and select who is returning money');
      return;
    }

    const amountNum = parseFloat(amount);
    if (amountNum <= 0) {
      Alert.alert('Error', 'Amount must be greater than 0');
      return;
    }

    // Check if amount is not more than what they owe
    const borrower = lendRecords.find(record => record.name === selectedBorrower);
    if (borrower && amountNum > borrower.totalAmount) {
      Alert.alert('Error', `Amount cannot be more than ₹${borrower.totalAmount.toFixed(2)} that ${selectedBorrower} owes`);
      return;
    }

    try {
      const income = {
        id: Date.now().toString(),
        amount: amountNum,
        description: `Money returned by ${selectedBorrower}`,
        incomeType: 'lend_return' as const,
        paymentType,
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        borrowerName: selectedBorrower,
      };

      await storageService.addIncome(income);
      await storageService.reduceLendAmount(selectedBorrower, amountNum);
      
      Alert.alert('Success', `₹${amountNum.toFixed(2)} received from ${selectedBorrower} via ${paymentType}`);
      
      // Reset form
      setAmount('');
      setSelectedBorrower('');
      setPaymentType('cash');
      
      // Reload lend records
      await loadLendRecords();
      
      // Call success callback if provided
      if (onReceiveSuccess) {
        onReceiveSuccess();
      }
      
      // Close modal if callback provided
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Error receiving lent money:', error);
      Alert.alert('Error', 'Failed to record lent money return. Please try again.');
    }
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.text }]}>Who is returning money? *</Text>
        <ScrollView style={styles.borrowerList} horizontal showsHorizontalScrollIndicator={false}>
          {lendRecords.map(record => (
            <TouchableOpacity
              key={record.id}
              style={[
                styles.borrowerItem,
                selectedBorrower === record.name ? { backgroundColor: colors.primary } : { backgroundColor: colors.background },
                { borderColor: colors.border }
              ]}
              onPress={() => setSelectedBorrower(record.name)}
            >
              <Text style={[
                styles.borrowerName,
                selectedBorrower === record.name ? { color: '#fff' } : { color: colors.text }
              ]}>
                {record.name}
              </Text>
              <Text style={[
                styles.borrowerAmount,
                selectedBorrower === record.name ? { color: '#fff' } : { color: colors.textSecondary }
              ]}>
                ₹{record.totalAmount.toFixed(2)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {lendRecords.length === 0 && (
          <Text style={[styles.noBorrowersText, { color: colors.textSecondary }]}>
            No active lent amounts found
          </Text>
        )}
      </View>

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
        {selectedBorrower && lendRecords.find(r => r.name === selectedBorrower) && (
          <Text style={[styles.maxAmountText, { color: colors.textSecondary }]}>
            Max: ₹{lendRecords.find(r => r.name === selectedBorrower)?.totalAmount.toFixed(2)}
          </Text>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.text }]}>Payment Method *</Text>
        <View style={styles.paymentMethods}>
          <TouchableOpacity
            style={[
              styles.paymentMethod,
              { borderColor: colors.border },
              paymentType === 'cash' && { backgroundColor: colors.primary, borderColor: colors.primary }
            ]}
            onPress={() => setPaymentType('cash')}
          >
            <Text style={[
              styles.paymentMethodText,
              { color: paymentType === 'cash' ? '#fff' : colors.text }
            ]}>
              💵 Cash
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.paymentMethod,
              { borderColor: colors.border },
              paymentType === 'bank' && { backgroundColor: colors.primary, borderColor: colors.primary }
            ]}
            onPress={() => setPaymentType('bank')}
          >
            <Text style={[
              styles.paymentMethodText,
              { color: paymentType === 'bank' ? '#fff' : colors.text }
            ]}>
              🏦 Bank
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.receiveButton, { backgroundColor: colors.success }]}
        onPress={handleReceiveLentMoney}
      >
        <Text style={styles.receiveButtonText}>Receive Lent Money</Text>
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
  maxAmountText: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
  borrowerList: {
    maxHeight: 100,
  },
  borrowerItem: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 8,
    minWidth: 100,
    alignItems: 'center',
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
  paymentMethods: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentMethod: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  paymentMethodText: {
    fontSize: 14,
    fontWeight: '500',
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