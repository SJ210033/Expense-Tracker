import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { FloatingActionButton } from '../components/UI';
import HapticService from '../utils/haptics';
import ExistingAmountScreen from './ExistingAmountScreen';
import ExpenseTrackScreenTest from './ExpenseTrackScreenTest';
import SettingsScreen from './SettingsScreen';
import LendRecordsScreen from './LendRecordsScreen';
import AddExpenseScreenTest from './AddExpenseScreenTest';
import LendMoneyScreen from './LendMoneyScreen';
import ReceiveMoneyScreen from './ReceiveMoneyScreen';
import LentReceiveScreen from './LentReceiveScreen';
import ReportScreen from './ReportScreen';

export default function HomeScreen() {
  const { colors, spacing, borderRadius, shadows, typography } = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showLendMoney, setShowLendMoney] = useState(false);
  const [showReceiveMoney, setShowReceiveMoney] = useState(false);
  const [showLentReceive, setShowLentReceive] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [expenseRefreshKey, setExpenseRefreshKey] = useState(0);

  const handleLendSuccess = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleReceiveSuccess = () => {
    setRefreshKey(prev => prev + 1);
  };

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 0:
        return <ExistingAmountScreen />;
      case 1:
        return <ExpenseTrackScreenTest key={expenseRefreshKey} onAddExpense={() => setShowAddExpense(true)} />;
      case 2:
        return <LendRecordsScreen key={refreshKey} />;
      case 3:
        return <SettingsScreen />;
      default:
        return <ExistingAmountScreen />;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 0: return 'Balance Overview';
      case 1: return 'Expense Tracker';
      case 2: return 'Lending Records';
      case 3: return 'Settings';
      default: return 'Balance Overview';
    }
  };

  const renderFloatingActions = () => {
    if (activeTab === 1) {
      return (
        <FloatingActionButton
          onPress={() => setShowAddExpense(true)}
          icon={<Text style={{ fontSize: 24, color: '#FFFFFF' }}>+</Text>}
          backgroundColor={colors.success}
          bottom={120}
        />
      );
    }

    if (activeTab === 2) {
      return (
        <>
          <FloatingActionButton
            onPress={() => setShowLendMoney(true)}
            icon={<Text style={{ fontSize: 20, color: '#FFFFFF' }}>🤝</Text>}
            bottom={190}
            backgroundColor={colors.primary}
          />
          <FloatingActionButton
            onPress={() => setShowLentReceive(true)}
            icon={<Text style={{ fontSize: 20, color: '#FFFFFF' }}>💰</Text>}
            bottom={120}
            backgroundColor={colors.success}
          />
        </>
      );
    }

    if (activeTab === 0) {
      return (
        <FloatingActionButton
          onPress={() => setShowReceiveMoney(true)}
          icon={<Text style={{ fontSize: 20, color: '#FFFFFF' }}>📈</Text>}
          backgroundColor={colors.success}
          bottom={120}
        />
      );
    }

    return null;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar 
        backgroundColor={colors.background} 
        barStyle={colors.text === '#FFFFFF' ? 'light-content' : 'dark-content'} 
      />
      
      {/* Modern Header */}
      <View style={[styles.header, { backgroundColor: colors.background, paddingTop: 50 }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}
          </Text>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {getTabTitle()}
          </Text>
        </View>
        
        <TouchableOpacity
          onPress={() => setShowReport(true)}
          style={[styles.reportButton, { backgroundColor: colors.surface }, shadows.sm]}
        >
          <Text style={{ fontSize: 18 }}>📊</Text>
        </TouchableOpacity>
      </View>

      {/* Screen Content */}
      <View style={styles.content}>
        {renderActiveScreen()}
      </View>

      {/* Modern Tab Bar */}
      <View style={[styles.tabBar, { backgroundColor: colors.surface }, shadows.lg]}>
        {[
          { icon: '💰', label: 'Balance', index: 0 },
          { icon: '📊', label: 'Expenses', index: 1 },
          { icon: '🤝', label: 'Lending', index: 2 },
          { icon: '⚙️', label: 'Settings', index: 3 },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.index}
            style={[
              styles.tabItem,
              activeTab === tab.index && { 
                backgroundColor: colors.primary + '15',
              }
            ]}
            onPress={() => {
              HapticService.selection();
              setActiveTab(tab.index);
            }}
          >
            <View style={[
              styles.tabIconContainer,
              activeTab === tab.index && { 
                backgroundColor: colors.primary,
                transform: [{ scale: 1.1 }]
              }
            ]}>
              <Text style={[
                styles.tabIcon,
                { color: activeTab === tab.index ? '#FFFFFF' : colors.textSecondary }
              ]}>
                {tab.icon}
              </Text>
            </View>
            <Text style={[
              styles.tabLabel,
              { color: activeTab === tab.index ? colors.primary : colors.textSecondary }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Floating Actions */}
      {renderFloatingActions()}

      {/* Enhanced Modals */}
      <Modal
        visible={showAddExpense}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={[styles.modalHeader, { backgroundColor: colors.surface }, shadows.sm]}>
            <TouchableOpacity onPress={() => setShowAddExpense(false)}>
              <Text style={[styles.modalHeaderButton, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalHeaderTitle, { color: colors.text }]}>Add Expense</Text>
            <View style={{ width: 60 }} />
          </View>
          <AddExpenseScreenTest 
            onClose={() => setShowAddExpense(false)} 
            onExpenseAdded={() => {
              // Force refresh of the expense screen by changing key
              setExpenseRefreshKey(prev => prev + 1);
            }}
          />
        </SafeAreaView>
      </Modal>

      <Modal
        visible={showLendMoney}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={[styles.modalHeader, { backgroundColor: colors.surface }, shadows.sm]}>
            <TouchableOpacity onPress={() => setShowLendMoney(false)}>
              <Text style={[styles.modalHeaderButton, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalHeaderTitle, { color: colors.text }]}>Lend Money</Text>
            <View style={{ width: 60 }} />
          </View>
          <LendMoneyScreen onClose={() => setShowLendMoney(false)} onLendSuccess={handleLendSuccess} />
        </SafeAreaView>
      </Modal>

      <Modal
        visible={showReceiveMoney}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={[styles.modalHeader, { backgroundColor: colors.surface }, shadows.sm]}>
            <TouchableOpacity onPress={() => setShowReceiveMoney(false)}>
              <Text style={[styles.modalHeaderButton, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalHeaderTitle, { color: colors.text }]}>Receive Money</Text>
            <View style={{ width: 60 }} />
          </View>
          <ReceiveMoneyScreen onClose={() => setShowReceiveMoney(false)} onReceiveSuccess={handleReceiveSuccess} />
        </SafeAreaView>
      </Modal>

      <Modal
        visible={showLentReceive}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={[styles.modalHeader, { backgroundColor: colors.surface }, shadows.sm]}>
            <TouchableOpacity onPress={() => setShowLentReceive(false)}>
              <Text style={[styles.modalHeaderButton, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalHeaderTitle, { color: colors.text }]}>Money Returned</Text>
            <View style={{ width: 60 }} />
          </View>
          <LentReceiveScreen onClose={() => setShowLentReceive(false)} onReceiveSuccess={handleReceiveSuccess} />
        </SafeAreaView>
      </Modal>

      <Modal
        visible={showReport}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={[styles.modalHeader, { backgroundColor: colors.surface }, shadows.sm]}>
            <TouchableOpacity onPress={() => setShowReport(false)}>
              <Text style={[styles.modalHeaderButton, { color: colors.textSecondary }]}>Close</Text>
            </TouchableOpacity>
            <Text style={[styles.modalHeaderTitle, { color: colors.text }]}>Financial Report</Text>
            <View style={{ width: 60 }} />
          </View>
          <ReportScreen onClose={() => setShowReport(false)} />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  reportButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 8,
    paddingBottom: 20,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 16,
    marginHorizontal: 4,
  },
  tabIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  tabIcon: {
    fontSize: 18,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalHeaderButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
});