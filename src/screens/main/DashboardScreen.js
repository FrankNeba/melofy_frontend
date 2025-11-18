// src/screens/main/DashboardScreen.js
/**
 * Dashboard Screen - Main home screen showing user's songs
 * Consumes: GET /api/profile/<user_id>/ for songs list
 */
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';
import { GRADIENTS } from '../../constants/colors';

import { getProfile } from '../../services/profile';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';

export default function DashboardScreen({ navigation }) {
  const { user, token } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
  if (user?.id) {
    loadSongs();
  }
}, [user]); // Re-run when user changes (i.e. after login)

  const loadSongs = async () => {
    try {
      setLoading(true);
      const profile = await getProfile(user.id);
      setSongs(profile.songs || []);
    } catch (error) {
      console.error('Error loading songs:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSongs();
    setRefreshing(false);
  };

  const navigateToUpload = () => {
    navigation.navigate('Upload');
  };

  const navigateToSongDetail = (song) => {
    navigation.navigate('SongDetail', { song });
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            Welcome back,
          </Text>
          <Text style={[styles.username, { color: colors.text }]}>
            {user.stage_name || user.username}
          </Text>
        </View>
        <TouchableOpacity onPress={navigateToUpload}>
          <LinearGradient
            colors={GRADIENTS.primary}
            style={styles.uploadButton}
          >
            <Icon name="add" size={28} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Songs List */}
      {songs.length === 0 ? (
        <EmptyState
          icon="musical-notes-outline"
          title={t('noSongsYet')}
          message={t('startByUploading')}
          actionText={t('uploadNew')}
          onAction={navigateToUpload}
        />
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.song_id?.toString() || Math.random().toString()}
          renderItem={({ item, index }) => (
            <SongCard 
              song={item} 
              onPress={() => navigateToSongDetail(item)}
              delay={index * 100}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

// Song Card Component
function SongCard({ song, onPress, delay }) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  return (
    <Card onPress={onPress} animation="fadeInUp" delay={delay}>
      <View style={styles.songHeader}>
        <View style={styles.songIcon}>
          <Icon name="musical-note" size={24} color={colors.primary} />
        </View>
        <View style={styles.songInfo}>
          <Text style={[styles.songTitle, { color: colors.text }]}>
            {song.title || song.song_title || 'Untitled'}
          </Text>
          <Text style={[styles.songDate, { color: colors.textSecondary }]}>
            {song.created_at ? new Date(song.created_at).toLocaleDateString() : ''}
          </Text>
        </View>
        <Icon name="chevron-forward" size={20} color={colors.textSecondary} />
      </View>

      {/* Audio Features */}
      {song.audio_features && (
        <View style={styles.features}>
          <FeatureTag 
            icon="pulse" 
            label={t('energy')} 
            value={Math.round(song.audio_features.energy * 100)} 
          />
          <FeatureTag 
            icon="speedometer" 
            label={t('tempo')} 
            value={song.audio_features.tempo} 
          />
          {song.audio_features.key && (
            <FeatureTag 
              icon="musical-notes" 
              label={t('key')} 
              value={song.audio_features.key} 
            />
          )}
        </View>
      )}
    </Card>
  );
}

function FeatureTag({ icon, label, value }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.featureTag, { backgroundColor: colors.surface }]}>
      <Icon name={icon} size={16} color={colors.primary} />
      <Text style={[styles.featureText, { color: colors.text }]}>
        {label}: {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
  },
  greeting: {
    fontSize: SIZES.body,
    fontWeight: '500',
  },
  username: {
    fontSize: SIZES.h2,
    fontWeight: '800',
    marginTop: SIZES.xs,
  },
  uploadButton: {
    width: 50,
    height: 50,
    borderRadius: SIZES.radiusFull,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.lg,
  },
  songHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.md,
  },
  songIcon: {
    width: 50,
    height: 50,
    borderRadius: SIZES.radiusMd,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.md,
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: SIZES.h4,
    fontWeight: '700',
    marginBottom: SIZES.xs,
  },
  songDate: {
    fontSize: SIZES.small,
  },
  features: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.sm,
  },
  featureTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.xs,
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    borderRadius: SIZES.radiusSm,
  },
  featureText: {
    fontSize: SIZES.tiny,
    fontWeight: '600',
  },
});
