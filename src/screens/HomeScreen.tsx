import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { useTheme } from '../context/ThemeContext';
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
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showLendMoney, setShowLendMoney] = useState(false);
  const [showReceiveMoney, setShowReceiveMoney] = useState(false);
  const [showLentReceive, setShowLentReceive] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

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
        return <ExpenseTrackScreenTest onAddExpense={() => setShowAddExpense(true)} />;
      case 2:
        return <LendRecordsScreen key={refreshKey} />;
      case 3:
        return <SettingsScreen />;
      default:
        return <ExistingAmountScreen />;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => setShowLendMoney(true)}>
          <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>Lend</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: '#fff' }]}>
          {activeTab === 0 ? 'Balance' : activeTab === 1 ? 'Expenses' : activeTab === 2 ? 'Lent Money' : 'Settings'}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={() => setShowLentReceive(true)}>
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Lent Back</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowReceiveMoney(true)}>
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Receive</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Screen Content */}
      <View style={styles.content}>
        {renderActiveScreen()}
      </View>

      {/* Custom Tab Bar */}
      <View style={[styles.tabBar, { backgroundColor: colors.tabBar, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 0 ? { backgroundColor: colors.primary + '20' } : {}]}
          onPress={() => setActiveTab(0)}
        >
          <Text style={[styles.tabIcon, { color: activeTab === 0 ? colors.primary : colors.tabBarInactive }]}>
            💰
          </Text>
          <Text style={[styles.tabLabel, { color: activeTab === 0 ? colors.primary : colors.tabBarInactive }]}>
            Balance
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabItem, activeTab === 1 ? { backgroundColor: colors.primary + '20' } : {}]}
          onPress={() => setActiveTab(1)}
        >
          <Text style={[styles.tabIcon, { color: activeTab === 1 ? colors.primary : colors.tabBarInactive }]}>
            📊
          </Text>
          <Text style={[styles.tabLabel, { color: activeTab === 1 ? colors.primary : colors.tabBarInactive }]}>
            Expenses
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabItem, activeTab === 2 ? { backgroundColor: colors.primary + '20' } : {}]}
          onPress={() => setActiveTab(2)}
        >
          <Text style={[styles.tabIcon, { color: activeTab === 2 ? colors.primary : colors.tabBarInactive }]}>
            🤝
          </Text>
          <Text style={[styles.tabLabel, { color: activeTab === 2 ? colors.primary : colors.tabBarInactive }]}>
            Lent
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setShowReport(true)}
        >
          <Text style={[styles.tabIcon, { color: colors.tabBarInactive }]}>
            📈
          </Text>
          <Text style={[styles.tabLabel, { color: colors.tabBarInactive }]}>
            Report
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabItem, activeTab === 3 ? { backgroundColor: colors.primary + '20' } : {}]}
          onPress={() => setActiveTab(3)}
        >
          <Text style={[styles.tabIcon, { color: activeTab === 3 ? colors.primary : colors.tabBarInactive }]}>
            ⚙️
          </Text>
          <Text style={[styles.tabLabel, { color: activeTab === 3 ? colors.primary : colors.tabBarInactive }]}>
            Settings
          </Text>
        </TouchableOpacity>
      </View>

      {/* Add Expense Modal */}
      <Modal
        visible={showAddExpense}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={{ flex: 1 }}>
          <View style={[styles.header, { backgroundColor: colors.primary }]}>
            <TouchableOpacity onPress={() => setShowAddExpense(false)}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: '#fff' }]}>Add Expense</Text>
            <View style={{ width: 60 }} />
          </View>
          <AddExpenseScreenTest onClose={() => setShowAddExpense(false)} />
        </View>
      </Modal>

      {/* Lend Money Modal */}
      <Modal
        visible={showLendMoney}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={{ flex: 1 }}>
          <View style={[styles.header, { backgroundColor: colors.primary }]}>
            <TouchableOpacity onPress={() => setShowLendMoney(false)}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: '#fff' }]}>Lend Money</Text>
            <View style={{ width: 60 }} />
          </View>
          <LendMoneyScreen onClose={() => setShowLendMoney(false)} onLendSuccess={handleLendSuccess} />
        </View>
      </Modal>

      {/* Receive Money Modal */}
      <Modal
        visible={showReceiveMoney}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={{ flex: 1 }}>
          <View style={[styles.header, { backgroundColor: colors.success }]}>
            <TouchableOpacity onPress={() => setShowReceiveMoney(false)}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: '#fff' }]}>Receive Money</Text>
            <View style={{ width: 60 }} />
          </View>
          <ReceiveMoneyScreen onClose={() => setShowReceiveMoney(false)} onReceiveSuccess={handleReceiveSuccess} />
        </View>
      </Modal>

      {/* Lent Receive Modal */}
      <Modal
        visible={showLentReceive}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={{ flex: 1 }}>
          <View style={[styles.header, { backgroundColor: colors.success }]}>
            <TouchableOpacity onPress={() => setShowLentReceive(false)}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: '#fff' }]}>Lent Money Return</Text>
            <View style={{ width: 60 }} />
          </View>
          <LentReceiveScreen onClose={() => setShowLentReceive(false)} onReceiveSuccess={handleReceiveSuccess} />
        </View>
      </Modal>

      {/* Report Modal */}
      <Modal
        visible={showReport}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={{ flex: 1 }}>
          <View style={[styles.header, { backgroundColor: colors.primary }]}>
            <TouchableOpacity onPress={() => setShowReport(false)}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Close</Text>
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: '#fff' }]}>Financial Report</Text>
            <View style={{ width: 60 }} />
          </View>
          <ReportScreen onClose={() => setShowReport(false)} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  tabIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
});
