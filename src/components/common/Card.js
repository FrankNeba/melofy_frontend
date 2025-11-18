
// src/components/common/Card.js
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useTheme } from '../../context/ThemeContext';
import { SIZES } from '../../constants/sizes';

export default function Card({
  children,
  onPress,
  style,
  animation = 'fadeIn',
  delay = 0,
  elevated = true,
}) {
  const { colors } = useTheme();

  const cardStyle = [
    styles.card,
    {
      backgroundColor: colors.card,
      shadowColor: colors.shadow,
    },
    elevated && styles.elevated,
    style,
  ];

  if (onPress) {
    return (
      <Animatable.View animation={animation} delay={delay}>
        <TouchableOpacity 
          style={cardStyle} 
          onPress={onPress}
          activeOpacity={0.7}
        >
          {children}
        </TouchableOpacity>
      </Animatable.View>
    );
  }

  return (
    <Animatable.View animation={animation} delay={delay} style={cardStyle}>
      {children}
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: SIZES.radiusLg,
    padding: SIZES.lg,
    marginBottom: SIZES.md,
  },
  elevated: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
});
