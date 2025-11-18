/**
 * AI Feedback Screen - Interactive chat-like AI feedback interface
 * Consumes: POST /api/song-feedback/<song_id>/
 */
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';

import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';

import { getSongFeedback } from '../../services/songs';
import Header from '../../components/common/Header';
import Loading from '../../components/common/Loading';

export default function AIFeedbackScreen({ route }) {
  const { song } = route.params;
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const flatListRef = useRef(null);

  const suggestions = [
    t('improveChorus'),
    t('improveLyrics'),
    t('getHashtags'),
  ];

  useEffect(() => {
    loadInitialFeedback();
  }, []);

  const loadInitialFeedback = async () => {
    try {
      console.log('Loading initial feedback for song ID:', song.id);
      const response = await getSongFeedback(song.id);

      if (response.length > 0 || response.AI_feedback_summary) {
        // Handle response as array or single object with AI_feedback_summary
        const responseData = Array.isArray(response) ? response : [{ ai_response: response.AI_feedback_summary }];

        const initialMessages = responseData
          .filter(res => res.ai_response) // Only take responses that have text
          .map((res, index) => ({
            id: Date.now().toString() + index,
            text: res.ai_response,
            isUser: false,
            timestamp: new Date(),
          }));
          
        setMessages(initialMessages);
      }
    } catch (error) {
      console.error('Error loading feedback:', error);
    } finally {
      setInitialLoading(false);
    }
  };

  const sendMessage = async (text) => {
    console.log('Send message called with text:', text);
    // FIX: Safely check for empty input. 
    // (text || '') ensures .trim() is called on a string, not undefined.
    if (!((text || '').trim()) && !inputText.trim()) return;

    const messageText = text || inputText;
    const userMessage = {
      id: Date.now().toString(),
      text: messageText,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      const response = await getSongFeedback(song.id, messageText);
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        text: response.ai_response,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending feedback:', error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I couldn\'t process that request. Please try again.',
        isUser: false,
        isError: true,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <Loading fullScreen message={t('aiThinking')} />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('aiFeedback')} showBack />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={90}
      >
        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
          showsVerticalScrollIndicator={false}
        />

        {/* Suggestions */}
        {/* Changed logic to show suggestions only when there are no user messages yet */}
        {messages.filter(m => !m.isUser).length === messages.length && messages.length > 0 && !loading && (
          <View style={styles.suggestionsContainer}>
            {suggestions.map((suggestion, index) => (
              <Animatable.View
                key={index}
                animation="fadeInUp"
                delay={index * 100}
              >
                <TouchableOpacity
                  style={[styles.suggestionChip, { backgroundColor: colors.surface }]}
                  onPress={() => sendMessage(suggestion)}
                >
                  <Text style={[styles.suggestionText, { color: colors.primary }]}>
                    {suggestion}
                  </Text>
                </TouchableOpacity>
              </Animatable.View>
            ))}
          </View>
        )}

        {/* Loading Indicator */}
        {loading && (
          <View style={styles.loadingContainer}>
            <Animatable.View
              animation="pulse"
              iterationCount="infinite"
              style={[styles.loadingBubble, { backgroundColor: colors.surface }]}
            >
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                {t('aiThinking')}
              </Text>
            </Animatable.View>
          </View>
        )}

        {/* Input Bar */}
        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder={t('askAI')}
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { color: colors.text, backgroundColor: colors.surface }]}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            onPress={() => sendMessage()}
            disabled={!inputText.trim() || loading}
            style={[
              styles.sendButton,
              { backgroundColor: inputText.trim() ? colors.primary : colors.border },
            ]}
          >
            <Icon name="send" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// -------------------------
// MessageBubble with bold support
// -------------------------
function MessageBubble({ message }) {
  const { colors } = useTheme();

  // Split text into bold (**text**) vs normal
  const parseBoldText = (text) => {
    // Ensure text is a string before splitting
    const textString = String(text); 
    const parts = textString.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <Text key={index} style={{ fontWeight: 'bold', color: colors.text }}>
            {part.slice(2, -2)}
          </Text>
        );
      }
      return (
        <Text key={index} style={{ color: message.isUser ? '#fff' : colors.text }}>
          {part}
        </Text>
      );
    });
  };

  return (
    <Animatable.View
      animation="fadeInUp"
      style={[
        styles.messageBubble,
        message.isUser ? styles.userBubble : styles.aiBubble,
      ]}
    >
      <View
        style={[
          styles.bubbleContent,
          {
            backgroundColor: message.isUser ? colors.primary : colors.surface,
            alignSelf: message.isUser ? 'flex-end' : 'flex-start',
          },
        ]}
      >
        {!message.isUser && (
          <Icon
            name="sparkles"
            size={16}
            color={colors.primary}
            style={styles.aiIcon}
          />
        )}
        <Text style={styles.messageText}>
          {message.isUser? parseBoldText(message.text):  parseBoldText(message.text.message)}
        </Text>
      </View>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  messagesList: { paddingHorizontal: SIZES.lg, paddingVertical: SIZES.md },
  messageBubble: { marginBottom: SIZES.md, maxWidth: '80%' },
  userBubble: { alignSelf: 'flex-end' },
  aiBubble: { alignSelf: 'flex-start' },
  bubbleContent: { padding: SIZES.md, borderRadius: SIZES.radiusLg },
  aiIcon: { marginBottom: SIZES.xs },
  messageText: { fontSize: SIZES.body, lineHeight: 22 },
  suggestionsContainer: {
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.sm,
  },
  suggestionChip: {
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radiusFull,
  },
  suggestionText: { fontSize: SIZES.small, fontWeight: '600' },
  loadingContainer: { paddingHorizontal: SIZES.lg, paddingBottom: SIZES.md },
  loadingBubble: { alignSelf: 'flex-start', padding: SIZES.md, borderRadius: SIZES.radiusLg },
  loadingText: { fontSize: SIZES.body, fontStyle: 'italic' },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: SIZES.lg, paddingVertical: SIZES.md, borderTopWidth: 1, gap: SIZES.sm },
  input: { flex: 1, paddingHorizontal: SIZES.md, paddingVertical: SIZES.sm, borderRadius: SIZES.radiusLg, fontSize: SIZES.body, maxHeight: 100 },
  sendButton: { width: 44, height: 44, borderRadius: SIZES.radiusFull, justifyContent: 'center', alignItems: 'center' },
});