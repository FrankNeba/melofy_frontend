import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Animatable from 'react-native-animatable';
import Icon from 'react-native-vector-icons/Ionicons';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';

import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Header from '../../components/common/Header';

const GENRES = [
  'HipHop', 'Pop', 'R&B', 'Afrobeat', 'Trap', 'Drill', 
  'Amapiano', 'Reggae', 'Soul', 'Electronic', 'Rock', 'Other'
];

const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'advanced', 'professional'];

const PLATFORMS = [
  'youtube', 'tiktok', 'boomplay', 'spotify', 'facebook', 'instagram', 'twitter'
];

const GOALS = ['promote', 'collaboration', 'feedback', 'branding'];

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    is_artist: true,
    stageName: '',
    primaryGenre: '',
    experienceLevel: '',
    languagesOfLyrics: '',
    currentPlatforms: [],
    socialMediaHandles: '',
    goalsOrInterests: [],
  });

  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const togglePlatform = (platform) => {
    const platforms = [...formData.currentPlatforms];
    const index = platforms.indexOf(platform);
    if (index > -1) {
      platforms.splice(index, 1);
    } else {
      platforms.push(platform);
    }
    updateField('currentPlatforms', platforms);
  };

  const toggleGoal = (goal) => {
    const goals = [...formData.goalsOrInterests];
    const index = goals.indexOf(goal);
    if (index > -1) {
      goals.splice(index, 1);
    } else {
      goals.push(goal);
    }
    updateField('goalsOrInterests', goals);
  };

  const handleRegister = async () => {
    if (!formData.username || !formData.email || !formData.password) {
      Alert.alert(t('error'), 'Please fill in all required fields');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      Alert.alert(t('error'), 'Passwords do not match');
      return;
    }
    if (formData.is_artist) {
      if (!formData.stageName || !formData.primaryGenre || !formData.experienceLevel) {
        Alert.alert(t('error'), 'Please complete artist information');
        return;
      }
    }

    setLoading(true);

    // Map frontend state to backend serializer
    const payload = {
      username: formData.username,
      email: formData.email,
      password: formData.password,
      is_artist: formData.is_artist,
      stage_name: formData.stageName,
      primary_genre: formData.primaryGenre,
      experience_level: formData.experienceLevel,
      languages_of_lyrics: formData.languagesOfLyrics,
      current_platforms: formData.currentPlatforms,
      social_media_handles: { handle: formData.socialMediaHandles },
      goals_or_interests: formData.goalsOrInterests,
    };

    const result = await register(payload);
    setLoading(false);

    if (!result.success) {
      Alert.alert(t('error'), result.error);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('register')} showBack />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Basic Info */}
          <Animatable.View animation="fadeInUp" delay={100}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Basic Information</Text>

            <Input
              label={t('username')}
              value={formData.username}
              onChangeText={(v) => updateField('username', v)}
              placeholder="johndoe"
              icon="person-outline"
            />

            <Input
              label={t('email')}
              value={formData.email}
              onChangeText={(v) => updateField('email', v)}
              placeholder="artist@example.com"
              keyboardType="email-address"
              icon="mail-outline"
            />

            <Input
              label={t('password')}
              value={formData.password}
              onChangeText={(v) => updateField('password', v)}
              placeholder="••••••••"
              secureTextEntry
              icon="lock-closed-outline"
            />

            <Input
              label="Confirm Password"
              value={formData.confirmPassword}
              onChangeText={(v) => updateField('confirmPassword', v)}
              placeholder="••••••••"
              secureTextEntry
              icon="lock-closed-outline"
            />
          </Animatable.View>

          {/* Artist Toggle */}
          <Animatable.View animation="fadeInUp" delay={200} style={styles.artistToggle}>
            <Text style={[styles.label, { color: colors.text }]}>{t('areYouArtist')}</Text>
            <Switch
              value={formData.is_artist}
              onValueChange={(v) => updateField('is_artist', v)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </Animatable.View>

          {/* Artist Info */}
          {formData.is_artist && (
            <Animatable.View animation="fadeInUp" delay={300}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Artist Information</Text>

              <Input
                label={t('stageName')}
                value={formData.stageName}
                onChangeText={(v) => updateField('stageName', v)}
                placeholder="DJ Frank"
                icon="star-outline"
              />

              <View style={styles.pickerContainer}>
                <Text style={[styles.label, { color: colors.text }]}>{t('primaryGenre')}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                  {GENRES.map((genre) => (
                    <Chip
                      key={genre}
                      label={genre}
                      selected={formData.primaryGenre === genre}
                      onPress={() => updateField('primaryGenre', genre)}
                    />
                  ))}
                </ScrollView>
              </View>

              <View style={styles.pickerContainer}>
                <Text style={[styles.label, { color: colors.text }]}>{t('experienceLevel')}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                  {EXPERIENCE_LEVELS.map((level) => (
                    <Chip
                      key={level}
                      label={t(level)}
                      selected={formData.experienceLevel === level}
                      onPress={() => updateField('experienceLevel', level)}
                    />
                  ))}
                </ScrollView>
              </View>

              <Input
                label={t('languagesOfLyrics')}
                value={formData.languagesOfLyrics}
                onChangeText={(v) => updateField('languagesOfLyrics', v)}
                placeholder="English, French"
                icon="language-outline"
              />

              <View style={styles.pickerContainer}>
                <Text style={[styles.label, { color: colors.text }]}>{t('currentPlatforms')}</Text>
                <View style={styles.chipGrid}>
                  {PLATFORMS.map((platform) => (
                    <Chip
                      key={platform}
                      label={t(platform)}
                      selected={formData.currentPlatforms.includes(platform)}
                      onPress={() => togglePlatform(platform)}
                      icon={getPlatformIcon(platform)}
                    />
                  ))}
                </View>
              </View>

              <Input
                label={t('socialMediaHandles')}
                value={formData.socialMediaHandles}
                onChangeText={(v) => updateField('socialMediaHandles', v)}
                placeholder="@yourhandle"
                icon="at-outline"
              />

              <View style={styles.pickerContainer}>
                <Text style={[styles.label, { color: colors.text }]}>{t('goalsInterests')}</Text>
                <View style={styles.chipGrid}>
                  {GOALS.map((goal) => (
                    <Chip
                      key={goal}
                      label={t(goal)}
                      selected={formData.goalsOrInterests.includes(goal)}
                      onPress={() => toggleGoal(goal)}
                    />
                  ))}
                </View>
              </View>
            </Animatable.View>
          )}

          {/* Submit Button */}
          <Animatable.View animation="fadeInUp" delay={400} style={styles.submitSection}>
            <Button title={t('register')} onPress={handleRegister} loading={loading} gradient size="large" />
            <Button
              title={t('alreadyHaveAccount')}
              onPress={() => navigation.goBack()}
              variant="outline"
              style={styles.backButton}
            />
          </Animatable.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Chip Component
function Chip({ label, selected, onPress, icon }) {
  const { colors } = useTheme();
  return (
    <Animatable.View animation={selected ? 'pulse' : null}>
      <Button
        title={label}
        onPress={onPress}
        variant={selected ? 'primary' : 'outline'}
        size="small"
        icon={icon && <Icon name={icon} size={16} color={selected ? '#FFF' : colors.primary} />}
        style={styles.chip}
      />
    </Animatable.View>
  );
}

// Helper function
function getPlatformIcon(platform) {
  const icons = {
    youtube: 'logo-youtube',
    tiktok: 'logo-tiktok',
    spotify: 'musical-note',
    facebook: 'logo-facebook',
    instagram: 'logo-instagram',
    twitter: 'logo-twitter',
  };
  return icons[platform] || 'globe-outline';
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  scrollContent: { paddingHorizontal: SIZES.lg, paddingBottom: SIZES.xxl },
  sectionTitle: { fontSize: SIZES.h3, fontWeight: '700', marginTop: SIZES.lg, marginBottom: SIZES.md },
  artistToggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: SIZES.lg },
  label: { fontSize: SIZES.body, fontWeight: '600', marginBottom: SIZES.sm },
  pickerContainer: { marginBottom: SIZES.lg },
  chipScroll: { marginTop: SIZES.sm },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SIZES.sm, marginTop: SIZES.sm },
  chip: { marginRight: SIZES.sm, marginBottom: SIZES.sm },
  submitSection: { marginTop: SIZES.xl },
  backButton: { marginTop: SIZES.md },
});
