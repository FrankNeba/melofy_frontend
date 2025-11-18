/**
 * Branding Screen - AI-generated branding suggestions
 * Consumes: GET /api/branding/<artist_id>/
 */
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';
import { GRADIENTS } from '../../constants/colors';

import { getBranding } from '../../services/profile';
import Header from '../../components/common/Header';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';

export default function BrandingScreen({ route }) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();

  const artistId = route.params?.artistId || user?.id;

  const [branding, setBranding] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBranding();
  }, []);

  const loadBranding = async () => {
    try {
      const data = await getBranding(artistId);
      setBranding(data);
    } catch (error) {
      console.error('Error loading branding:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text) => {
    await Clipboard.setStringAsync(text);
    Alert.alert(t('success'), 'Copied to clipboard!');
  };

  const renderBoldText = (text) => {
    // Split text by **bold** pattern
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <Text key={index} style={{ fontWeight: 'bold', color: colors.text }}>
            {part.slice(2, -2)}
          </Text>
        );
      }
      return <Text key={index} style={{ color: colors.text }}>{part}</Text>;
    });
  };

  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('brandingSuggestions')} showBack />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Card */}
        <Animatable.View animation="fadeInDown" delay={100}>
          <Card>
            <LinearGradient
              colors={GRADIENTS.primary}
              style={styles.headerGradient}
            >
              <Icon name="sparkles" size={40} color="#FFFFFF" />
              <Text style={styles.headerTitle}>AI-Powered Branding</Text>
              <Text style={styles.headerSubtitle}>
                Personalized suggestions to build your brand
              </Text>
            </LinearGradient>
          </Card>
        </Animatable.View>

        {/* Stage Name Suggestions */}
        {branding?.stage_name_suggestions && (
          <Animatable.View animation="fadeInUp" delay={200}>
            <BrandingSection
              icon="person-circle"
              title={t('stageNameIdeas')}
              content={branding.stage_name_suggestions}
              onCopy={() => copyToClipboard(branding.stage_name_suggestions)}
              isList
              renderBoldText={renderBoldText}
            />
          </Animatable.View>
        )}

        {/* Taglines */}
        {branding?.taglines && (
          <Animatable.View animation="fadeInUp" delay={300}>
            <BrandingSection
              icon="pricetag"
              title={t('taglines')}
              content={branding.taglines}
              onCopy={() => copyToClipboard(branding.taglines)}
              isList
              renderBoldText={renderBoldText}
            />
          </Animatable.View>
        )}

        {/* Visual Style */}
        {branding?.visual_style && (
          <Animatable.View animation="fadeInUp" delay={400}>
            <BrandingSection
              icon="color-palette"
              title={t('visualStyle')}
              content={branding.visual_style}
              onCopy={() => copyToClipboard(branding.visual_style)}
              renderBoldText={renderBoldText}
            />
          </Animatable.View>
        )}

        {/* Content Tone */}
        {branding?.content_tone && (
          <Animatable.View animation="fadeInUp" delay={500}>
            <BrandingSection
              icon="chatbubbles"
              title={t('contentTone')}
              content={branding.content_tone}
              onCopy={() => copyToClipboard(branding.content_tone)}
              renderBoldText={renderBoldText}
            />
          </Animatable.View>
        )}

        {/* Color Palette Suggestion */}
        <Animatable.View animation="fadeInUp" delay={600}>
          <Card>
            <View style={styles.sectionHeader}>
              <Icon name="color-fill" size={24} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Recommended Color Palette
              </Text>
            </View>
            <View style={styles.colorPalette}>
              <ColorSwatch color="#6366F1" label="Primary" />
              <ColorSwatch color="#8B5CF6" label="Secondary" />
              <ColorSwatch color="#EC4899" label="Accent" />
              <ColorSwatch color="#10B981" label="Success" />
            </View>
          </Card>
        </Animatable.View>

        {/* Social Media Strategy */}
        <Animatable.View animation="fadeInUp" delay={700}>
          <Card style={[styles.strategyCard, { backgroundColor: colors.success + '20' }]}>
            <View style={styles.strategyHeader}>
              <Icon name="rocket" size={28} color={colors.success} />
              <Text style={[styles.strategyTitle, { color: colors.text }]}>
                Quick Start Guide
              </Text>
            </View>
            <View style={styles.strategySteps}>
              <StrategyStep
                number={1}
                title="Choose Your Stage Name"
                description="Pick one from the AI suggestions that resonates with you"
              />
              <StrategyStep
                number={2}
                title="Create Visual Identity"
                description="Use the recommended colors and style for your profiles"
              />
              <StrategyStep
                number={3}
                title="Craft Your Bio"
                description="Incorporate the tagline into your social media bios"
              />
              <StrategyStep
                number={4}
                title="Stay Consistent"
                description="Use the same tone across all platforms"
              />
            </View>
          </Card>
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Branding Section Component
function BrandingSection({ icon, title, content, onCopy, isList = false, renderBoldText }) {
  const { colors } = useTheme();

  const items = isList && typeof content === 'string' 
    ? content.split(',').map(item => item.trim()).filter(Boolean)
    : [];

  return (
    <Card>
      <View style={styles.sectionHeader}>
        <Icon name={icon} size={24} color={colors.primary} />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {title}
        </Text>
      </View>

      {isList && items.length > 0 ? (
        <View style={styles.listContainer}>
          {items.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => Clipboard.setStringAsync(item)}
              style={[styles.listItem, { backgroundColor: colors.surface }]}
            >
              <Icon name="checkmark-circle" size={20} color={colors.primary} />
              <Text style={[styles.listItemText, { color: colors.text }]}>
                {renderBoldText ? renderBoldText(item) : item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <Text style={[styles.contentText, { color: colors.text }]}>
          {renderBoldText ? renderBoldText(content) : content}
        </Text>
      )}

      <Button
        title="Copy All"
        onPress={onCopy}
        variant="outline"
        size="small"
        icon={<Icon name="copy-outline" size={16} color={colors.primary} />}
        style={styles.copyButton}
      />
    </Card>
  );
}

// Color Swatch Component
function ColorSwatch({ color, label }) {
  const { colors } = useTheme();

  return (
    <View style={styles.colorSwatchContainer}>
      <View style={[styles.colorSwatch, { backgroundColor: color }]} />
      <Text style={[styles.colorLabel, { color: colors.text }]}>{label}</Text>
      <Text style={[styles.colorCode, { color: colors.textSecondary }]}>{color}</Text>
    </View>
  );
}

// Strategy Step Component
function StrategyStep({ number, title, description }) {
  const { colors } = useTheme();

  return (
    <View style={styles.strategyStep}>
      <View style={[styles.stepNumber, { backgroundColor: colors.success }]}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <View style={styles.stepContent}>
        <Text style={[styles.stepTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.stepDescription, { color: colors.textSecondary }]}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: SIZES.lg, paddingBottom: SIZES.xxl },
  headerGradient: { padding: SIZES.xl, borderRadius: SIZES.radiusLg, alignItems: 'center' },
  headerTitle: { fontSize: SIZES.h2, fontWeight: '800', color: '#FFFFFF', marginTop: SIZES.md, marginBottom: SIZES.xs },
  headerSubtitle: { fontSize: SIZES.body, color: '#FFFFFF', opacity: 0.9, textAlign: 'center' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, marginBottom: SIZES.md },
  sectionTitle: { fontSize: SIZES.h4, fontWeight: '700' },
  contentText: { fontSize: SIZES.body, lineHeight: 24, marginBottom: SIZES.md },
  listContainer: { gap: SIZES.sm, marginBottom: SIZES.md },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, padding: SIZES.md, borderRadius: SIZES.radiusMd },
  listItemText: { flex: 1, fontSize: SIZES.body, fontWeight: '500' },
  copyButton: { alignSelf: 'flex-start' },
  colorPalette: { flexDirection: 'row', flexWrap: 'wrap', gap: SIZES.md },
  colorSwatchContainer: { alignItems: 'center', flex: 1, minWidth: '20%' },
  colorSwatch: { width: 60, height: 60, borderRadius: SIZES.radiusMd, marginBottom: SIZES.xs },
  colorLabel: { fontSize: SIZES.small, fontWeight: '600', marginBottom: SIZES.xs },
  colorCode: { fontSize: SIZES.tiny, fontFamily: 'monospace' },
  strategyCard: { marginTop: SIZES.lg },
  strategyHeader: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, marginBottom: SIZES.lg },
  strategyTitle: { fontSize: SIZES.h3, fontWeight: '800' },
  strategySteps: { gap: SIZES.lg },
  strategyStep: { flexDirection: 'row', gap: SIZES.md },
  stepNumber: { width: 32, height: 32, borderRadius: SIZES.radiusFull, justifyContent: 'center', alignItems: 'center' },
  stepNumberText: { fontSize: SIZES.body, fontWeight: '800', color: '#FFFFFF' },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: SIZES.body, fontWeight: '700', marginBottom: SIZES.xs },
  stepDescription: { fontSize: SIZES.small, lineHeight: 20 },
});
