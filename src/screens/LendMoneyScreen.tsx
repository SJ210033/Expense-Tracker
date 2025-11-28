import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { PaymentType } from '../types';

interface LendMoneyScreenProps {
  onClose?: () => void;
  onLendSuccess?: () => void;
}

export default function LendMoneyScreen({ onClose, onLendSuccess }: LendMoneyScreenProps) {
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [name, setName] = useState('');
  const [paymentType, setPaymentType] = useState<PaymentType>('cash');

  const handleLendMoney = async () => {
    if (!amount || !name.trim()) {
      Alert.alert('Error', 'Please fill in amount and name');
      return;
    }

    const amountNum = parseFloat(amount);
    if (amountNum <= 0) {
      Alert.alert('Error', 'Amount must be greater than 0');
      return;
    }

    try {
      await storageService.addLendTransaction(name.trim(), amountNum, paymentType);
      Alert.alert('Success', `₹${amountNum.toFixed(2)} lent to ${name.trim()} via ${paymentType}`);
      
      // Reset form
      setAmount('');
      setName('');
      setPaymentType('cash');
      
      // Call success callback if provided
      if (onLendSuccess) {
        onLendSuccess();
      }
      
      // Close modal if callback provided
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Error lending money:', error);
      Alert.alert('Error', 'Failed to lend money. Please try again.');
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
        <Text style={[styles.label, { color: colors.text }]}>Person Name *</Text>
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
          value={name}
          onChangeText={setName}
          placeholder="Enter person's name"
          placeholderTextColor={colors.textSecondary}
          autoCorrect={false}
          autoCapitalize="words"
        />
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

      <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          💡 Note: If you lend money to the same person multiple times, the amounts will be combined but individual transactions will be tracked with dates.
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.lendButton, { backgroundColor: colors.primary }]}
        onPress={handleLendMoney}
      >
        <Text style={styles.lendButtonText}>Lend Money</Text>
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
  infoCard: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  lendButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  lendButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});