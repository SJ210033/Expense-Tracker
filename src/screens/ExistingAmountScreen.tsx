import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { Balance } from '../types';

export default function ExistingAmountScreen() {
  const { colors } = useTheme();
  const [balance, setBalance] = useState<Balance>({ cash: 0, bank: 0 });
  const [cashInput, setCashInput] = useState('');
  const [bankInput, setBankInput] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadBalance();
  }, []);

  const loadBalance = async () => {
    const savedBalance = await storageService.getBalance();
    setBalance(savedBalance);
    setCashInput(savedBalance.cash.toString());
    setBankInput(savedBalance.bank.toString());
  };

  const handleSave = async () => {
    const cash = parseFloat(cashInput) || 0;
    const bank = parseFloat(bankInput) || 0;
    
    await storageService.updateBalance(cash, bank);
    setBalance({ cash, bank });
    setIsEditing(false);
    Alert.alert('Success', 'Balance updated successfully');
  };

  const handleCancel = () => {
    setCashInput(balance.cash.toString());
    setBankInput(balance.bank.toString());
    setIsEditing(false);
  };

  const totalBalance = balance.cash + balance.bank;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.totalCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.totalLabel}>Total Balance</Text>
        <Text style={styles.totalAmount}>₹{totalBalance.toFixed(2)}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.balanceRow}>
          <Text style={[styles.balanceLabel, { color: colors.text }]}>💵 Cash</Text>
          {isEditing ? (
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              value={cashInput}
              onChangeText={setCashInput}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor={colors.textSecondary}
              autoCorrect={false}
              autoCapitalize="none"
            />
          ) : (
            <Text style={[styles.balanceAmount, { color: colors.success }]}>
              ₹{balance.cash.toFixed(2)}
            </Text>
          )}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.balanceRow}>
          <Text style={[styles.balanceLabel, { color: colors.text }]}>🏦 Bank</Text>
          {isEditing ? (
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              value={bankInput}
              onChangeText={setBankInput}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor={colors.textSecondary}
              autoCorrect={false}
              autoCapitalize="none"
            />
          ) : (
            <Text style={[styles.balanceAmount, { color: colors.success }]}>
              ₹{balance.bank.toFixed(2)}
            </Text>
          )}
        </View>
      </View>

      {isEditing ? (
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton, { borderColor: colors.border }]}
            onPress={handleCancel}
          >
            <Text style={[styles.buttonText, { color: colors.text }]}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.saveButton, { backgroundColor: colors.primary }]}
            onPress={handleSave}
          >
            <Text style={[styles.buttonText, { color: '#fff' }]}>Save</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.editButton, { backgroundColor: colors.primary }]}
          onPress={() => setIsEditing(true)}
        >
          <Text style={styles.editButtonText}>Edit Balance</Text>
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
  totalCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
  },
  totalLabel: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 8,
    opacity: 0.9,
  },
  totalAmount: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
  },
  card: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 18,
    fontWeight: '600',
  },
  balanceAmount: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    fontSize: 20,
    fontWeight: 'bold',
    minWidth: 120,
    textAlign: 'right',
  },
  editButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  saveButton: {},
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
