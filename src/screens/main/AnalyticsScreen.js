
// src/screens/main/AnalyticsScreen.js
/**
 * Analytics Screen - Song performance metrics and predictions
 * Consumes: GET /api/song-analytics/<song_id>/
 */
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { LineChart, BarChart, ProgressChart } from 'react-native-chart-kit';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';
import { GRADIENTS } from '../../constants/colors';

import { getSongAnalytics } from '../../services/songs';
import Header from '../../components/common/Header';
import Card from '../../components/common/Card';
import Loading from '../../components/common/Loading';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen({ route }) {
  const { song } = route.params;
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const data = await getSongAnalytics(song.song_id);
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  const viralityScore = analytics?.virality_score || 0;
  const engagement = analytics?.predicted_engagement || {};

  // Chart configuration
  const chartConfig = {
    backgroundColor: colors.card,
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
    labelColor: (opacity = 1) => isDark
      ? `rgba(241, 245, 249, ${opacity})`
      : `rgba(17, 24, 39, ${opacity})`,
    style: {
      borderRadius: SIZES.radiusLg,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: colors.primary,
    },
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('analytics')} showBack />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Virality Score */}
        <Animatable.View animation="fadeInUp" delay={100}>
          <Card>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t('viralityScore')}
            </Text>
            <View style={styles.viralityContainer}>
              <LinearGradient
                colors={GRADIENTS.primary}
                style={styles.viralityCircle}
              >
                <Text style={styles.viralityScore}>
                  {viralityScore.toFixed(1)}
                </Text>
                <Text style={styles.viralityLabel}>/ 100</Text>
              </LinearGradient>
              <View style={styles.viralityInfo}>
                <Text style={[styles.viralityTitle, { color: colors.text }]}>
                  {getViralityLabel(viralityScore)}
                </Text>
                <Text style={[styles.viralityDescription, { color: colors.textSecondary }]}>
                  {getViralityDescription(viralityScore)}
                </Text>
              </View>
            </View>
          </Card>
        </Animatable.View>

        {/* Predicted Engagement */}
        <Animatable.View animation="fadeInUp" delay={200}>
          <Card>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t('predictedEngagement')}
            </Text>
            
            <View style={styles.engagementGrid}>
              <EngagementMetric
                icon="heart"
                label={t('likes')}
                value={engagement.likes || 0}
                color={colors.error}
              />
              <EngagementMetric
                icon="share-social"
                label={t('shares')}
                value={engagement.shares || 0}
                color={colors.success}
              />
              <EngagementMetric
                icon="chatbubble"
                label={t('comments')}
                value={engagement.comments || 0}
                color={colors.info}
              />
            </View>

            {/* Bar Chart */}
            <BarChart
              data={{
                labels: [t('likes'), t('shares'), t('comments')],
                datasets: [{
                  data: [
                    engagement.likes || 0,
                    engagement.shares || 0,
                    engagement.comments || 0,
                  ],
                }],
              }}
              width={screenWidth - SIZES.lg * 4}
              height={220}
              chartConfig={chartConfig}
              style={styles.chart}
              fromZero
              showBarTops={false}
              showValuesOnTopOfBars
            />
          </Card>
        </Animatable.View>

        {/* Trend Insights */}
        {analytics?.AI_trends_insight && (
          <Animatable.View animation="fadeInUp" delay={300}>
            <Card>
              <View style={styles.insightHeader}>
                <Icon name="trending-up" size={24} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {t('trendInsights')}
                </Text>
              </View>
              <Text style={[styles.insightText, { color: colors.text }]}>
                {analytics.AI_trends_insight}
              </Text>
            </Card>
          </Animatable.View>
        )}

        {/* Weekly Progress (Simulated) */}
        <Animatable.View animation="fadeInUp" delay={400}>
          <Card>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Weekly Performance
            </Text>
            <LineChart
              data={{
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                  data: [20, 45, 28, 80, 99, 43, viralityScore],
                }],
              }}
              width={screenWidth - SIZES.lg * 4}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          </Card>
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Engagement Metric Component
function EngagementMetric({ icon, label, value, color }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.metricCard, { backgroundColor: colors.surface }]}>
      <Icon name={icon} size={28} color={color} />
      <Text style={[styles.metricValue, { color: colors.text }]}>
        {formatNumber(value)}
      </Text>
      <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
        {label}
      </Text>
    </View>
  );
}

// Helper Functions
function getViralityLabel(score) {
  if (score >= 80) return '🔥 Viral Potential!';
  if (score >= 60) return '⭐ Great Potential';
  if (score >= 40) return '👍 Good Potential';
  return '📈 Building Momentum';
}

function getViralityDescription(score) {
  if (score >= 80) return 'This track has strong viral potential! Keep promoting.';
  if (score >= 60) return 'Great engagement expected. Focus on targeted promotion.';
  if (score >= 40) return 'Steady growth expected. Consistent marketing recommended.';
  return 'Early stage. Build audience through consistent content.';
}

function formatNumber(num) {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.xxl,
  },
  sectionTitle: {
    fontSize: SIZES.h4,
    fontWeight: '700',
    marginBottom: SIZES.md,
  },
  viralityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.lg,
  },
  viralityCircle: {
    width: 120,
    height: 120,
    borderRadius: SIZES.radiusFull,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viralityScore: {
    fontSize: 40,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  viralityLabel: {
    fontSize: SIZES.body,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  viralityInfo: {
    flex: 1,
  },
  viralityTitle: {
    fontSize: SIZES.h3,
    fontWeight: '700',
    marginBottom: SIZES.xs,
  },
  viralityDescription: {
    fontSize: SIZES.small,
    lineHeight: 20,
  },
  engagementGrid: {
    flexDirection: 'row',
    gap: SIZES.sm,
    marginBottom: SIZES.lg,
  },
  metricCard: {
    flex: 1,
    padding: SIZES.md,
    borderRadius: SIZES.radiusMd,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: SIZES.h3,
    fontWeight: '800',
    marginTop: SIZES.sm,
  },
  metricLabel: {
    fontSize: SIZES.tiny,
    fontWeight: '600',
    marginTop: SIZES.xs,
  },
  chart: {
    marginVertical: SIZES.md,
    borderRadius: SIZES.radiusLg,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.md,
  },
  insightText: {
    fontSize: SIZES.body,
    lineHeight: 24,
  },
});
