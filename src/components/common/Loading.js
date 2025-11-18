
// src/components/common/Loading.js
import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';

export default function Loading({ message, fullScreen = true }) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  if (fullScreen) {
    return (
      <View style={[styles.fullScreen, { backgroundColor: colors.background }]}>
        <Animatable.View 
          animation="pulse" 
          iterationCount="infinite" 
          style={styles.content}
        >
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.message, { color: colors.text }]}>
            {message || t('loading')}
          </Text>
        </Animatable.View>
      </View>
    );
  }

  return (
    <View style={styles.inline}>
      <ActivityIndicator size="small" color={colors.primary} />
      {message && (
        <Text style={[styles.inlineMessage, { color: colors.textSecondary }]}>
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    gap: SIZES.md,
  },
  message: {
    fontSize: SIZES.body,
    fontWeight: '500',
  },
  inline: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SIZES.sm,
    paddingVertical: SIZES.md,
  },
  inlineMessage: {
    fontSize: SIZES.small,
  },
});
