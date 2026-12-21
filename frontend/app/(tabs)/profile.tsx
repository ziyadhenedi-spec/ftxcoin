// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 900 (app/(tabs)/profile.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import { useAuthStore } from '../../src/store/authStore';
import { useSettingsStore } from '../../src/store/settingsStore';
import { useLanguageStore } from '../../src/store/languageStore';
import { authAPI } from '../../src/services/api';

export default function ProfileScreen() {
  const router = useRouter(),
    { user: user, logout: logout, loadUser: loadUser } = useAuthStore(),
    { settings: settings } = useSettingsStore(),
    { t: translate, setLanguage: setLanguage, language: language } = useLanguageStore(),
    [referralTree, setReferralTree] = useState({ l1: [], l2: 0, l3: 0, l4_plus: 0, total_team: 0 }),
    [refreshing, setRefreshing] = useState(false),
    [modal1Visible, setModal1Visible] = useState(false),
    [flag1, setFlag1] = useState(1),
    [form1, setForm1] = useState({ visible: false, title: '', message: '' }),
    [input1, setInput1] = useState(''),
    [input2, setInput2] = useState(''),
    [input3, setInput3] = useState(''),
    [input4, setInput4] = useState(''),
    [flag2, setFlag2] = useState(0),
    [flag3, setFlag3] = useState(false);
  useEffect(() => {
    let e;
    flag2 > 0 &&
      (e = setInterval(() => {
        setFlag2((e) => e - 1);
      }, 1e3));
    return () => clearInterval(e);
  }, [flag2]);
  const handler1 = (e, t) => {
      setForm1({ visible: true, title: e, message: t });
    },
    handler2 = async (e = false) => {
      e || setRefreshing(true);
      try {
        await Promise.all([loadUser(), loadReferralTree()]);
      } catch (e) {
        console.error('Error in refresh:', e);
      } finally {
        e || setRefreshing(false);
      }
    };
  useEffect(() => {
    handler2(true);
  }, []);
  const loadReferralTree = async () => {
      try {
        const e = await authAPI.getReferralTree();
        setReferralTree(e.data);
      } catch (e) {
        console.error('Error fetching referral tree:', e);
      }
    },
    handler3 = async () => {
      await handler2(false);
    },
    handler4 = async () => {
      const e = user?.user_id || user?.referral_code;
      if (e)
        try {
          const t = `https://ftxcoin.pages.dev/register?ref=${e}`;
          await Share.share({
            message: `Join ${settings.app_name}!\n\nRegister now and join my trading network:\n${t}\n\nInvite Code: ${e}`,
            url: t,
          });
        } catch (e) {
          console.error('Share error:', e);
        }
    },
    [modal2Visible, setModal2Visible] = useState(false),
    [modal3Visible, setModal3Visible] = useState(false),
    [modal4Visible, setModal4Visible] = useState(false),
    [modal5Visible, setModal5Visible] = useState(false),
    [modal6Visible, setModal6Visible] = useState(false),
    [form2, setForm2] = useState({
      firstName: '',
      lastName: '',
      residence: '',
      dob: '',
      idNumber: '',
    }),
    [form3, setForm3] = useState({ idPhoto: '', selfiePhoto: '' }),
    [flag4, setFlag4] = useState(false),
    handler5 = async (e) => {
      const t = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.3,
        base64: true,
        exif: false,
      });
      !t.canceled &&
        t.assets[0].base64 &&
        setForm3((l) => Object.assign({}, l, { [e]: t.assets[0].base64 }));
    },
    Te = [
      {
        icon: 'time-outline',
        label: translate('account_logs'),
        onPress: () => Alert.alert(translate('account_logs'), 'No suspicious login activities.'),
      },
      {
        icon: 'people-outline',
        label: translate('my_team'),
        onPress: () => setModal1Visible(true),
      },
      { icon: 'share-social-outline', label: translate('share_app'), onPress: handler4 },
      {
        icon: 'help-circle-outline',
        label: translate('help_center'),
        onPress: () =>
          Linking.openURL(
            'https://signal.me/#eu/ZDsYtlus-lOa3G6020VC6_QZ8N942l_MlY-2bkbpf_-1kAYd7lRIUZMcpYHadx_B',
          ),
      },
      {
        icon: 'settings-outline',
        label: translate('settings'),
        onPress: () => setModal6Visible(true),
      },
      {
        icon: 'shield-checkmark-outline',
        label: translate('security_center'),
        onPress: () => setModal5Visible(true),
      },
    ],
    handler6 = (e, t, l) =>
      e
        ? { label: translate('verified'), color: '#00A3FF', icon: 'checkmark-circle' }
        : t
          ? { label: translate('pending_verif'), color: '#FFD700', icon: 'time' }
          : l
            ? { label: translate('rejection_verif'), color: '#FF5252', icon: 'alert-circle' }
            : { label: translate('not_verified'), color: '#FF5252', icon: 'close-circle' };
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handler3} tintColor="#00A3FF" />
        }
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{translate('user_center')}</Text>
          <TouchableOpacity
            onPress={async () => {
              await logout();
              router.replace('/login');
            }}
          >
            <Ionicons name="log-out-outline" size={24} color="#FF5252" />
          </TouchableOpacity>
        </View>
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color="#FFF" />
            </View>
            {user?.vip_level > 0 &&
              ((e) => {
                if (0 === e) return null;
                return (
                  <View
                    style={[
                      styles.vipBadge,
                      {
                        backgroundColor: ['#CD7F32', '#C0C0C0', '#FFD700', '#E5E4E2', '#B9F2FF'][
                          e - 1
                        ],
                      },
                    ]}
                  >
                    <Text style={styles.vipText}>VIP{e}</Text>
                  </View>
                );
              })(user.vip_level)}
          </View>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.idContainer}>
            <Text style={styles.idLabel}>{translate('profile_id')}:</Text>
            <Text style={styles.idValue}>{user?.user_id || user?.id || '...'}</Text>
            <TouchableOpacity
              onPress={async () => {
                const e = user?.user_id || user?.id;
                e &&
                  (await Clipboard.setStringAsync(String(e)),
                  handler1('Success', 'Profile ID copied to clipboard'));
              }}
            >
              <Ionicons name="copy-outline" size={20} color="#00A3FF" />
            </TouchableOpacity>
          </View>
          <View style={styles.referralStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user?.referral_count || 0}</Text>
              <Text style={styles.statLabel}>{translate('referrals')}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>VIP{user?.vip_level || 0}</Text>
              <Text style={styles.statLabel}>{translate('level')}</Text>
            </View>
          </View>
        </View>
        {user?.kyc_rejection_reason &&
          !user?.youth_cert &&
          !user?.advanced_cert &&
          !user.youth_cert_pending && (
            <View style={styles.rejectionNotice}>
              <Ionicons name="alert-circle" size={20} color="#FF5252" />
              <View style={{ flex: 1 }}>
                <Text style={styles.rejectionTitle}>{translate('kyc_reason')}</Text>
                <Text style={styles.rejectionText}>{user.kyc_rejection_reason}</Text>
              </View>
            </View>
          )}
        <View style={styles.certifications}>
          <TouchableOpacity
            style={styles.certItem}
            onPress={() => {
              user?.youth_cert
                ? handler1(
                    translate('verified') || 'Verified',
                    translate('already_verified') ||
                      'You have already completed Basic Verification.',
                  )
                : user?.youth_cert_pending
                  ? handler1(
                      translate('pending_approval') || 'Pending',
                      translate('under_review') || 'Your verification is currently under review.',
                    )
                  : setModal2Visible(true);
            }}
          >
            <View style={styles.certIcon}>
              <Ionicons
                name={
                  handler6(
                    user?.youth_cert || false,
                    user?.youth_cert_pending,
                    user?.kyc_rejection_reason,
                  ).icon
                }
                size={24}
                color={
                  handler6(
                    user?.youth_cert || false,
                    user?.youth_cert_pending,
                    user?.kyc_rejection_reason,
                  ).color
                }
              />
            </View>
            <View style={styles.certInfo}>
              <Text style={styles.certLabel}>{translate('basic_verif')}</Text>
              <Text
                style={[
                  styles.certStatus,
                  {
                    color: handler6(
                      user?.youth_cert || false,
                      user?.youth_cert_pending,
                      user?.kyc_rejection_reason,
                    ).color,
                  },
                ]}
              >
                {
                  handler6(
                    user?.youth_cert || false,
                    user?.youth_cert_pending,
                    user?.kyc_rejection_reason,
                  ).label
                }
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.certItem}
            onPress={() => {
              user?.advanced_cert
                ? handler1(
                    translate('verified') || 'Verified',
                    translate('already_verified') ||
                      'You have already completed Advanced Verification.',
                  )
                : user?.advanced_cert_pending
                  ? handler1(
                      translate('pending_approval') || 'Pending',
                      translate('under_review') || 'Your verification is currently under review.',
                    )
                  : setModal3Visible(true);
            }}
          >
            <View style={styles.certIcon}>
              <Ionicons
                name={
                  handler6(
                    user?.advanced_cert || false,
                    user?.advanced_cert_pending,
                    user?.kyc_rejection_reason,
                  ).icon
                }
                size={24}
                color={
                  handler6(
                    user?.advanced_cert || false,
                    user?.advanced_cert_pending,
                    user?.kyc_rejection_reason,
                  ).color
                }
              />
            </View>
            <View style={styles.certInfo}>
              <Text style={styles.certLabel}>{translate('adv_verif')}</Text>
              <Text
                style={[
                  styles.certStatus,
                  {
                    color: handler6(
                      user?.advanced_cert || false,
                      user?.advanced_cert_pending,
                      user?.kyc_rejection_reason,
                    ).color,
                  },
                ]}
              >
                {
                  handler6(
                    user?.advanced_cert || false,
                    user?.advanced_cert_pending,
                    user?.kyc_rejection_reason,
                  ).label
                }
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>
        <View style={styles.menuContainer}>
          {Te.map((e, t) => (
            <TouchableOpacity style={styles.menuItem} onPress={e.onPress} key={t}>
              <View style={styles.menuIcon}>
                <Ionicons name={e.icon} size={24} color="#FFF" />
              </View>
              <Text style={styles.menuLabel}>{e.label}</Text>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>
          ))}
        </View>
        <Modal visible={modal1Visible} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { height: '80%', padding: 0 }]}>
              <View
                style={[
                  styles.modalHeader,
                  {
                    padding: 20,
                    borderBottomWidth: 1,
                    borderBottomColor: '#2A3A4A',
                    marginBottom: 0,
                  },
                ]}
              >
                <View>
                  <Text style={styles.modalTitle}>{translate('my_team')}</Text>
                  <Text style={{ color: '#00A3FF', fontSize: 12, marginTop: 4 }}>
                    {translate('total_team') || 'Total members'}
                    {': '}
                    {referralTree.total_team}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setModal1Visible(false)}>
                  <Ionicons name="close" size={24} color="#FFF" />
                </TouchableOpacity>
              </View>
              <View style={styles.tabBar}>
                {[1, 2, 3, 4].map((e) => (
                  <TouchableOpacity
                    onPress={() => setFlag1(e)}
                    style={[styles.tabItem, flag1 === e && styles.tabItemActive]}
                    key={e}
                  >
                    <Text style={[styles.tabText, flag1 === e && styles.tabTextActive]}>
                      {4 === e ? 'L4+' : `L${e}`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <ScrollView contentContainerStyle={{ padding: 20 }}>
                {1 === flag1 ? (
                  <View>
                    <View style={styles.levelHeader}>
                      <Text style={styles.levelTitle}>{translate('level_1')}</Text>
                      <Text style={styles.levelCount}>
                        {referralTree.l1.length} {translate('members') || 'Members'}
                      </Text>
                    </View>
                    {referralTree.l1.length > 0 ? (
                      referralTree.l1.map((e, t) => (
                        <View style={styles.referralItem} key={t}>
                          <View style={styles.referralAvatar}>
                            <Text style={styles.referralInitial}>{e.email[0].toUpperCase()}</Text>
                          </View>
                          <View style={styles.referralInfo}>
                            <Text style={styles.referralEmail}>{e.email}</Text>
                            <Text style={styles.referralDate}>
                              {new Date(e.created_at).toLocaleDateString()}
                            </Text>
                          </View>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.emptyText}>No members found</Text>
                    )}
                  </View>
                ) : (
                  <View style={styles.otherLevelContainer}>
                    <View style={styles.bigStatCard}>
                      <Ionicons name="people" size={40} color="#00A3FF" />
                      <Text style={styles.bigStatValue}>
                        {2 === flag1
                          ? referralTree.l2
                          : 3 === flag1
                            ? referralTree.l3
                            : referralTree.l4_plus}
                      </Text>
                      <Text style={styles.bigStatLabel}>
                        {translate(
                          2 === flag1 ? 'level_2' : 3 === flag1 ? 'level_3' : 'level_4_plus',
                        )}
                      </Text>
                    </View>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
        <TouchableOpacity style={styles.shareButton} onPress={handler4}>
          <Ionicons name="share-social" size={24} color="#FFF" />
          <Text style={styles.shareButtonText}>{translate('share_code')}</Text>
        </TouchableOpacity>
        <Modal visible={modal2Visible} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <ScrollView contentContainerStyle={{ justifyContent: 'center', flexGrow: 1 }}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{translate('basic_verif')}</Text>
                  <TouchableOpacity onPress={() => setModal2Visible(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.modalDesc}>{translate('upload_docs')}</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder={translate('first_name')}
                  placeholderTextColor="#666"
                  value={form2.firstName}
                  onChangeText={(e) => setForm2(Object.assign({}, form2, { firstName: e }))}
                />
                <TextInput
                  style={styles.modalInput}
                  placeholder={translate('last_name')}
                  placeholderTextColor="#666"
                  value={form2.lastName}
                  onChangeText={(e) => setForm2(Object.assign({}, form2, { lastName: e }))}
                />
                <TextInput
                  style={styles.modalInput}
                  placeholder={translate('home_address')}
                  placeholderTextColor="#666"
                  value={form2.residence}
                  onChangeText={(e) => setForm2(Object.assign({}, form2, { residence: e }))}
                />
                <TextInput
                  style={styles.modalInput}
                  placeholder={translate('dob')}
                  placeholderTextColor="#666"
                  value={form2.dob}
                  onChangeText={(e) => setForm2(Object.assign({}, form2, { dob: e }))}
                />
                <TextInput
                  style={styles.modalInput}
                  placeholder={translate('id_number')}
                  placeholderTextColor="#666"
                  value={form2.idNumber}
                  onChangeText={(e) => setForm2(Object.assign({}, form2, { idNumber: e }))}
                  keyboardType="numeric"
                />
                <TouchableOpacity
                  style={[styles.modalButton, flag4 && { opacity: 0.7 }]}
                  onPress={async () => {
                    if (
                      form2.firstName &&
                      form2.lastName &&
                      form2.residence &&
                      form2.dob &&
                      form2.idNumber
                    ) {
                      setFlag4(true);
                      try {
                        await authAPI.submitBasicVerification(form2);
                        handler1(translate('success'), translate('pending_verif'));
                        setModal2Visible(false);
                        handler3();
                      } catch (e) {
                        Alert.alert('Error', 'Failed to submit verification');
                      } finally {
                        setFlag4(false);
                      }
                    } else handler1(translate('error'), translate('fill_all_fields'));
                  }}
                  disabled={flag4}
                >
                  <Text style={styles.modalButtonText}>
                    {translate(flag4 ? 'submitting' : 'submit_verif')}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </Modal>
        <Modal visible={modal3Visible} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{translate('adv_verif')}</Text>
                <TouchableOpacity onPress={() => setModal3Visible(false)}>
                  <Ionicons name="close" size={24} color="#FFF" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalDesc}>{translate('upload_docs')}</Text>
              <TouchableOpacity
                style={[styles.modalInput, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}
                onPress={() => handler5('idPhoto')}
              >
                <Ionicons
                  name="image-outline"
                  size={20}
                  color={form3.idPhoto ? '#00A3FF' : '#666'}
                />
                <Text style={{ color: form3.idPhoto ? '#00A3FF' : '#666' }}>
                  {form3.idPhoto ? translate('id_selected') : translate('id_photo_front')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalInput, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}
                onPress={() => handler5('selfiePhoto')}
              >
                <Ionicons
                  name="camera-outline"
                  size={20}
                  color={form3.selfiePhoto ? '#00A3FF' : '#666'}
                />
                <Text style={{ color: form3.selfiePhoto ? '#00A3FF' : '#666' }}>
                  {form3.selfiePhoto ? translate('id_selected') : translate('selfie_id_photo')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, flag4 && { opacity: 0.7 }]}
                onPress={async () => {
                  if (form3.idPhoto && form3.selfiePhoto) {
                    setFlag4(true);
                    try {
                      await authAPI.submitAdvancedVerification(form3);
                      handler1(translate('success'), translate('pending_verif'));
                      setModal3Visible(false);
                      handler3();
                    } catch (e) {
                      Alert.alert('Error', 'Failed to upload documents');
                    } finally {
                      setFlag4(false);
                    }
                  } else Alert.alert('Error', 'Both ID photo and Selfie are required');
                }}
                disabled={flag4}
              >
                <Text style={styles.modalButtonText}>
                  {translate(flag4 ? 'submitting' : 'submit_verif')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <Modal visible={modal4Visible} animationType="fade" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{translate('help_center')}</Text>
                <TouchableOpacity onPress={() => setModal4Visible(false)}>
                  <Ionicons name="close" size={24} color="#FFF" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalDesc}>{translate('safe_convenient')}</Text>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  { backgroundColor: '#0088CC', marginBottom: 12, flexDirection: 'row', gap: 10 },
                ]}
                onPress={() => Linking.openURL('https://t.me/FTXCOIN1')}
              >
                <Ionicons name="paper-plane" size={20} color="#FFF" />
                <Text style={styles.modalButtonText}>Telegram</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  { backgroundColor: '#333', flexDirection: 'row', gap: 10 },
                ]}
                onPress={() => Alert.alert('Email', 'Send us at: support@ftxcoin.com')}
              >
                <Ionicons name="mail" size={20} color="#FFF" />
                <Text style={styles.modalButtonText}>Email Support</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <Modal visible={modal5Visible} animationType="fade" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{translate('security_center')}</Text>
                <TouchableOpacity onPress={() => setModal5Visible(false)}>
                  <Ionicons name="close" size={24} color="#FFF" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalDesc}>{translate('save_changes')}</Text>
              <TextInput
                style={styles.modalInput}
                placeholder={translate('current_password')}
                secureTextEntry={true}
                placeholderTextColor="#666"
                value={input1}
                onChangeText={setInput1}
                autoCapitalize="none"
              />
              <TextInput
                style={styles.modalInput}
                placeholder={translate('new_password')}
                secureTextEntry={true}
                placeholderTextColor="#666"
                value={input2}
                onChangeText={setInput2}
                autoCapitalize="none"
              />
              <TextInput
                style={styles.modalInput}
                placeholder={translate('confirm_new_password')}
                secureTextEntry={true}
                placeholderTextColor="#666"
                value={input3}
                onChangeText={setInput3}
                autoCapitalize="none"
              />
              <View style={styles.verificationContainer}>
                <TextInput
                  style={[styles.modalInput, { flex: 1, marginBottom: 0 }]}
                  placeholder={translate('verification_code') || 'Verification Code'}
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  value={input4}
                  onChangeText={setInput4}
                />
                <TouchableOpacity
                  style={[styles.sendCodeBtn, flag2 > 0 && styles.sendCodeBtnDisabled]}
                  onPress={async () => {
                    if (user?.email)
                      try {
                        await authAPI.sendVerificationCode(user.email, 'password');
                        setFlag2(60);
                        handler1(translate('success'), translate('verification_sent'));
                      } catch (e) {
                        handler1(
                          translate('error'),
                          e.response?.data?.detail || translate('error'),
                        );
                      }
                  }}
                  disabled={flag2 > 0}
                >
                  <Text style={styles.sendCodeText}>
                    {flag2 > 0 ? `${flag2}s` : translate('send_code') || 'Send Code'}
                  </Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[styles.modalButton, flag3 && { opacity: 0.6 }]}
                onPress={async () => {
                  if (input1 && input2 && input3 && input4)
                    if (input2 === input3) {
                      setFlag3(true);
                      try {
                        await authAPI.changePassword(input1, input2, input4);
                        handler1(translate('success'), translate('save_changes'));
                        setModal5Visible(false);
                        setInput1('');
                        setInput2('');
                        setInput3('');
                        setInput4('');
                      } catch (e) {
                        handler1(
                          translate('error') || 'Error',
                          e.response?.data?.detail || 'Failed to update password.',
                        );
                      } finally {
                        setFlag3(false);
                      }
                    } else handler1(translate('error'), translate('pass_not_match'));
                  else handler1(translate('error'), translate('fill_all_fields'));
                }}
                disabled={flag3}
              >
                <Text style={styles.modalButtonText}>
                  {translate(flag3 ? 'updating' : 'change_password_btn')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <Modal visible={form1.visible} animationType="fade" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { maxWidth: 320, alignItems: 'center' }]}>
              <View
                style={[
                  styles.avatar,
                  { width: 60, height: 60, backgroundColor: '#1A2332', marginBottom: 16 },
                ]}
              >
                <Ionicons name="information-circle" size={32} color="#00A3FF" />
              </View>
              <Text style={[styles.modalTitle, { textAlign: 'center' }]}>{form1.title}</Text>
              <Text
                style={[styles.modalDesc, { textAlign: 'center', marginBottom: 24, fontSize: 16 }]}
              >
                {form1.message}
              </Text>
              <TouchableOpacity
                style={[styles.modalButton, { width: '100%', alignItems: 'center' }]}
                onPress={() => setForm1({ visible: false, title: '', message: '' })}
              >
                <Text style={styles.modalButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <Modal visible={modal6Visible} animationType="fade" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{translate('settings')}</Text>
                <TouchableOpacity onPress={() => setModal6Visible(false)}>
                  <Ionicons name="close" size={24} color="#FFF" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalDesc}>{translate('select_language')}</Text>
              <View style={{ gap: 10 }}>
                {[
                  { code: 'en', name: 'English', flag: '\ud83c\uddfa\ud83c\uddf8' },
                  {
                    code: 'ar',
                    name: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629',
                    flag: '\ud83c\uddf8\ud83c\udde6',
                  },
                  { code: 'tr', name: 'T\xfcrk\xe7e', flag: '\ud83c\uddf9\ud83c\uddf7' },
                ].map((e) => (
                  <TouchableOpacity
                    style={[
                      styles.modalButton,
                      {
                        backgroundColor: language === e.code ? '#00A3FF' : '#333',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                      },
                    ]}
                    onPress={() => {
                      setLanguage(e.code);
                      setModal6Visible(false);
                    }}
                    key={e.code}
                  >
                    <Text style={styles.modalButtonText}>
                      {e.flag} {e.name}
                    </Text>
                    {language === e.code && (
                      <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1421' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '600' },
  profileCard: {
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  avatarContainer: { position: 'relative', marginBottom: 16 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2A3A4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vipBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  vipText: { color: '#000', fontSize: 12, fontWeight: 'bold' },
  email: { color: '#FFF', fontSize: 18, fontWeight: '600', marginBottom: 12 },
  idContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1A2332',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  idLabel: { color: '#888', fontSize: 14 },
  idValue: { color: '#00A3FF', fontSize: 14, fontWeight: '600', fontFamily: 'monospace' },
  referralStats: { flexDirection: 'row', marginTop: 20, gap: 40 },
  statItem: { alignItems: 'center' },
  statValue: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  statLabel: { color: '#888', fontSize: 12 },
  statDivider: { width: 1, backgroundColor: '#2A3A4A' },
  certifications: { padding: 16, gap: 12 },
  certItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    padding: 16,
    borderRadius: 12,
  },
  certIcon: { marginRight: 12 },
  certInfo: { flex: 1 },
  certLabel: { color: '#FFF', fontSize: 16 },
  certStatus: { fontSize: 12 },
  menuContainer: { padding: 16, gap: 8 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    padding: 16,
    borderRadius: 12,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A3A4A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuLabel: { flex: 1, color: '#FFF', fontSize: 16 },
  referralList: { padding: 16 },
  sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  subSectionTitle: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
  },
  tabBar: { flexDirection: 'row', backgroundColor: '#0D1421', padding: 10, gap: 10 },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#1A2332',
  },
  tabItemActive: { backgroundColor: '#00A3FF' },
  tabText: { color: '#888', fontSize: 14, fontWeight: 'bold' },
  tabTextActive: { color: '#FFF' },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  levelCount: { color: '#00A3FF', fontSize: 14, fontWeight: '600' },
  otherLevelContainer: { flex: 1, height: 300, justifyContent: 'center', alignItems: 'center' },
  bigStatCard: { alignItems: 'center', gap: 12 },
  bigStatValue: { color: '#FFF', fontSize: 48, fontWeight: 'bold' },
  bigStatLabel: { color: '#888', fontSize: 16 },
  emptyText: { color: '#666', textAlign: 'center', marginTop: 40, fontSize: 16 },
  teamSection: { padding: 16 },
  teamGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  teamCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#1A2332',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2A3A4A',
    alignItems: 'center',
  },
  teamCardValue: { color: '#00A3FF', fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  teamCardLabel: { color: '#888', fontSize: 12, fontWeight: '600' },
  referralList: { marginTop: 8 },
  referralItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2A3A4A',
  },
  referralAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00A3FF33',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  referralInitial: { color: '#00A3FF', fontSize: 18, fontWeight: 'bold' },
  referralInfo: { flex: 1 },
  referralEmail: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  referralDate: { color: '#666', fontSize: 11, marginTop: 2 },
  referralDate: { color: '#666', fontSize: 11, marginTop: 2 },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00A3FF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  shareButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1A2332',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#00A3FF30',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: { color: '#FFF', fontSize: 20, fontWeight: '700' },
  modalDesc: { color: '#AAA', fontSize: 14, marginBottom: 20 },
  modalInput: {
    backgroundColor: '#0D1421',
    borderRadius: 12,
    padding: 16,
    color: '#FFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 24,
  },
  verificationContainer: { flexDirection: 'row', marginBottom: 16, gap: 12, alignItems: 'stretch' },
  sendCodeBtn: {
    backgroundColor: '#00A3FF',
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendCodeBtnDisabled: { backgroundColor: '#333' },
  sendCodeText: { color: '#FFF', fontWeight: 'bold' },
  modalButton: { backgroundColor: '#00A3FF', borderRadius: 12, padding: 16, alignItems: 'center' },
  modalButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  rejectionNotice: {
    flexDirection: 'row',
    backgroundColor: '#FF525215',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF525240',
    gap: 12,
  },
  rejectionTitle: { color: '#FF5252', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  rejectionText: { color: '#AAA', fontSize: 13, lineHeight: 18 },
});
