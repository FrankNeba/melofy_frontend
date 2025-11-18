import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Animatable from 'react-native-animatable';
import Icon from 'react-native-vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SIZES } from '../../constants/sizes';
import { GRADIENTS } from '../../constants/colors';

import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert(t('error'), 'Please fill in all fields');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (!result.success) {
      Alert.alert(t('error'), result.error);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo & Title */}
          <Animatable.View animation="fadeInDown" delay={100} style={styles.header}>
            <LinearGradient
              colors={GRADIENTS.primary}
              style={styles.logoContainer}
            >
              <Icon name="musical-notes" size={50} color="#FFFFFF" />
            </LinearGradient>
            
            <Text style={[styles.title, { color: colors.text }]}>
              Melofy
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('login')}
            </Text>
          </Animatable.View>

          {/* Form */}
          <Animatable.View animation="fadeInUp" delay={300} style={styles.form}>
            <Input
              label={t('username')}
              value={email}
              onChangeText={setEmail}
              placeholder="Neba"
              keyboardType="email-address"
              icon="person-outline"
            />

            <Input
              label={t('password')}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
              icon="lock-closed-outline"
            />

            <Button
              title={t('login')}
              onPress={handleLogin}
              loading={loading}
              gradient
              style={styles.loginButton}
            />

            {/* Register Link */}
            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                {t('dontHaveAccount')}
              </Text>
              <Button
                title={t('register')}
                onPress={() => navigation.navigate('Register')}
                variant="outline"
                size="small"
                style={styles.registerButton}
              />
            </View>
          </Animatable.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SIZES.xxl,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: SIZES.radiusXl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.lg,
  },
  title: {
    fontSize: SIZES.h1,
    fontWeight: '800',
    marginBottom: SIZES.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: SIZES.h4,
    fontWeight: '500',
  },
  form: {
    flex: 1,
  },
  loginButton: {
    marginTop: SIZES.md,
  },
  footer: {
    marginTop: SIZES.xl,
    alignItems: 'center',
  },
  footerText: {
    fontSize: SIZES.body,
    marginBottom: SIZES.md,
  },
  registerButton: {
    width: '50%',
  },
});