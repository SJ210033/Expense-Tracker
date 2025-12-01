import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export class HapticService {
  static isAvailable(): boolean {
    return Platform.OS !== 'web';
  }

  static light() {
    if (this.isAvailable()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }

  static medium() {
    if (this.isAvailable()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }

  static heavy() {
    if (this.isAvailable()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
  }

  static success() {
    if (this.isAvailable()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  static warning() {
    if (this.isAvailable()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  }

  static error() {
    if (this.isAvailable()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }

  static selection() {
    if (this.isAvailable()) {
      Haptics.selectionAsync();
    }
  }
}

export default HapticService;