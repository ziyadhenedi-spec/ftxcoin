// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 924 (app/login.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../src/store/authStore';
import { useSettingsStore } from '../src/store/settingsStore';
import { useLanguageStore } from '../src/store/languageStore';
const logoImage = require('../assets/images/logo.png');

export default function LoginScreen() {
  const router = useRouter(),
    { login: login, adminLogin: adminLogin } = useAuthStore(),
    { settings: settings } = useSettingsStore(),
    { t: translate } = useLanguageStore(),
    [item, setItem] = useState(''),
    [item2, setItem2] = useState(''),
    [flag1, setFlag1] = useState(false),
    [flag2, setFlag2] = useState(false),
    [text1, setText1] = useState(''),
    [flag3, setFlag3] = useState(false),
    [modal1Visible, setModal1Visible] = useState(false),
    [mode, setMode] = useState('');
  useEffect(() => {
    (async () => {
      try {
        const e = await AsyncStorage.getItem('saved_email'),
          t = await AsyncStorage.getItem('saved_password');
        e && t && (setItem(e), setItem2(t), setFlag3(true));
      } catch (e) {
        console.error('Error loading saved credentials', e);
      }
    })();
  }, []);
  return (
    <KeyboardAvoidingView style={styles.container} behavior="height">
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Image source={logoImage} style={styles.logoImage} resizeMode="contain" />
          <Text style={styles.subtitle}>Welcome back!</Text>
        </View>
        <View style={styles.form}>
          {text1 ? <Text style={styles.errorText}>{text1}</Text> : null}
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#666"
              value={item}
              onChangeText={setItem}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#666"
              value={item2}
              onChangeText={setItem2}
              secureTextEntry={!flag2}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => setFlag2(!flag2)}>
              <Ionicons name={flag2 ? 'eye-off-outline' : 'eye-outline'} size={20} color="#666" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setFlag3(!flag3)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={flag3 ? 'checkmark-square' : 'square-outline'}
              size={22}
              color={flag3 ? '#00A3FF' : '#666'}
            />
            <Text style={[styles.checkboxLabel, flag3 && { color: '#00A3FF' }]}>
              {translate('remember_me')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, flag1 && styles.buttonDisabled]}
            onPress={async () => {
              if ((setText1(''), item && item2)) {
                setFlag1(true);
                try {
                  flag3
                    ? (await AsyncStorage.setItem('saved_email', item.trim()),
                      await AsyncStorage.setItem('saved_password', item2.trim()))
                    : (await AsyncStorage.removeItem('saved_email'),
                      await AsyncStorage.removeItem('saved_password'));
                  const t = await login(item.trim().toLowerCase(), item2.trim(), flag3);
                  t?.is_admin ? router.replace('/admin') : router.replace('/(tabs)');
                } catch (e) {
                  setText1(translate('invalid_credentials'));
                } finally {
                  setFlag1(false);
                }
              } else setText1(translate('fill_all_fields'));
            }}
            disabled={flag1}
          >
            <Text style={styles.buttonText}>{flag1 ? 'Loading...' : 'Login'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.linkButton} onPress={() => router.push('/register')}>
            <Text style={styles.linkText}>
              {"Don't have an account? "}
              <Text style={styles.linkTextBold}>Register</Text>
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.downloadButton} onPress={() => setModal1Visible(true)}>
            <Ionicons
              name="download-outline"
              size={20}
              color="#00A3FF"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.downloadButtonText}>Download App</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <Modal visible={modal1Visible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add to Home Screen</Text>
              <TouchableOpacity onPress={() => setModal1Visible(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>
            {'Safari' === mode ? (
              <>
                <Text style={styles.modalSubtitle}>For iOS Safari:</Text>
                <View style={styles.instructionStep}>
                  <Ionicons name="share-outline" size={24} color="#00A3FF" />
                  <Text style={styles.instructionText}>1. Tap the Share button</Text>
                </View>
                <View style={styles.instructionStep}>
                  <Ionicons name="add-outline" size={24} color="#00A3FF" />
                  <Text style={styles.instructionText}>2. Select "Add to Home Screen"</Text>
                </View>
                <View style={styles.instructionStep}>
                  <Ionicons name="checkmark-circle-outline" size={24} color="#00A3FF" />
                  <Text style={styles.instructionText}>3. Tap "Add" to confirm</Text>
                </View>
                <Text style={{ color: '#888', fontSize: 12, marginTop: 12, textAlign: 'center' }}>
                  FTXcoin will appear on your home screen like a native app
                </Text>
              </>
            ) : 'Chrome' === mode ? (
              <>
                <Text style={styles.modalSubtitle}>For Chrome:</Text>
                <View style={styles.instructionStep}>
                  <Ionicons name="ellipsis-vertical-outline" size={24} color="#00A3FF" />
                  <Text style={styles.instructionText}>1. Tap the 3-dot menu (⋮)</Text>
                </View>
                <View style={styles.instructionStep}>
                  <Ionicons name="add-outline" size={24} color="#00A3FF" />
                  <Text style={styles.instructionText}>2. Tap "Add to Home screen"</Text>
                </View>
                <View style={styles.instructionStep}>
                  <Ionicons name="checkmark-circle-outline" size={24} color="#00A3FF" />
                  <Text style={styles.instructionText}>3. Confirm to add</Text>
                </View>
                <Text style={{ color: '#888', fontSize: 12, marginTop: 12, textAlign: 'center' }}>
                  FTXcoin will appear on your home screen like a native app
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.modalSubtitle}>How to add FTXcoin to your home screen:</Text>
                <View style={styles.instructionStep}>
                  <Ionicons name="menu-outline" size={24} color="#00A3FF" />
                  <Text style={styles.instructionText}>1. Open your browser menu</Text>
                </View>
                <View style={styles.instructionStep}>
                  <Ionicons name="download-outline" size={24} color="#00A3FF" />
                  <Text style={styles.instructionText}>
                    2. Select "Add to Home screen" or "Install app"
                  </Text>
                </View>
                <View style={styles.instructionStep}>
                  <Ionicons name="checkmark-circle-outline" size={24} color="#00A3FF" />
                  <Text style={styles.instructionText}>3. Confirm to add</Text>
                </View>
                <Text style={{ color: '#888', fontSize: 12, marginTop: 12, textAlign: 'center' }}>
                  FTXcoin will appear on your home screen like a native app
                </Text>
              </>
            )}
            <TouchableOpacity
              style={[styles.modalButton, { marginTop: 20 }]}
              onPress={() => setModal1Visible(false)}
            >
              <Text style={styles.modalButtonText}>Got it!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1421' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 48 },
  logoImage: { width: 300, height: 150, marginBottom: 32 },
  mainLogo: { width: 380, height: 220, marginBottom: 8 },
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
  checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
  checkboxLabel: { color: '#888', marginLeft: 8, fontSize: 14 },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 12,
  },
  downloadButtonText: { color: '#00A3FF', fontSize: 14, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#1A2332',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  modalSubtitle: { color: '#888', marginBottom: 16, fontSize: 14 },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1421',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  instructionText: { color: '#FFF', fontSize: 14, marginLeft: 12, flex: 1 },
  modalButton: {
    backgroundColor: '#00A3FF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  platformButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1421',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#2A3A4A',
  },
  platformButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});
