
// src/screens/main/SongDetailScreen.js
/**
 * Song Detail Screen - View song details and access features
 * Navigation hub for AI Feedback, Social Content, Release Plan, Analytics
 */
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';
import { GRADIENTS } from '../../constants/colors';

import Header from '../../components/common/Header';
import Card from '../../components/common/Card';

export default function SongDetailScreen({ route, navigation }) {
  const { song } = route.params;
  const { colors } = useTheme();
  const { t } = useLanguage();

  const features = [
    {
      id: 'feedback',
      title: t('aiFeedback'),
      description: 'Get AI suggestions to improve your track',
      icon: 'bulb',
      gradient: GRADIENTS.primary,
      screen: 'AIFeedback',
    },
    {
      id: 'social',
      title: t('socialContent'),
      description: 'AI-generated captions, hashtags, and posts',
      icon: 'share-social',
      gradient: GRADIENTS.success,
      screen: 'SocialContent',
    },
    {
      id: 'release',
      title: t('releasePlan'),
      description: '7-14 day promotional schedule',
      icon: 'calendar',
      gradient: GRADIENTS.warning,
      screen: 'ReleasePlan',
    },
    {
      id: 'analytics',
      title: t('analytics'),
      description: 'Virality score and engagement predictions',
      icon: 'stats-chart',
      gradient: GRADIENTS.primary,
      screen: 'Analytics',
    },
  ];

  const navigateToFeature = (screen) => {
    navigation.navigate(screen, { song });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={song.title || song.song_title} showBack />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Song Info Card */}
        <Animatable.View animation="fadeInUp" delay={100}>
          <Card>
            <View style={styles.songHeader}>
              <LinearGradient
                colors={GRADIENTS.primary}
                style={styles.songIconLarge}
              >
                <Icon name="musical-note" size={40} color="#FFFFFF" />
              </LinearGradient>
              <View style={styles.songMeta}>
                <Text style={[styles.songTitle, { color: colors.text }]}>
                  {song.title || song.song_title}
                </Text>
                <Text style={[styles.songDate, { color: colors.textSecondary }]}>
                  Uploaded: {song.created_at ? new Date(song.created_at).toLocaleDateString() : 'N/A'}
                </Text>
              </View>
            </View>

            {/* Audio Features */}
            {song.audio_features && (
              <View style={styles.audioFeatures}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {t('audioFeatures')}
                </Text>
                <View style={styles.featuresGrid}>
                  <FeatureItem
                    label={t('tempo')}
                    value={song.audio_features.tempo?.toFixed(0) || 'N/A'}
                    unit="BPM"
                  />
                  <FeatureItem
                    label={t('energy')}
                    value={((song.audio_features.energy || 0) * 100).toFixed(0)}
                    unit="%"
                  />
                  {song.audio_features.key && (
                    <FeatureItem
                      label={t('key')}
                      value={song.audio_features.key}
                    />
                  )}
                </View>
              </View>
            )}
          </Card>
        </Animatable.View>

        {/* Feature Cards */}
        {features.map((feature, index) => (
          <Animatable.View
            key={feature.id}
            animation="fadeInUp"
            delay={200 + index * 100}
          >
            <Card onPress={() => navigateToFeature(feature.screen)}>
              <View style={styles.featureCard}>
                <LinearGradient
                  colors={feature.gradient}
                  style={styles.featureIcon}
                >
                  <Icon name={feature.icon} size={28} color="#FFFFFF" />
                </LinearGradient>
                <View style={styles.featureContent}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    {feature.title}
                  </Text>
                  <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
                    {feature.description}
                  </Text>
                </View>
                <Icon name="chevron-forward" size={24} color={colors.textSecondary} />
              </View>
            </Card>
          </Animatable.View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function FeatureItem({ label, value, unit }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.featureItem, { backgroundColor: colors.surface }]}>
      <Text style={[styles.featureLabel, { color: colors.textSecondary }]}>
        {label}
      </Text>
      <Text style={[styles.featureValue, { color: colors.text }]}>
        {value}{unit && <Text style={styles.unit}> {unit}</Text>}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.xxl,
  },
  songHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.lg,
  },
  songIconLarge: {
    width: 80,
    height: 80,
    borderRadius: SIZES.radiusLg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.md,
  },
  songMeta: {
    flex: 1,
  },
  songTitle: {
    fontSize: SIZES.h2,
    fontWeight: '800',
    marginBottom: SIZES.xs,
  },
  songDate: {
    fontSize: SIZES.small,
  },
  audioFeatures: {
    marginTop: SIZES.md,
  },
  sectionTitle: {
    fontSize: SIZES.h4,
    fontWeight: '700',
    marginBottom: SIZES.md,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.sm,
  },
  featureItem: {
    flex: 1,
    minWidth: '30%',
    padding: SIZES.md,
    borderRadius: SIZES.radiusMd,
    alignItems: 'center',
  },
  featureLabel: {
    fontSize: SIZES.small,
    fontWeight: '600',
    marginBottom: SIZES.xs,
  },
  featureValue: {
    fontSize: SIZES.h3,
    fontWeight: '800',
  },
  unit: {
    fontSize: SIZES.body,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    width: 60,
    height: 60,
    borderRadius: SIZES.radiusMd,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.md,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: SIZES.h4,
    fontWeight: '700',
    marginBottom: SIZES.xs,
  },
  featureDescription: {
    fontSize: SIZES.small,
    lineHeight: 20,
  },
});