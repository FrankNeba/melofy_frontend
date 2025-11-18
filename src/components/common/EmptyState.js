
// src/components/common/EmptyState.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { useTheme } from '../../context/ThemeContext';
import { SIZES } from '../../constants/sizes';
import Button from './Button';

export default function EmptyState({ 
  icon = 'musical-notes-outline',
  title, 
  message, 
  actionText,
  onAction 
}) {
  const { colors } = useTheme();

  return (
    <Animatable.View animation="fadeIn" style={styles.container}>
      <Icon name={icon} size={80} color={colors.textSecondary} />
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
      {actionText && onAction && (
        <Button title={actionText} onPress={onAction} style={styles.button} />
      )}
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SIZES.xl,
  },
  title: {
    fontSize: SIZES.h3,
    fontWeight: '700',
    marginTop: SIZES.lg,
    marginBottom: SIZES.sm,
    textAlign: 'center',
  },
  message: {
    fontSize: SIZES.body,
    textAlign: 'center',
    lineHeight: 24,

  },
  button: {
    marginTop: SIZES.lg,
  },
});