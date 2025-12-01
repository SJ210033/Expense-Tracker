import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { storageService } from '../utils/storage';
import { Balance } from '../types';
import { Card, Button, InputField } from '../components/UI';

export default function ExistingAmountScreen() {
  const { colors, spacing, borderRadius, shadows, typography } = useTheme();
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
      {/* Total Balance Card with Gradient-like effect */}
      <View style={[styles.totalCard, { backgroundColor: colors.primary }, shadows.lg]}>
        <Text style={styles.totalLabel}>Total Balance</Text>
        <Text style={styles.totalAmount}>₹{totalBalance.toFixed(2)}</Text>
        <View style={[styles.cardGlow, { backgroundColor: colors.primaryLight }]} />
      </View>

      {/* Balance Breakdown */}
      <View style={styles.balanceSection}>
        <Card variant="elevated" style={styles.balanceCard}>
          <View style={styles.balanceRow}>
            <View style={styles.balanceInfo}>
              <View style={[styles.iconContainer, { backgroundColor: colors.success + '20' }]}>
                <Text style={styles.balanceIcon}>💵</Text>
              </View>
              <View style={styles.balanceDetails}>
                <Text style={[styles.balanceLabel, { color: colors.text }]}>Cash</Text>
                <Text style={[styles.balanceSubtext, { color: colors.textSecondary }]}>
                  Physical money
                </Text>
              </View>
            </View>
            {isEditing ? (
              <InputField
                value={cashInput}
                onChangeText={setCashInput}
                keyboardType="numeric"
                placeholder="0.00"
                style={styles.editInput}
                containerStyle={{ marginBottom: 0 }}
              />
            ) : (
              <Text style={[styles.balanceAmount, { color: colors.success }]}>
                ₹{balance.cash.toFixed(2)}
              </Text>
            )}
          </View>
        </Card>

        <Card variant="elevated" style={styles.balanceCard}>
          <View style={styles.balanceRow}>
            <View style={styles.balanceInfo}>
              <View style={[styles.iconContainer, { backgroundColor: colors.info + '20' }]}>
                <Text style={styles.balanceIcon}>🏦</Text>
              </View>
              <View style={styles.balanceDetails}>
                <Text style={[styles.balanceLabel, { color: colors.text }]}>Bank Account</Text>
                <Text style={[styles.balanceSubtext, { color: colors.textSecondary }]}>
                  Digital money
                </Text>
              </View>
            </View>
            {isEditing ? (
              <InputField
                value={bankInput}
                onChangeText={setBankInput}
                keyboardType="numeric"
                placeholder="0.00"
                style={styles.editInput}
                containerStyle={{ marginBottom: 0 }}
              />
            ) : (
              <Text style={[styles.balanceAmount, { color: colors.info }]}>
                ₹{balance.bank.toFixed(2)}
              </Text>
            )}
          </View>
        </Card>
      </View>

      {/* Action Buttons */}
      {isEditing ? (
        <View style={styles.buttonRow}>
          <Button
            title="Cancel"
            variant="outline"
            onPress={handleCancel}
            style={{ flex: 1, marginRight: spacing.sm }}
          />
          <Button
            title="Save Changes"
            onPress={handleSave}
            style={{ flex: 1, marginLeft: spacing.sm }}
          />
        </View>
      ) : (
        <Button
          title="Edit Balance"
          icon="✏️"
          onPress={() => setIsEditing(true)}
          style={{ marginTop: spacing.lg }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  totalCard: {
    borderRadius: 24,
    padding: 32,
    marginBottom: 32,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  cardGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 100,
    height: 100,
    borderRadius: 50,
    opacity: 0.2,
  },
  totalLabel: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 8,
    opacity: 0.9,
    fontWeight: '500',
  },
  totalAmount: {
    color: '#fff',
    fontSize: 42,
    fontWeight: '700',
    letterSpacing: -1,
  },
  balanceSection: {
    flex: 1,
  },
  balanceCard: {
    marginBottom: 16,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  balanceIcon: {
    fontSize: 20,
  },
  balanceDetails: {
    flex: 1,
  },
  balanceLabel: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  balanceSubtext: {
    fontSize: 14,
    fontWeight: '400',
  },
  balanceAmount: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'right',
    minWidth: 120,
  },
  editInput: {
    minWidth: 120,
    textAlign: 'right',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 24,
  },
});
