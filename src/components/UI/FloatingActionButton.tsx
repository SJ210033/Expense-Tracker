import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { shadows } from '../../utils/theme';
import HapticService from '../../utils/haptics';

interface FloatingActionButtonProps {
  onPress: () => void;
  icon: React.ReactNode;
  size?: number;
  bottom?: number;
  right?: number;
  backgroundColor?: string;
}

export default function FloatingActionButton({
  onPress,
  icon,
  size = 56,
  bottom = 100,
  right = 20,
  backgroundColor,
}: FloatingActionButtonProps) {
  const { colors } = useTheme();
  const scaleValue = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    HapticService.light();
    Animated.spring(scaleValue, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    HapticService.medium();
    onPress();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          bottom,
          right,
          backgroundColor: backgroundColor || colors.primary,
          transform: [{ scale: scaleValue }],
        },
        shadows.lg,
      ]}
    >
      <TouchableOpacity
        style={[styles.button, { width: size, height: size }]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.8}
      >
        {icon}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    borderRadius: 28,
  },
  button: {
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});