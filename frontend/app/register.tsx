// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 925 (app/register.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../src/store/authStore';
import { useSettingsStore } from '../src/store/settingsStore';
import { useLanguageStore } from '../src/store/languageStore';
const logoImage = require('../assets/images/logo.png');

export default function RegisterScreen() {
  const router = useRouter(),
    { register: register, sendCode: sendCode } = useAuthStore(),
    { settings: settings } = useSettingsStore(),
    { t: translate } = useLanguageStore(),
    { ref: k } = useLocalSearchParams(),
    [input1, setInput1] = useState(''),
    [input2, setInput2] = useState(''),
    [input3, setInput3] = useState(''),
    [input4, setInput4] = useState(''),
    [input5, setInput5] = useState(''),
    [text1, setText1] = useState('');
  React.useEffect(() => {
    k && setInput5(k);
  }, [k]);
  const [flag1, setFlag1] = useState(false),
    [flag2, setFlag2] = useState(false),
    [flag3, setFlag3] = useState(false),
    [text2, setText2] = useState(''),
    [text3, setText3] = useState('');
  return (
    <KeyboardAvoidingView style={styles.container} behavior="height">
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.header}>
          <Image source={logoImage} style={styles.mainLogo} resizeMode="contain" />
          <Text style={styles.subtitle}>Create your account</Text>
        </View>
        <View style={styles.form}>
          {text2 ? <Text style={styles.errorText}>{text2}</Text> : null}
          {text3 ? <Text style={[styles.errorText, { color: '#4CAF50' }]}>{text3}</Text> : null}
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email *"
              placeholderTextColor="#666"
              value={input1}
              onChangeText={setInput1}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
          <View style={styles.inputContainer}>
            <Ionicons name="call-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder={translate('phone_placeholder')}
              placeholderTextColor="#666"
              value={input4}
              onChangeText={setInput4}
              keyboardType="phone-pad"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder={translate('password_placeholder')}
              placeholderTextColor="#666"
              value={input2}
              onChangeText={setInput2}
              secureTextEntry={!flag3}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => setFlag3(!flag3)}>
              <Ionicons name={flag3 ? 'eye-off-outline' : 'eye-outline'} size={20} color="#666" />
            </TouchableOpacity>
          </View>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder={translate('confirm_password_placeholder')}
              placeholderTextColor="#666"
              value={input3}
              onChangeText={setInput3}
              secureTextEntry={!flag3}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          <View style={styles.inputContainer}>
            <Ionicons name="gift-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder={translate('referral_placeholder')}
              placeholderTextColor="#666"
              value={input5}
              onChangeText={setInput5}
              autoCapitalize="characters"
            />
          </View>
          <TouchableOpacity
            style={[styles.button, flag1 && styles.buttonDisabled]}
            onPress={async () => {
              if ((setText2(''), input1 && input2 && input3))
                if (input2 === input3)
                  if (input2.length < 6) setText2(translate('pass_length'));
                  else {
                    setFlag1(true);
                    try {
                      await register(
                        input1.trim().toLowerCase(),
                        input2.trim(),
                        '000000',
                        input4 || undefined,
                        input5 || undefined,
                      );
                      router.replace('/(tabs)');
                    } catch (e) {
                      setText2(translate('register_failed'));
                    } finally {
                      setFlag1(false);
                    }
                  }
                else setText2(translate('pass_not_match'));
              else setText2(translate('fill_all_fields'));
            }}
            disabled={flag1}
          >
            <Text style={styles.buttonText}>
              {flag1 ? 'Creating...' : translate('register_btn')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.linkButton} onPress={() => router.push('/login')}>
            <Text style={styles.linkText}>
              {'Already have an account? '}
              <Text style={styles.linkTextBold}>Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1421' },
  scrollContent: { flexGrow: 1, padding: 24 },
  backButton: { marginTop: 48, marginBottom: 24 },
  header: { alignItems: 'center', marginBottom: 48 },
  logo: { fontSize: 48, fontWeight: 'bold', color: '#00A3FF', marginBottom: 8 },
  mainLogo: { width: 200, height: 100, marginBottom: 16 },
  subtitle: { fontSize: 18, color: '#888' },
  form: { gap: 16 },
  errorText: { color: '#FF5252', textAlign: 'center', marginBottom: 8, fontSize: 14 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: '#2A3A4A',
  },
  codeContainer: { flexDirection: 'row', alignItems: 'center', height: 56 },
  sendCodeBtn: {
    backgroundColor: '#1A2332',
    height: 56,
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00A3FF',
  },
  sendCodeText: { color: '#00A3FF', fontWeight: 'bold' },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, color: '#FFF', fontSize: 16 },
  button: {
    backgroundColor: '#00A3FF',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  linkButton: { alignItems: 'center', marginTop: 24 },
  linkText: { color: '#888', fontSize: 14 },
  linkTextBold: { color: '#00A3FF', fontWeight: 'bold' },
});
