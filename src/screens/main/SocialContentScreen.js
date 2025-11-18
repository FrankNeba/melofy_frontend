
// src/screens/main/SocialContentScreen.js
/**
 * Social Content Screen - Display AI-generated social media content
 * Consumes: GET /api/social-content/<song_id>/
 */
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Share, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';

import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';

import { getSocialContent } from '../../services/songs';
import Header from '../../components/common/Header';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';

export default function SocialContentScreen({ route }) {
  const { song } = route.params;
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      const response = await getSocialContent(song.song_id);
      setContent(response);
    } catch (error) {
      console.error('Error loading social content:', error);
      Alert.alert(t('error'), error.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text) => {
    await Clipboard.setStringAsync(text);
    Alert.alert(t('success'), 'Copied to clipboard!');
  };

  const shareContent = async (text) => {
    try {
      await Share.share({ message: text });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('socialContent')} showBack />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Captions */}
        {content?.captions && (
          <Animatable.View animation="fadeInUp" delay={100}>
            <ContentCard
              title={t('captions')}
              icon="chatbubbles"
              content={content.captions}
              onCopy={() => copyToClipboard(content.captions)}
              onShare={() => shareContent(content.captions)}
            />
          </Animatable.View>
        )}

        {/* Hashtags */}
        {content?.hashtags && (
          <Animatable.View animation="fadeInUp" delay={200}>
            <ContentCard
              title={t('hashtags')}
              icon="pricetag"
              content={content.hashtags}
              onCopy={() => copyToClipboard(content.hashtags)}
            />
          </Animatable.View>
        )}

        {/* Flyer Text */}
        {content?.flyer_text && (
          <Animatable.View animation="fadeInUp" delay={300}>
            <ContentCard
              title={t('flyerText')}
              icon="image"
              content={content.flyer_text}
              onCopy={() => copyToClipboard(content.flyer_text)}
            />
          </Animatable.View>
        )}

        {/* Video Scripts */}
        {content?.short_video_scripts && (
          <Animatable.View animation="fadeInUp" delay={400}>
            <ContentCard
              title={t('videoScripts')}
              icon="videocam"
              content={content.short_video_scripts}
              onCopy={() => copyToClipboard(content.short_video_scripts)}
            />
          </Animatable.View>
        )}

        {/* Streaming Links */}
        {content?.streaming_links && (
          <Animatable.View animation="fadeInUp" delay={500}>
            <ContentCard
              title={t('streamingLinks')}
              icon="link"
              content={content.streaming_links}
              onCopy={() => copyToClipboard(content.streaming_links)}
              onShare={() => shareContent(content.streaming_links)}
            />
          </Animatable.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ContentCard({ title, icon, content, onCopy, onShare }) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  return (
    <Card>
      <View style={styles.cardHeader}>
        <Icon name={icon} size={24} color={colors.primary} />
        <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
      </View>

      <Text style={[styles.contentText, { color: colors.text }]}>{content}</Text>

      <View style={styles.actions}>
        <Button
          title={t('copyCaption')}
          onPress={onCopy}
          variant="secondary"
          size="small"
          icon={<Icon name="copy-outline" size={16} color={colors.text} />}
          style={styles.actionButton}
        />
        {onShare && (
          <Button
            title={t('share')}
            onPress={onShare}
            variant="primary"
            size="small"
            icon={<Icon name="share-social-outline" size={16} color="#FFFFFF" />}
            style={styles.actionButton}
          />
        )}
      </View>
    </Card>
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.md,
  },
  cardTitle: {
    fontSize: SIZES.h4,
    fontWeight: '700',
  },
  contentText: {
    fontSize: SIZES.body,
    lineHeight: 24,
    marginBottom: SIZES.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: SIZES.sm,
  },
  actionButton: {
    flex: 1,
  },
});
