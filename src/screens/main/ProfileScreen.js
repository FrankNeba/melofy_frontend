import React from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';

import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const { t, language, changeLanguage } = useLanguage();

  const handleLogout = () => {
    Alert.alert(
      t('logout'),
      t('logoutConfirmation'),
      [
        { text: t('cancel'), style: 'cancel' },
        { text: t('logout'), onPress: logout, style: 'destructive' },
      ]
    );
  };

  const toggleLanguage = () => {
    changeLanguage(language === 'en' ? 'fr' : 'en');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Header */}
        <Animatable.View animation="fadeInDown" delay={100}>
          <Card style={styles.profileCard}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>
                {(user?.stage_name || user?.username || 'U').charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.name, { color: colors.text }]}>
              {user?.stage_name || user?.username}
            </Text>
            <Text style={[styles.email, { color: colors.textSecondary }]}>
              {user?.email}
            </Text>
          </Card>
        </Animatable.View>

        {/* Settings */}
        <Animatable.View animation="fadeInUp" delay={200}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('settings')}
          </Text>

          <Card>
            <SettingItem
              icon="moon"
              title={t('darkMode')}
              value={isDark}
              onToggle={toggleTheme}
            />
            <SettingItem
              icon="language"
              title={t('language')}
              subtitle={language === 'en' ? 'English' : 'Français'}
              onPress={toggleLanguage}
              showArrow
            />
          </Card>
        </Animatable.View>

        {/* Actions */}
        <Animatable.View animation="fadeInUp" delay={300}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('profile')}
          </Text>

          <Card>
            <ActionItem
              icon="musical-notes"
              title={t('uploadedSongs')}
              onPress={() => navigation.navigate('Dashboard')}
            />
            <ActionItem
              icon="bulb"
              title={t('feedbackHistory')}
              onPress={() => {}}
            />
            <ActionItem
              icon="rocket"
              title={t('brandingSuggestions')}
              onPress={() => navigation.navigate('Branding', { artistId: user?.id })}
            />
          </Card>
        </Animatable.View>

        {/* Logout */}
        <Animatable.View animation="fadeInUp" delay={400}>
          <Button
            title={t('logout')}
            onPress={handleLogout}
            variant="danger"
            icon={<Icon name="log-out-outline" size={20} color="#FFFFFF" />}
            style={styles.logoutButton}
          />
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingItem({ icon, title, subtitle, value, onToggle, onPress, showArrow }) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity onPress={onPress} disabled={!onPress}>
      <View style={styles.settingItem}>
        <Icon name={icon} size={24} color={colors.primary} />
        <View style={styles.settingContent}>
          <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
          {subtitle && (
            <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
        {onToggle && <Switch value={value} onValueChange={onToggle} />}
        {showArrow && <Icon name="chevron-forward" size={24} color={colors.textSecondary} />}
      </View>
    </TouchableOpacity>
  );
}

function ActionItem({ icon, title, onPress }) {
  const { colors } = useTheme();

  return (
    <Card onPress={onPress} style={styles.actionItem}>
      <Icon name={icon} size={24} color={colors.primary} />
      <Text style={[styles.actionTitle, { color: colors.text }]}>{title}</Text>
      <Icon name="chevron-forward" size={24} color={colors.textSecondary} />
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: SIZES.lg, paddingBottom: SIZES.xxl },
  profileCard: { alignItems: 'center', paddingVertical: SIZES.xl },
  avatar: { width: 100, height: 100, borderRadius: SIZES.radiusFull, justifyContent: 'center', alignItems: 'center', marginBottom: SIZES.md },
  avatarText: { fontSize: SIZES.h1, fontWeight: '800', color: '#FFFFFF' },
  name: { fontSize: SIZES.h2, fontWeight: '700', marginBottom: SIZES.xs },
  email: { fontSize: SIZES.body },
  sectionTitle: { fontSize: SIZES.h4, fontWeight: '700', marginTop: SIZES.lg, marginBottom: SIZES.md },
  settingItem: { flexDirection: 'row', alignItems: 'center', gap: SIZES.md, paddingVertical: SIZES.md },
  settingContent: { flex: 1 },
  settingTitle: { fontSize: SIZES.body, fontWeight: '600' },
  settingSubtitle: { fontSize: SIZES.small, marginTop: SIZES.xs },
  actionItem: { flexDirection: 'row', alignItems: 'center', gap: SIZES.md, marginBottom: 0, padding: SIZES.md },
  actionTitle: { flex: 1, fontSize: SIZES.body, fontWeight: '600' },
  logoutButton: { marginTop: SIZES.xl },
});
