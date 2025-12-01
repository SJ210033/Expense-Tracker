import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { backupService } from '../utils/backupService';
import { storageService } from '../utils/storage';
import ImportModal from '../components/ImportModal';
import { Card, Button } from '../components/UI';
import * as Clipboard from 'expo-clipboard';

export default function SettingsScreen() {
  const { theme, colors, spacing, shadows, toggleTheme } = useTheme();
  const [isExporting, setIsExporting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const handleCopyData = async () => {
    try {
      console.log('Starting copy process...');
      const expenses = await storageService.getExpenses();
      const balance = await storageService.getBalance();
      
      const exportData = {
        expenses,
        balance,
        exportedAt: new Date().toISOString(),
      };
      
      const dataString = JSON.stringify(exportData, null, 2);
      console.log('Data prepared, copying to clipboard...');
      
      await Clipboard.setStringAsync(dataString);
      console.log('Copy successful');
      
      Alert.alert('Success', 'Data copied to clipboard! You can paste it anywhere to save as backup.');
    } catch (error) {
      console.error('Copy error details:', error);
      Alert.alert('Error', `Failed to copy data: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await backupService.exportData();
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    setShowImportModal(true);
  };

  const settingsSections = [
    {
      title: 'Appearance',
      icon: '🎨',
      items: [
        {
          title: 'Dark Mode',
          subtitle: theme === 'dark' ? 'Dark theme enabled' : 'Light theme enabled',
          action: (
            <Switch
              value={theme === 'dark'}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary + '80' }}
              thumbColor={theme === 'dark' ? colors.primary : colors.textSecondary}
              ios_backgroundColor={colors.border}
            />
          ),
        },
      ],
    },
    {
      title: 'Data Management',
      icon: '💾',
      items: [
        {
          title: 'Export Backup',
          subtitle: 'Download your data as a backup file',
          action: (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button
                title="Copy"
                variant="outline"
                size="sm"
                onPress={handleCopyData}
                style={{ minWidth: 60 }}
              />
              <Button
                title="Download"
                size="sm"
                onPress={handleExport}
                loading={isExporting}
                style={{ minWidth: 80 }}
              />
            </View>
          ),
        },
        {
          title: 'Import Backup',
          subtitle: 'Restore data from a backup file',
          action: (
            <Button
              title="Import"
              variant="outline"
              size="sm"
              onPress={handleImport}
              style={{ minWidth: 80 }}
            />
          ),
        },
      ],
    },
    {
      title: 'About',
      icon: 'ℹ️',
      items: [
        {
          title: 'App Version',
          subtitle: '1.0.0',
        },
        {
          title: 'Developer',
          subtitle: 'Built with ❤️ for expense tracking',
        },
      ],
    },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Card */}
      <Card variant="elevated" style={styles.headerCard}>
        <View style={styles.headerContent}>
          <View style={[styles.headerIcon, { backgroundColor: colors.primary + '20' }]}>
            <Text style={styles.headerIconText}>⚙️</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              Customize your expense tracking experience
            </Text>
          </View>
        </View>
      </Card>

      {/* Settings Sections */}
      {settingsSections.map((section, index) => (
        <Card key={index} variant="elevated" style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>{section.icon}</Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.title}</Text>
          </View>
          
          {section.items.map((item, itemIndex) => (
            <View 
              key={itemIndex} 
              style={[
                styles.settingItem,
                itemIndex < section.items.length - 1 && { 
                  borderBottomWidth: 1, 
                  borderBottomColor: colors.border 
                }
              ]}
            >
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: colors.text }]}>
                  {item.title}
                </Text>
                <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
                  {item.subtitle}
                </Text>
              </View>
              
              {item.action && (
                <View style={styles.settingAction}>
                  {item.action}
                </View>
              )}
            </View>
          ))}
        </Card>
      ))}

      {/* Data Warning */}
      <Card style={[styles.warningCard, { backgroundColor: colors.warning + '15' }]}>
        <View style={styles.warningContent}>
          <Text style={styles.warningIcon}>⚠️</Text>
          <View style={styles.warningText}>
            <Text style={[styles.warningTitle, { color: colors.warning }]}>
              Important Note
            </Text>
            <Text style={[styles.warningSubtitle, { color: colors.textSecondary }]}>
              Importing a backup will replace all your current data. Make sure to export your current data first if needed.
            </Text>
          </View>
        </View>
      </Card>

      <ImportModal 
        visible={showImportModal}
        onClose={() => setShowImportModal(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  headerCard: {
    marginBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerIconText: {
    fontSize: 24,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  sectionCard: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB20',
  },
  sectionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  settingSubtitle: {
    fontSize: 14,
    lineHeight: 18,
  },
  settingAction: {
    marginLeft: 16,
  },
  warningCard: {
    marginTop: 8,
    marginBottom: 32,
  },
  warningContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  warningIcon: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  warningText: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  warningSubtitle: {
    fontSize: 12,
    lineHeight: 16,
  },
});