// src/screens/main/UploadSongScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import * as Animatable from 'react-native-animatable';
import Icon from 'react-native-vector-icons/Ionicons';
import { Audio } from 'expo-av'; 
import * as FileSystem from 'expo-file-system/legacy'; // <--- FIX: IMPORTING LEGACY API

import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';

import { uploadSong } from '../../services/songs';
import Header from '../../components/common/Header';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- CUSTOM RECORDING OPTIONS FOR SMALLER FILE SIZE (FIXED) ---
const LOW_QUALITY_OPTIONS = {
  android: {
    extension: '.m4a',
    outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4, 
    audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,    
    sampleRate: 16000, 
    numberOfChannels: 1, // Mono
    bitRate: 32000, 
  },
  ios: {
    extension: '.m4a',
    audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_LOW,      
    sampleRate: 16000, 
    numberOfChannels: 1, // Mono
    bitRate: 32000, 
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  web: {
    mimeType: 'audio/webm',
    bitsPerSecond: 32000,
  },
};
// -----------------------------------------------------


export default function UploadSongScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();

  const [title, setTitle] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [lyrics, setLyrics] = useState('');
  const [uploading, setUploading] = useState(false);

  // Recording states
  const [recording, setRecording] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);

  // Request microphone permission
  async function requestPermission() {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('error'), t('microphonePermissionRequired'));
      return false;
    }
    return true;
  }

  // Start recording
  async function startRecording() {
    if (!(await requestPermission())) return;

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        LOW_QUALITY_OPTIONS
      );
      
      setRecording(recording);
      setIsRecording(true);
      setRecordingDuration(0);

      // Update duration every second
      const interval = setInterval(() => {
        recording.getStatusAsync().then(({ durationMillis }) => {
          setRecordingDuration(Math.floor(durationMillis / 1000));
        });
      }, 1000);

      recording.setOnRecordingStatusUpdate((status) => {
        if (status.isDoneRecording) clearInterval(interval);
      });
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert(t('error'), 'Failed to start recording');
    }
  }

  // Stop recording and set as audioFile
  async function stopRecording() {
    if (!recording) return;

    setIsRecording(false);
    await recording.stopAndUnloadAsync();
    await Audio.setAudioModeAsync({ allowsRecordingIOS: false });

    const uri = recording.getURI();
    
    // Use FileSystem to get accurate size
    let actualSize = null;
    try {
      // Line 130 now correctly calls getInfoAsync from the legacy import
      const fileInfo = await FileSystem.getInfoAsync(uri); 
      if (fileInfo.exists) {
        actualSize = fileInfo.size;
      }
    } catch (e) {
      console.error("Could not get file size:", e);
    }
    
    const recordedFile = {
      uri,
      name: `recording_${Date.now()}.m4a`,
      type: 'audio/m4a',
      size: actualSize, // Use the actual size in bytes
      mimeType: 'audio/m4a',
    };

    setAudioFile(recordedFile);
    setRecording(null);
  }

  // Pick from device
  const pickAudio = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        setAudioFile(result.assets[0]);
      }
    } catch (error) {
      Alert.alert(t('error'), 'Failed to pick audio file');
    }
  };

  const handleUpload = async () => {
    if (!title.trim()) {
      Alert.alert(t('error'), 'Please enter a song title');
      return;
    }
    if (!audioFile) {
      Alert.alert(t('error'), 'Please record or select an audio file');
      return;
    }

    const user = await AsyncStorage.getItem('user');
    const userJson = JSON.parse(user);

    try {
      setUploading(true);

      const songData = {
        title: title.trim(),
        audioFile: audioFile,
        lyricsText: lyrics.trim(),
        language: language === 'fr' ? 'french' : 'english',
        user: userJson.id,
      };

      await uploadSong(songData);

      Alert.alert(t('success'), t('uploadSuccess'), [
        { text: 'OK', onPress: () => navigation.navigate('Dashboard') },
      ]);
    } catch (error) {
      Alert.alert(t('error'), error.message || t('uploadError'));
    } finally {
      setUploading(false);
    }
  };

  // Format seconds → MM:SS
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  // Helper function to format size display
  const formatFileSize = (bytes) => {
    if (bytes === null) return null;
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('uploadSong')} showBack />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animatable.View animation="fadeInUp" delay={100}>
          <Input
            label={t('songTitle')}
            value={title}
            onChangeText={setTitle}
            placeholder="My New Track"
            icon="musical-note-outline"
          />
        </Animatable.View>

        {/* RECORD BUTTON */}
        <Animatable.View animation="fadeInUp" delay={200}>
          <Text style={[styles.label, { color: colors.text }]}>{t('recordAudio')}</Text>
          <Card>
            <View style={styles.recordCard}>
              {isRecording ? (
                <TouchableOpacity onPress={stopRecording} style={styles.recordingBtn}>
                  <Icon name="stop-circle" size={80} color={colors.error || '#ff4444'} />
                  <Text style={[styles.recordingText, { color: colors.error }]}>
                    {formatDuration(recordingDuration)}
                  </Text>
                  <Text style={[styles.tapToStop, { color: colors.textSecondary }]}>
                    Tap to stop recording
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={startRecording} style={styles.recordBtn}>
                  <Icon name="mic-circle" size={80} color={colors.primary} />
                  <Text style={[styles.recordText, { color: colors.text }]}>
                    Tap to start recording
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </Card>
        </Animatable.View>

        {/* OR PICK FILE */}
        <Animatable.View animation="fadeInUp" delay={300}>
          <Text style={[styles.orText, { color: colors.textSecondary }]}>OR</Text>
          <Card onPress={pickAudio}>
            <View style={styles.uploadCard}>
              <Icon
                name={audioFile ? 'checkmark-circle' : 'cloud-upload-outline'}
                size={40}
                color={audioFile ? colors.success : colors.primary}
              />
              <Text style={[styles.uploadText, { color: colors.text }]}>
                {audioFile ? audioFile.name : 'Tap to select from device'}
              </Text>
              {audioFile && audioFile.size !== null && (
                <Text style={[styles.fileSize, { color: colors.textSecondary }]}>
                  {formatFileSize(audioFile.size)}
                </Text>
              )}
            </View>
          </Card>
        </Animatable.View>

        <Animatable.View animation="fadeInUp" delay={400}>
          <Input
            label={t('enterLyrics')}
            value={lyrics}
            onChangeText={setLyrics}
            placeholder="Enter your lyrics here..."
            multiline
            numberOfLines={8}
          />
        </Animatable.View>

        <Animatable.View animation="fadeInUp" delay={500}>
          <Button
            title={uploading ? t('uploading') : t('upload')}
            onPress={handleUpload}
            loading={uploading}
            gradient
            icon={<Icon name="cloud-upload" size={20} color="#FFFFFF" />}
            size="large"
          />
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.xxl,
  },
  label: {
    fontSize: SIZES.body,
    fontWeight: '600',
    marginBottom: SIZES.sm,
  },
  orText: {
    textAlign: 'center',
    marginVertical: SIZES.lg,
    fontSize: SIZES.body,
    fontWeight: 'bold',
  },
  recordCard: {
    alignItems: 'center',
    paddingVertical: SIZES.xl,
  },
  recordBtn: {
    alignItems: 'center',
  },
  recordingBtn: {
    alignItems: 'center',
  },
  recordingText: {
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: SIZES.md,
  },
  recordText: {
    fontSize: SIZES.body,
    fontWeight: '600',
    marginTop: SIZES.md,
    textAlign: 'center',
  },
  tapToStop: {
    marginTop: SIZES.sm,
    fontSize: SIZES.small,
  },
  uploadCard: {
    alignItems: 'center',
    paddingVertical: SIZES.xl,
  },
  uploadText: {
    fontSize: SIZES.body,
    fontWeight: '600',
    marginTop: SIZES.md,
    textAlign: 'center',
  },
  fileSize: {
    fontSize: SIZES.small,
    marginTop: SIZES.xs,
  },
});