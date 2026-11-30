import { Feather } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ComponentRef } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiError } from '../api';
import { useAuth } from '../auth';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { APP_NICHE, COLORS, FONT, NICHES } from '../theme';

type Errors = { email?: string; password?: string; form?: string };

export default function Login() {
  const { signIn } = useAuth();
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const theme = NICHES[APP_NICHE];

  const submit = async () => {
    if (loading) return;
    const next: Errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    if (next.email || next.password) return;

    Keyboard.dismiss();
    setLoading(true);
    try {
      await signIn(email.trim().toLowerCase(), password, APP_NICHE);
    } catch (e) {
      const field = e instanceof ApiError ? e.field : undefined;
      setErrors({ [field ?? 'form']: e instanceof Error ? e.message : 'Could not log in.' });
      setLoading(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.primary }]}>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={styles.screen} behavior="padding">
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" bounces={false}>
          <View style={[styles.hero, { paddingTop: insets.top + 20 }]}>
            <View style={styles.brand}>
              <View style={styles.logoBox}>
                <Image source={require('../../assets/brand/mark.png')} style={styles.logo} resizeMode="contain" />
              </View>
              <Text style={styles.brandName}>PageEngine</Text>
            </View>
            <Text style={styles.headline} accessibilityRole="header">
              {theme.headline}
            </Text>
            <Text style={styles.sub}>{theme.sub}</Text>
          </View>

          <View style={[styles.sheet, { paddingBottom: insets.bottom + 24 }]}>
            <Text style={styles.title}>{theme.label} login</Text>

            {!!errors.form && (
              <View style={styles.alert} accessibilityRole="alert">
                <Feather name="alert-circle" size={18} color={COLORS.danger} />
                <Text style={styles.alertText}>{errors.form}</Text>
              </View>
            )}

            <Field
              label="Email"
              icon="mail"
              color={theme.primary}
              placeholder="you@gmail.com"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <Field
              ref={passwordRef}
              label="Password"
              icon="lock"
              color={theme.primary}
              placeholder="Your password"
              value={password}
              onChangeText={setPassword}
              error={errors.password}
              password
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
            />

            <Pressable style={styles.forgot} accessibilityRole="link" onPress={() => Linking.openURL('https://pageengine.in/forgot-password')}>
              <Text style={[styles.link, { color: theme.primary }]}>Forgot password?</Text>
            </Pressable>

            <Button title="Log in" color={theme.accent} onPress={submit} loading={loading} />

            <Pressable style={styles.signup} accessibilityRole="link" onPress={() => Linking.openURL(theme.signup)}>
              <Text style={styles.signupText}>
                New here? <Text style={[styles.link, { color: theme.primary }]}>Create a free account</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1 },
  hero: { paddingHorizontal: 24, paddingBottom: 28 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  logoBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 30, height: 30 },
  brandName: { fontFamily: FONT.extrabold, fontSize: 20, color: '#FFFFFF' },
  headline: { fontFamily: FONT.extrabold, fontSize: 28, lineHeight: 36, color: '#FFFFFF', letterSpacing: -0.5 },
  sub: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 22, color: '#E7E9F5', marginTop: 8 },
  sheet: {
    flexGrow: 1,
    gap: 16,
    paddingHorizontal: 24,
    paddingTop: 20,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  title: { fontFamily: FONT.extrabold, fontSize: 22, color: COLORS.ink, marginTop: 4 },
  alert: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 12, backgroundColor: COLORS.dangerSoft },
  alertText: { flex: 1, fontFamily: FONT.semibold, fontSize: 14, lineHeight: 20, color: COLORS.danger },
  forgot: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center', marginTop: -8 },
  link: { fontFamily: FONT.bold, fontSize: 14 },
  signup: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  signupText: { fontFamily: FONT.regular, fontSize: 14, color: COLORS.muted },
});
