import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { backupService } from '../utils/backupService';

interface ImportModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ImportModal({ visible, onClose }: ImportModalProps) {
  const { colors } = useTheme();
  const [jsonData, setJsonData] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const handleImport = async () => {
    if (!jsonData.trim()) {
      Alert.alert('Error', 'Please paste your backup data first.');
      return;
    }

    setIsImporting(true);
    try {
      await backupService.processImportData(jsonData.trim());
      setJsonData('');
      onClose();
    } catch (error) {
      console.error('Import error:', error);
      Alert.alert('Import Failed', 'Invalid backup data format. Please check the data and try again.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleClose = () => {
    setJsonData('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={handleClose}>
            <Text style={[styles.headerButton, { color: colors.primary }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Import Backup</Text>
          <TouchableOpacity onPress={handleImport} disabled={isImporting === true}>
            <Text style={[
              styles.headerButton, 
              { color: isImporting ? colors.textSecondary : colors.primary }
            ]}>
              {isImporting ? 'Importing...' : 'Import'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.instructions, { color: colors.text }]}>
            Paste your backup JSON data below:
          </Text>
          <Text style={[styles.subInstructions, { color: colors.textSecondary }]}>
            1. Open your backup file in any text app{'\n'}
            2. Copy all the JSON content{'\n'}
            3. Paste it in the text area below{'\n'}
            4. Tap Import to restore your data
          </Text>

          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Paste your backup JSON data here..."
            placeholderTextColor={colors.textSecondary}
            value={jsonData}
            onChangeText={setJsonData}
            multiline={true}
            numberOfLines={15}
            textAlignVertical="top"
          />

          <View style={[styles.warning, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.warningText, { color: colors.textSecondary }]}>
              ⚠️ Warning: This will replace all your current data. Make sure to export a backup first if you want to keep your current data.
            </Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  headerButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  instructions: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  subInstructions: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    fontFamily: 'monospace',
    minHeight: 300,
    marginBottom: 16,
  },
  warning: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  warningText: {
    fontSize: 12,
    lineHeight: 16,
  },
});