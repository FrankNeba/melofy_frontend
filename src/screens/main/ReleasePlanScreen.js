
// src/screens/main/ReleasePlanScreen.js
/**
 * Release Plan Screen - 7-14 day promotional schedule with reminders
 * Consumes: GET /api/release-plan/<song_id>/
 */
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';

import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';

import { getReleasePlan } from '../../services/songs';
import { scheduleDailyReminder, requestNotificationPermissions } from '../../services/notifications';
import Header from '../../components/common/Header';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';

export default function ReleasePlanScreen({ route }) {
  const { song } = route.params;
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    loadPlan();
    checkNotificationPermissions();
  }, []);

  const loadPlan = async () => {
    try {
      const data = await getReleasePlan(song.song_id);
      setPlan(data);
    } catch (error) {
      console.error('Error loading release plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkNotificationPermissions = async () => {
    const granted = await requestNotificationPermissions();
    setNotificationsEnabled(granted);
  };

  const toggleNotifications = async (enabled) => {
    if (enabled) {
      const granted = await requestNotificationPermissions();
      if (granted) {
        setNotificationsEnabled(true);
        // Schedule notifications for each day
        plan?.schedule_days?.forEach((day, index) => {
          scheduleDailyReminder(
            `Day ${index + 1}: ${day.task}`,
            plan.reminder_texts?.[index] || day.task,
            9, // 9 AM
            0
          );
        });
        Alert.alert(t('success'), 'Daily reminders have been scheduled!');
      }
    } else {
      setNotificationsEnabled(false);
      Alert.alert(t('success'), 'Reminders disabled');
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  const scheduleDays = plan?.schedule_days || [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('releasePlan')} showBack />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Card */}
        <Animatable.View animation="fadeInDown" delay={100}>
          <Card>
            <View style={styles.planHeader}>
              <Icon name="calendar" size={40} color={colors.primary} />
              <View style={styles.planInfo}>
                <Text style={[styles.planTitle, { color: colors.text }]}>
                  {scheduleDays.length}-Day Release Strategy
                </Text>
                <Text style={[styles.planSubtitle, { color: colors.textSecondary }]}>
                  Follow this schedule to maximize your song's reach
                </Text>
              </View>
            </View>

            {/* Notification Toggle */}
            <View style={styles.notificationToggle}>
              <View style={styles.toggleInfo}>
                <Icon name="notifications" size={24} color={colors.primary} />
                <Text style={[styles.toggleText, { color: colors.text }]}>
                  {t('dailyReminder')}
                </Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={toggleNotifications}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </Card>
        </Animatable.View>

        {/* Timeline */}
        <View style={styles.timeline}>
          {scheduleDays.map((day, index) => (
            <DayCard
              key={index}
              day={day}
              index={index}
              total={scheduleDays.length}
              delay={200 + index * 50}
            />
          ))}
        </View>

        {/* Tips Card */}
        <Animatable.View animation="fadeInUp" delay={300 + scheduleDays.length * 50}>
          <Card style={[styles.tipsCard, { backgroundColor: colors.info + '20' }]}>
            <View style={styles.tipsHeader}>
              <Icon name="bulb" size={24} color={colors.info} />
              <Text style={[styles.tipsTitle, { color: colors.text }]}>
                Pro Tips
              </Text>
            </View>
            <Text style={[styles.tipsText, { color: colors.text }]}>
              • Post consistently at the same time each day{'\n'}
              • Engage with your audience in comments{'\n'}
              • Use all suggested hashtags for maximum reach{'\n'}
              • Share behind-the-scenes content{'\n'}
              • Collaborate with other artists
            </Text>
          </Card>
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Day Card Component
function DayCard({ day, index, total, delay }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const [isCompleted, setIsCompleted] = useState(false);

  const dayNumber = index + 1;
  const date = day.day ? new Date(day.day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  }) : `Day ${dayNumber}`;

  return (
    <Animatable.View animation="fadeInRight" delay={delay}>
      <View style={styles.dayContainer}>
        {/* Timeline Connector */}
        {index < total - 1 && (
          <View style={[styles.timelineConnector, { backgroundColor: colors.border }]} />
        )}

        {/* Day Number Circle */}
        <View
          style={[
            styles.dayCircle,
            {
              backgroundColor: isCompleted ? colors.success : colors.primary,
            },
          ]}
        >
          {isCompleted ? (
            <Icon name="checkmark" size={20} color="#FFFFFF" />
          ) : (
            <Text style={styles.dayNumber}>{dayNumber}</Text>
          )}
        </View>

        {/* Day Content */}
        <Card style={styles.dayCard}>
          <View style={styles.dayHeader}>
            <Text style={[styles.dayDate, { color: colors.textSecondary }]}>
              {date}
            </Text>
            <Button
              title={isCompleted ? 'Completed' : 'Mark Done'}
              onPress={() => setIsCompleted(!isCompleted)}
              variant={isCompleted ? 'secondary' : 'primary'}
              size="small"
            />
          </View>

          <Text style={[styles.dayTask, { color: colors.text }]}>
            {day.task}
          </Text>

          {day.description && (
            <Text style={[styles.dayDescription, { color: colors.textSecondary }]}>
              {day.description}
            </Text>
          )}
        </Card>
      </View>
    </Animatable.View>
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
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.md,
    marginBottom: SIZES.lg,
  },
  planInfo: {
    flex: 1,
  },
  planTitle: {
    fontSize: SIZES.h3,
    fontWeight: '700',
    marginBottom: SIZES.xs,
  },
  planSubtitle: {
    fontSize: SIZES.small,
    lineHeight: 20,
  },
  notificationToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SIZES.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  toggleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
  },
  toggleText: {
    fontSize: SIZES.body,
    fontWeight: '600',
  },
  timeline: {
    marginTop: SIZES.md,
  },
  dayContainer: {
    position: 'relative',
    marginBottom: SIZES.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineConnector: {
    position: 'absolute',
    left: 17,
    top: 40,
    width: 2,
    height: '100%',
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: SIZES.radiusFull,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.md,
    zIndex: 1,
  },
  dayNumber: {
    fontSize: SIZES.body,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  dayCard: {
    flex: 1,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  dayDate: {
    fontSize: SIZES.small,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  dayTask: {
    fontSize: SIZES.h4,
    fontWeight: '700',
    marginBottom: SIZES.xs,
  },
  dayDescription: {
    fontSize: SIZES.small,
    lineHeight: 20,
  },
  tipsCard: {
    marginTop: SIZES.lg,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.md,
  },
  tipsTitle: {
    fontSize: SIZES.h4,
    fontWeight: '700',
  },
  tipsText: {
    fontSize: SIZES.body,
    lineHeight: 24,
  },
});
