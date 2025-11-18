// src/components/common/Button.js
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { SIZES } from '../../constants/sizes';

import { GRADIENTS } from '../../constants/colors';

export default function Button({
  title,
  onPress,
  variant = 'primary', // primary, secondary, outline, danger
  size = 'medium', // small, medium, large
  loading = false,
  disabled = false,
  icon,
  style, // External style applied to the outermost container/gradient
  textStyle,
  gradient = false,
}) {
  const { colors } = useTheme();

  const getButtonStyle = () => {
    const base = [styles.button, styles[size]];
    
    if (disabled || loading) {
      // Apply disabled/loading opacity
      return [...base, { opacity: 0.5 }];
    }

    switch (variant) {
      case 'primary':
        return [...base, { backgroundColor: colors.primary }];
      case 'secondary':
        return [...base, { backgroundColor: colors.surface }];
      case 'outline':
        return [...base, { backgroundColor: 'transparent', borderWidth: 2, borderColor: colors.primary }];
      case 'danger':
        return [...base, { backgroundColor: colors.error }];
      default:
        return [...base, { backgroundColor: colors.primary }];
    }
  };

  const getTextStyle = () => {
    const base = [styles.text, styles[`${size}Text`]];
    
    switch (variant) {
      case 'primary':
      case 'danger':
        return [...base, { color: '#FFFFFF' }];
      case 'secondary':
        return [...base, { color: colors.text }];
      case 'outline':
        return [...base, { color: colors.primary }];
      default:
        return [...base, { color: '#FFFFFF' }];
    }
  };

  const ButtonContent = () => (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? colors.primary : '#FFFFFF'} />
      ) : (
        <>
          {icon && <Animatable.View animation="pulse" iterationCount="infinite">{icon}</Animatable.View>}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );

  if (gradient && variant === 'primary' && !disabled && !loading) {
    const gradientStyle = getButtonStyle();
    
    return (
      // Apply animation to the wrapper
      <Animatable.View animation="fadeIn">
        {/* <LinearGradient
          colors={GRADIENTS.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          // Apply button dimensions (padding/height/borderRadius) and external style to the gradient itself
          style={[gradientStyle, { backgroundColor: 'transparent' }, style]}
        > */}
          {/* Use styles.gradientButton (with flex: 1) to ensure the touch area and text container fills the LinearGradient */}
          <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.gradientButton}>
            {icon && icon}
            <Text style={[getTextStyle(), textStyle]}>{title}</Text>
          </TouchableOpacity>
        {/* </LinearGradient> */}
      </Animatable.View>
    );
  }

  return <ButtonContent />;
}

const styles = StyleSheet.create({
  button: {
    borderRadius: SIZES.radiusMd,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SIZES.sm,
  },
  gradientButton: {
    // CRITICAL FIX: Ensures this TouchableOpacity takes up the full width/height of the LinearGradient
    flex: 1, 
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SIZES.sm,
    // Redundancy for better cross-platform alignment
    alignSelf: 'stretch',
    minHeight: '100%', 
  },
  // --- Size Styles ---
  small: {
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    height: 36,
  },
  medium: {
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
    height: SIZES.buttonHeight,
  },
  large: {
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    height: 56,
  },
  // --- Text Styles ---
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  smallText: {
    fontSize: SIZES.small,
  },
  mediumText: {
    fontSize: SIZES.body,
  },
  largeText: {
    fontSize: SIZES.h4,
  },
});