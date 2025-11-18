// src/screens/main/DiscoverScreen.js
/**
 * Discover Artists Screen - Find and connect with other artists
 * Consumes: GET /api/discover-artists/?genre=HipHop&style=Trap
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';
import { GRADIENTS } from '../../constants/colors';

import { discoverArtists } from '../../services/profile';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';

const GENRES = [
  'All',
  'HipHop',
  'Pop',
  'R&B',
  'Afrobeat',
  'Trap',
  'Drill',
  'Amapiano',
  'Reggae',
  'Soul',
  'Electronic',
];

export default function DiscoverScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadArtists();
  }, [selectedGenre]);

  const loadArtists = async () => {
    try {
      setLoading(true);
      const filters = selectedGenre !== 'All' ? { genre: selectedGenre } : {};
      const data = await discoverArtists(filters);
      setArtists(data || []);
    } catch (error) {
      console.error('Error loading artists:', error);
      setArtists([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadArtists();
    setRefreshing(false);
  };

  const filteredArtists = artists.filter((artist) =>
    artist.stage_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('discoverArtists')}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Find artists to collaborate with
        </Text>
      </View>

      {/* Search Bar */}
      <Animatable.View animation="fadeInDown" delay={100} style={styles.searchContainer}>
        <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Icon name="search" size={20} color={colors.textSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search artists..."
            placeholderTextColor={colors.textSecondary}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </Animatable.View>

      {/* Genre Filter */}
      <Animatable.View animation="fadeInLeft" delay={200}>
        <Text style={[styles.filterLabel, { color: colors.text }]}>
          {t('filterByGenre')}
        </Text>
        <FlatList
          horizontal
          data={GENRES}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <GenreChip
              genre={item}
              selected={selectedGenre === item}
              onSelect={setSelectedGenre}
            />
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.genreList}
        />
      </Animatable.View>

      {/* Artists List */}
      {loading ? (
        <Loading fullScreen={false} />
      ) : filteredArtists.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No artists found"
          message={
            searchQuery
              ? "Try a different search term"
              : "No artists match your selected genre"
          }
        />
      ) : (
        <FlatList
          data={filteredArtists}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          renderItem={({ item, index }) => (
            <ArtistCard artist={item} delay={index * 50} />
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

// Genre Chip Component
function GenreChip({ genre, selected, onSelect }) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={() => onSelect(genre)}
      style={[
        styles.genreChip,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.genreText,
          { color: selected ? '#FFFFFF' : colors.text },
        ]}
      >
        {genre}
      </Text>
    </TouchableOpacity>
  );
}

// Artist Card Component
function ArtistCard({ artist, delay }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const [isFollowing, setIsFollowing] = useState(false);

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
    // TODO: Implement follow API call
  };

  return (
    <Animatable.View animation="fadeInUp" delay={delay}>
      <Card>
        <View style={styles.artistHeader}>
          <LinearGradient
            colors={GRADIENTS.primary}
            style={styles.artistAvatar}
          >
            <Text style={styles.artistInitial}>
              {(artist.stage_name || 'A').charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>

          <View style={styles.artistInfo}>
            <Text style={[styles.artistName, { color: colors.text }]}>
              {artist.stage_name || 'Unknown Artist'}
            </Text>
            <View style={styles.artistMeta}>
              <Icon name="musical-notes" size={14} color={colors.primary} />
              <Text style={[styles.artistGenre, { color: colors.textSecondary }]}>
                {artist.primary_genre || 'Various'}
              </Text>
            </View>
            {artist.experience_level && (
              <View style={styles.artistMeta}>
                <Icon name="star" size={14} color={colors.warning} />
                <Text style={[styles.artistExperience, { color: colors.textSecondary }]}>
                  {artist.experience_level}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.artistActions}>
          <Button
            title={isFollowing ? 'Following' : t('follow')}
            onPress={handleFollow}
            variant={isFollowing ? 'secondary' : 'primary'}
            size="small"
            icon={
              <Icon
                name={isFollowing ? 'checkmark' : 'person-add'}
                size={16}
                color={isFollowing ? colors.text : '#FFFFFF'}
              />
            }
            style={styles.actionButton}
          />
          <Button
            title={t('collaborate')}
            onPress={() => {}}
            variant="outline"
            size="small"
            icon={<Icon name="people" size={16} color={colors.primary} />}
            style={styles.actionButton}
          />
        </View>
      </Card>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.md,
    paddingBottom: SIZES.sm,
  },
  title: {
    fontSize: SIZES.h2,
    fontWeight: '800',
    marginBottom: SIZES.xs,
  },
  subtitle: {
    fontSize: SIZES.body,
  },
  searchContainer: {
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radiusLg,
    borderWidth: 1,
    gap: SIZES.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: SIZES.body,
    paddingVertical: SIZES.xs,
  },
  filterLabel: {
    fontSize: SIZES.body,
    fontWeight: '600',
    paddingHorizontal: SIZES.lg,
    marginBottom: SIZES.sm,
  },
  genreList: {
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.md,
    gap: SIZES.sm,
  },
  genreChip: {
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radiusFull,
    borderWidth: 1,
    marginRight: SIZES.sm,
  },
  genreText: {
    fontSize: SIZES.small,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.xl,
  },
  artistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.md,
  },
  artistAvatar: {
    width: 60,
    height: 60,
    borderRadius: SIZES.radiusFull,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.md,
  },
  artistInitial: {
    fontSize: SIZES.h2,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  artistInfo: {
    flex: 1,
  },
  artistName: {
    fontSize: SIZES.h4,
    fontWeight: '700',
    marginBottom: SIZES.xs,
  },
  artistMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.xs,
    marginTop: SIZES.xs,
  },
  artistGenre: {
    fontSize: SIZES.small,
    fontWeight: '500',
  },
  artistExperience: {
    fontSize: SIZES.small,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  artistActions: {
    flexDirection: 'row',
    gap: SIZES.sm,
  },
  actionButton: {
    flex: 1,
  },
});
