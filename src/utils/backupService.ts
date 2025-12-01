import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { Alert, Platform } from 'react-native';
import { storageService } from './storage';
import { Expense, Balance, Theme } from '../types';

export interface BackupData {
  version: string;
  exportDate: string;
  expenses: Expense[];
  balance: Balance;
  theme: Theme;
}

export const backupService = {
  async exportData(): Promise<void> {
    try {
      // Get all data
      const expenses = await storageService.getExpenses();
      const balance = await storageService.getBalance();
      const theme = await storageService.getTheme();

      // Create backup object
      const backupData: BackupData = {
        version: '1.0.0',
        exportDate: new Date().toISOString(),
        expenses,
        balance,
        theme,
      };

      // Convert to JSON string
      const jsonString = JSON.stringify(backupData, null, 2);
      
      // For web/development, we can show the JSON or copy to clipboard
      if (Platform.OS === 'web') {
        // Create a blob and download link for web
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().split('T')[0];
        link.href = url;
        link.download = `expense_tracker_backup_${timestamp}.json`;
        link.click();
        URL.revokeObjectURL(url);
        
        Alert.alert(
          'Export Successful',
          'Backup file has been downloaded.',
          [{ text: 'OK' }]
        );
      } else {
        // For mobile, we'll show the JSON and provide copy option
        Alert.alert(
          'Export Data',
          'Your backup data is ready. You can copy this text and save it as a .json file manually.',
          [
            {
              text: 'Show Data',
              onPress: () => {
                Alert.alert(
                  'Backup Data',
                  'Copy this text and save it as a .json file:\n\n' + jsonString.substring(0, 500) + '...',
                  [{ text: 'OK' }]
                );
              }
            },
            { text: 'Cancel' }
          ]
        );
      }

      return;
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert(
        'Export Failed',
        'Failed to export data. Please try again.',
        [{ text: 'OK' }]
      );
      throw error;
    }
  },

  async importData(): Promise<void> {
    try {
      // Pick document
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: false,
      });

      if (result.canceled) {
        return;
      }

      // For web platform, we can read the file directly
      if (Platform.OS === 'web') {
        const file = result.assets[0] as any;
        const fileContent = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = reject;
          reader.readAsText(file);
        });
        await this.processImportData(fileContent);
      } else {
        // For mobile platforms, show instructions since file system access is limited
        Alert.alert(
          'Import Instructions',
          'For mobile devices:\n\n1. Open the backup JSON file in a text app\n2. Copy all the JSON content\n3. Use the "Paste Backup Data" option below',
          [
            {
              text: 'Paste Backup Data',
              onPress: () => this.showImportDialog()
            },
            { text: 'Cancel' }
          ]
        );
      }
    } catch (error) {
      console.error('Import error:', error);
      Alert.alert(
        'Import Failed',
        'Failed to import backup file. Please check the file format and try again.',
        [{ text: 'OK' }]
      );
      throw error;
    }
  },

  async showImportDialog(): Promise<void> {
    // For Android/iOS, we'll show a simple dialog with instructions
    // since Alert.prompt is iOS-only
    Alert.alert(
      'Import Backup Data',
      'Please copy your backup JSON data and paste it into a text file, then manually restore the following data:\n\n- Expenses\n- Balance\n- Theme settings\n\nFor now, you can share the backup file and manually enter the data.',
      [{ text: 'OK' }]
    );
  },

  async processImportData(jsonContent: string): Promise<void> {
    // Parse backup data
    const backupData: BackupData = JSON.parse(jsonContent);

    // Validate backup format
    if (!this.isValidBackup(backupData)) {
      Alert.alert(
        'Invalid Backup File',
        'The selected file is not a valid expense tracker backup.',
        [{ text: 'OK' }]
      );
      console.log("Not valid Backup",jsonContent)
      return;
    }

    // Show confirmation dialog
    Alert.alert(
      'Restore Backup',
      `This will replace all current data with backup from ${new Date(backupData.exportDate).toLocaleDateString()}. This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          style: 'destructive',
          onPress: async () => {
            await this.restoreBackupData(backupData);
          },
        },
      ]
    );
  },

  async restoreBackupData(backupData: BackupData): Promise<void> {
    try {
      // Restore all data
      await storageService.saveExpenses(backupData.expenses || []);
      await storageService.saveBalance(backupData.balance || { cash: 0, bank: 0 });
      await storageService.saveTheme(backupData.theme || 'light');

      Alert.alert(
        'Restore Successful',
        'Your data has been restored successfully. Please restart the app to see the changes.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Restore error:', error);
      Alert.alert(
        'Restore Failed',
        'Failed to restore data. Please try again.',
        [{ text: 'OK' }]
      );
      throw error;
    }
  },

  isValidBackup(data: any): data is BackupData {
    return (
      data &&
      typeof data === 'object' &&
      typeof data.version === 'string' &&
      typeof data.exportDate === 'string' &&
      Array.isArray(data.expenses) &&
      data.balance &&
      typeof data.balance.cash === 'number' &&
      typeof data.balance.bank === 'number' &&
      (data.theme === 'light' || data.theme === 'dark')
    );
  },

  async getBackupStats(): Promise<{
    expensesCount: number;
    totalAmount: number;
    lastBackupDate?: string;
  }> {
    try {
      const expenses = await storageService.getExpenses();
      const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
      
      return {
        expensesCount: expenses.length,
        totalAmount,
        // Note: We can't track last backup date without additional storage
        // This could be enhanced by storing backup metadata
      };
    } catch (error) {
      console.error('Error getting backup stats:', error);
      return {
        expensesCount: 0,
        totalAmount: 0,
      };
    }
  },
};