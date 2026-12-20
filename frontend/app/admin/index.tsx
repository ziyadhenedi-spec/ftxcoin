// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 *
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev
 * (Cloudflare Pages, bundle entry-2640dac0aa4987594aba1476c1668c40.js, April 2026),
 * module "./admin/index.tsx". No source maps were available, so:
 *  - variable and function names were re-derived by hand (original names are lost);
 *  - comments, type annotations and original formatting are lost;
 *  - the logic, JSX structure, styles, labels and API calls are taken 1:1 from the bundle.
 * Differences from the bundle: the language store (useLanguageStore) was removed and
 * tab labels use their English fallbacks, because that store does not exist in this repo.
 * `@ts-nocheck` is intentional until the types are added back by hand.
 */
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  Modal,
  Image,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { adminAPI } from '../../src/services/api';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D1421', alignItems: 'center' },
    header: {
      width: '100%',
      maxWidth: 1200,
      alignSelf: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
      backgroundColor: '#1A2332',
    },
    title: { color: '#FFF', fontSize: 28, fontWeight: 'bold' },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: '#1A2332',
      justifyContent: 'center',
      alignItems: 'center',
    },
    tabScroll: {
      width: '100%',
      maxWidth: 1200,
      alignSelf: 'center',
      maxHeight: 60,
      backgroundColor: '#1A2332',
    },
    tab: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 12,
      gap: 8,
      borderBottomWidth: 2,
      borderBottomColor: 'transparent',
    },
    tabActive: { borderBottomColor: '#00A3FF' },
    tabText: { color: '#666', fontSize: 14, fontWeight: '600' },
    tabTextActive: { color: '#00A3FF' },
    content: { flex: 1, width: '100%', maxWidth: 1200, padding: 16, position: 'relative' },
    dashboard: { gap: 16 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    statCard: {
      flex: 1,
      minWidth: '45%',
      backgroundColor: '#1A2332',
      padding: 20,
      borderRadius: 16,
      alignItems: 'center',
      gap: 8,
    },
    statValue: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
    statLabel: { color: '#888', fontSize: 14 },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#1A2332',
      borderRadius: 12,
      marginBottom: 16,
      height: 50,
    },
    searchInput: { flex: 1, color: '#FFF', fontSize: 15, paddingHorizontal: 10 },
    tierScroll: { marginBottom: 16, maxHeight: 50 },
    tierBtn: {
      backgroundColor: '#1A2332',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      marginRight: 10,
      borderWidth: 1,
      borderColor: '#2A3A4A',
      height: 40,
      justifyContent: 'center',
    },
    tierBtnActive: { backgroundColor: '#00A3FF33', borderColor: '#00A3FF' },
    tierText: { color: '#888', fontSize: 13, fontWeight: '600' },
    tierTextActive: { color: '#00A3FF' },
    rankBadge: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: '#333',
      justifyContent: 'center',
      alignItems: 'center',
    },
    rankBadgeTop: { backgroundColor: '#00A3FF' },
    rankText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
    countBadge: { alignItems: 'flex-end' },
    countValue: { color: '#00A3FF', fontSize: 18, fontWeight: 'bold' },
    countLabel: { color: '#666', fontSize: 10, fontWeight: 'bold' },
    listContainer: { gap: 12 },
    sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
    listItem: { backgroundColor: '#1A2332', padding: 16, borderRadius: 16, gap: 12 },
    listItemHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    listItemTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    listItemSubtitle: { color: '#888', fontSize: 14 },
    adminBadge: {
      backgroundColor: '#00A3FF',
      color: '#FFF',
      fontSize: 10,
      fontWeight: 'bold',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      borderRadius: 8,
      gap: 8,
    },
    actionButtonText: { color: '#FFF', fontSize: 14, fontWeight: 'bold', textAlign: 'center' },
    createButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#00A3FF',
      paddingVertical: 12,
      borderRadius: 12,
      gap: 8,
      marginBottom: 8,
    },
    createButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    couponItem: { backgroundColor: '#1A2332', padding: 16, borderRadius: 16, gap: 8 },
    couponHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    couponCode: { color: '#00A3FF', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
    couponAmount: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
    couponStatus: { fontSize: 14, fontWeight: 'bold' },
    couponExpiry: { color: '#666', fontSize: 12 },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.8)',
      justifyContent: 'center',
      padding: 20,
    },
    modalContent: { backgroundColor: '#1A2332', borderRadius: 24, padding: 24, maxHeight: '80%' },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 24,
    },
    modalTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
    inputGroup: { marginBottom: 20 },
    inputLabel: { color: '#AAA', fontSize: 14, marginBottom: 8, fontWeight: '600' },
    modalInput: {
      backgroundColor: '#0D1421',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      color: '#FFF',
      fontSize: 16,
      borderWidth: 1,
      borderColor: '#2A3A4A',
    },
    modalButton: {
      backgroundColor: '#00A3FF',
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 8,
    },
    modalButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    currencyButtons: { flexDirection: 'row', gap: 12 },
    currencyButton: {
      flex: 1,
      paddingVertical: 12,
      backgroundColor: '#0D1421',
      borderRadius: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#2A3A4A',
    },
    currencyButtonActive: { borderColor: '#00A3FF', backgroundColor: '#00A3FF10' },
    currencyButtonText: { color: '#666', fontSize: 14, fontWeight: 'bold' },
    currencyButtonTextActive: { color: '#00A3FF' },
    networkButtons: { flexDirection: 'row', gap: 12 },
    networkButton: {
      flex: 1,
      paddingVertical: 12,
      backgroundColor: '#0D1421',
      borderRadius: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#2A3A4A',
    },
    networkButtonActive: { borderColor: '#00A3FF', backgroundColor: '#00A3FF10' },
    networkButtonText: { color: '#666', fontSize: 14, fontWeight: 'bold' },
    networkButtonTextActive: { color: '#00A3FF' },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#1A2332',
      borderRadius: 12,
      paddingHorizontal: 12,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: '#2A3A4A',
    },
    searchIcon: { marginRight: 8 },
    searchInput: { flex: 1, height: 44, color: '#FFF', fontSize: 14 },
    vipDescription: { color: '#666', fontSize: 14, marginBottom: 16, lineHeight: 20 },
    vipInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#1A2332',
      borderRadius: 12,
      padding: 8,
      marginBottom: 12,
      gap: 12,
    },
    vipLevelBadge: {
      width: 60,
      height: 32,
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    vipLevelText: { color: '#000', fontSize: 12, fontWeight: 'bold' },
    vipInput: { flex: 1, color: '#FFF', fontSize: 14, padding: 0 },
    vipInputLabel: { color: '#666', fontSize: 12, marginRight: 8 },
    saveButton: {
      backgroundColor: '#00C853',
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 8,
    },
    saveButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    vipUserRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#1A2332',
      padding: 16,
      borderRadius: 16,
      marginBottom: 12,
    },
    vipUserInfo: { flex: 1 },
    vipUserEmail: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
    vipUserStats: { color: '#888', fontSize: 12, marginTop: 4 },
    setVipButton: {
      backgroundColor: '#FFD700',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
    },
    setVipButtonText: { color: '#000', fontSize: 12, fontWeight: 'bold' },
    userEmail: {
      color: '#00A3FF',
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 20,
      textAlign: 'center',
    },
    vipLevelButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
    vipLevelButton: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: '#0D1421',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#2A3A4A',
    },
    vipLevelButtonActive: { backgroundColor: '#FFD700', borderColor: '#FFD700' },
    vipLevelButtonText: { color: '#FFF', fontWeight: 'bold' },
    vipLevelButtonTextActive: { color: '#000' },
    kycPhotoCard: { backgroundColor: '#0D1421', borderRadius: 16, padding: 12, marginBottom: 16 },
    kycPhotoTitle: { color: '#888', fontSize: 12, marginBottom: 8, textAlign: 'center' },
    kycPhoto: { width: '100%', height: 200, borderRadius: 12 },
    addressCard: { backgroundColor: '#1A2332', padding: 16, borderRadius: 16, marginBottom: 12 },
    addressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    addressNetwork: { color: '#00A3FF', fontSize: 14, fontWeight: 'bold' },
    addressValue: { color: '#FFF', fontSize: 12 },
    addressText: { color: '#FFF', fontSize: 14, fontWeight: '500' },
    approveButton: {
      flex: 1,
      backgroundColor: '#00C853',
      paddingVertical: 10,
      borderRadius: 8,
      alignItems: 'center',
    },
    approveButtonText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
    rejectButton: {
      flex: 1,
      backgroundColor: '#FF5252',
      paddingVertical: 10,
      borderRadius: 8,
      alignItems: 'center',
    },
    rejectButtonText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
    pendingSection: { marginTop: 16, gap: 12 },
    pendingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#1A2332',
      padding: 16,
      borderRadius: 12,
    },
    pendingLabel: { color: '#FFF', fontSize: 16, fontWeight: '600' },
    pendingBadge: {
      backgroundColor: '#00A3FF',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    pendingValue: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
    codeDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 8,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: '#2A3A4A',
      gap: 8,
    },
    codeDetailText: { color: '#FFF', fontSize: 13, fontWeight: '500', flex: 1 },
  }),
  UserCard = React.memo(
    ({ user, onDelete, onAddBalance, onSubBalance, onResetPassword, onSetVip }) => (
      <View style={styles.listItem}>
        <View style={styles.listItemHeader}>
          <View>
            <Text style={styles.listItemTitle}>{user.email}</Text>
            <Text style={{ color: '#00A3FF', fontSize: 12, fontWeight: 'bold' }}>
              {'ID: '}
              {user.user_id || user.id || 'N/A'}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            {user.is_admin && <Text style={styles.adminBadge}>Admin</Text>}
            <View style={[styles.vipLevelBadge, { backgroundColor: '#FFD700', marginTop: 4 }]}>
              <Text style={styles.vipLevelText}>VIP{user.vip_level || 0}</Text>
            </View>
          </View>
        </View>
        <Text style={[styles.listItemSubtitle, { marginTop: 8 }]}>
          {'USDT Balance: '}
          <Text style={{ color: '#FFF' }}>{(user.wallet?.USDT || 0).toFixed(2)}</Text>
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#00C853', flex: 1 }]}
            onPress={() => onAddBalance(user)}
          >
            <Text style={styles.actionButtonText}>Add $</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#FF5252', flex: 1 }]}
            onPress={() => onSubBalance(user)}
          >
            <Text style={styles.actionButtonText}>Sub $</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#00A3FF', flex: 1 }]}
            onPress={() => onResetPassword(user)}
          >
            <Ionicons name="key" size={14} color="#FFF" />
            <Text style={styles.actionButtonText}>Password</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#FFD700', flex: 1 }]}
            onPress={() => onSetVip(user)}
          >
            <Ionicons name="star" size={14} color="#000" />
            <Text style={[styles.actionButtonText, { color: '#000' }]}>Set VIP</Text>
          </TouchableOpacity>
        </View>
        <View style={{ marginTop: 8 }}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: '#FF525215', borderColor: '#FF5252', borderWidth: 1 },
            ]}
            onPress={() => onDelete(user.id)}
          >
            <Text style={[styles.actionButtonText, { color: '#FF5252' }]}>Delete User</Text>
          </TouchableOpacity>
        </View>
      </View>
    ),
  );
export default function AdminPanel() {
  const router = useRouter(),
    { user, logout, loadUser } = useAuthStore(),
    [isAuthorized, setIsAuthorized] = useState(false),
    [activeTab, setActiveTab] = useState('dashboard'),
    [refreshing, setRefreshing] = useState(false),
    [stats, setStats] = useState(null),
    [users, setUsers] = useState([]),
    [coupons, setCoupons] = useState([]),
    [deposits, setDeposits] = useState([]),
    [withdrawals, setWithdrawals] = useState([]),
    [addresses, setAddresses] = useState([]),
    [orderCodes, setOrderCodes] = useState([]),
    [unusedState, setUnusedState] = useState({}),
    [rankings, setRankings] = useState([]),
    [rankingSearch, setRankingSearch] = useState(''),
    [rankingFilter, setRankingFilter] = useState(null),
    [rankingsLoading, setRankingsLoading] = useState(false);
  useEffect(() => {
    'rankings' === activeTab && fetchRankings();
  }, [activeTab, rankingFilter]);
  const fetchRankings = async (e) => {
      try {
        setRankingsLoading(true);
        const t = {};
        (undefined !== e ? e && (t.search = e) : rankingSearch && (t.search = rankingSearch),
          rankingFilter &&
            (undefined !== rankingFilter.min && (t.min_count = rankingFilter.min),
            undefined !== rankingFilter.max && (t.max_count = rankingFilter.max)));
        const l = await adminAPI.getReferralRankings(t);
        setRankings(l.data);
      } catch (e) {
        console.error('Error fetching rankings:', e);
      } finally {
        setRankingsLoading(false);
      }
    },
    [showCouponModal, setShowCouponModal] = useState(false),
    [showOrderCodeModal, setShowOrderCodeModal] = useState(false),
    [showAddressModal, setShowAddressModal] = useState(false),
    [showSettingsModal, setShowSettingsModal] = useState(false),
    [showAddBalanceModal, setShowAddBalanceModal] = useState(false),
    [showSubBalanceModal, setShowSubBalanceModal] = useState(false),
    [selectedUser, setSelectedUser] = useState(null),
    [alertState, setAlertState] = useState({ visible: false, title: '', message: '' }),
    [couponForm, setCouponForm] = useState({ amount: '', currency: 'USDT', hours: '24' }),
    [orderCodeForm, setOrderCodeForm] = useState({
      code: '',
      profit_percent: '10',
      duration_seconds: '60',
      hours: '24',
      symbol: 'BTC/USDT',
      action: 'call',
    }),
    [addressForm, setAddressForm] = useState({ network: 'TRC20', address: '' }),
    [settingsForm, setSettingsForm] = useState({ app_name: '', primary_color: '' }),
    [balanceForm, setBalanceForm] = useState({ amount: '', currency: 'USDT' }),
    [showVipModal, setShowVipModal] = useState(false),
    [vipUser, setVipUser] = useState(null),
    [vipLevelInput, setVipLevelInput] = useState('0'),
    [showKycModal, setShowKycModal] = useState(false),
    [kycUser, setKycUser] = useState(null),
    [showRejectKycModal, setShowRejectKycModal] = useState(false),
    [rejectReason, setRejectReason] = useState(''),
    [kycPhotos, setKycPhotos] = useState(null),
    [kycPhotosLoading, setKycPhotosLoading] = useState(false),
    [withdrawalFilter, setWithdrawalFilter] = useState('pending'),
    [kycFilter, setKycFilter] = useState('pending'),
    [showDeleteUserModal, setShowDeleteUserModal] = useState(false),
    [userToDelete, setUserToDelete] = useState(null),
    [showPasswordModal, setShowPasswordModal] = useState(false),
    [passwordUser, setPasswordUser] = useState(null),
    [newPassword, setNewPassword] = useState(''),
    [userSearch, setUserSearch] = useState(''),
    [tabLoading, setTabLoading] = useState(false),
    [vipSearch, setVipSearch] = useState(''),
    [vipFilter, setVipFilter] = useState('all'),
    [showReferralsModal, setShowReferralsModal] = useState(false),
    [referralInviter, setReferralInviter] = useState(null),
    showAlert = (e, t) => {
      setAlertState({ visible: true, title: e, message: t });
    };
  useEffect(() => {
    (async () => {
      await loadUser();
      const t = useAuthStore.getState().user;
      t && t.is_admin ? setIsAuthorized(true) : router.replace('/login');
    })();
  }, []);
  const loadedTabs = React.useRef(new Set()),
    loadStats = async () => {
      try {
        const e = await adminAPI.getStats();
        setStats(e.data);
      } catch (e) {
        console.error('Stats load fail:', e);
      }
    },
    loadUsers = async () => {
      try {
        console.log('[Admin] Loading users from API...');
        const e = (await adminAPI.getUsers()).data.users || [];
        (console.log(`[Admin] \u2705 Received ${e.length} users`), setUsers(e));
      } catch (e) {
        (console.error('[Admin] \u274c Users load fail:', e.message),
          console.error('[Admin] Error details:', e.response?.data || e.config));
      }
    },
    loadCoupons = async () => {
      try {
        const e = await adminAPI.getCoupons();
        setCoupons(e.data.coupons || []);
      } catch (e) {}
    },
    loadDeposits = async () => {
      try {
        const e = await adminAPI.getDeposits();
        setDeposits(e.data.deposits);
      } catch (e) {}
    },
    loadWithdrawals = async () => {
      try {
        const e = await adminAPI.getWithdrawals();
        setWithdrawals(e.data.withdrawals);
      } catch (e) {}
    },
    loadAddresses = async () => {
      try {
        const e = await adminAPI.getDepositAddresses();
        setAddresses(e.data.addresses || []);
      } catch (e) {}
    },
    loadOrderCodes = async () => {
      try {
        const e = await adminAPI.getOrderCodes();
        setOrderCodes(e.data.order_codes || []);
      } catch (e) {}
    },
    loadTab = async (e, t = false) => {
      if (t || !loadedTabs.current.has(e)) {
        setTabLoading(true);
        try {
          switch (e) {
            case 'dashboard':
              await loadStats();
              break;
            case 'users':
            case 'kyc':
            case 'vip':
            case 'passwords':
              await loadUsers();
              break;
            case 'coupons':
              await loadCoupons();
              break;
            case 'order_codes':
              await loadOrderCodes();
              break;
            case 'deposits':
              await loadDeposits();
              break;
            case 'withdrawals':
              await loadWithdrawals();
              break;
            case 'addresses':
              await loadAddresses();
          }
          loadedTabs.current.add(e);
        } catch (e) {
          console.error('Error loading tab content:', e);
        } finally {
          setTabLoading(false);
        }
      } else
        try {
          switch (e) {
            case 'dashboard':
              await loadStats();
              break;
            case 'users':
            case 'kyc':
            case 'vip':
            case 'passwords':
              await loadUsers();
              break;
            case 'coupons':
              await loadCoupons();
              break;
            case 'order_codes':
              await loadOrderCodes();
              break;
            case 'deposits':
              await loadDeposits();
              break;
            case 'withdrawals':
              await loadWithdrawals();
              break;
            case 'addresses':
              await loadAddresses();
          }
        } catch (e) {}
    };
  React.useRef(null);
  useEffect(() => {
    user?.is_admin && loadTab(activeTab);
  }, [activeTab, user]);
  const handleRefresh = async () => {
      (setRefreshing(true), await loadTab(activeTab, true), setRefreshing(false));
    },
    approveBasicCert = async (e) => {
      setUsers((t) =>
        t.map((t) =>
          t.id === e ? Object.assign({}, t, { youth_cert: true, youth_cert_pending: false }) : t,
        ),
      );
      try {
        (await adminAPI.updateUserCerts(e, true, undefined),
          showAlert('Success', 'Basic verification approved'));
      } catch (e) {
        (loadTab(activeTab, true), showAlert('Error', 'Failed to approve basic verification'));
      }
    },
    approveAdvancedCert = async (e) => {
      setUsers((t) =>
        t.map((t) =>
          t.id === e
            ? Object.assign({}, t, { advanced_cert: true, advanced_cert_pending: false })
            : t,
        ),
      );
      try {
        (await adminAPI.updateUserCerts(e, undefined, true),
          showAlert('Success', 'Advanced verification approved'));
      } catch (e) {
        (loadTab(activeTab, true), showAlert('Error', 'Failed to approve advanced verification'));
      }
    },
    approveFullCert = async (e) => {
      setUsers((t) =>
        t.map((t) =>
          t.id === e
            ? Object.assign({}, t, {
                youth_cert: true,
                youth_cert_pending: false,
                advanced_cert: true,
                advanced_cert_pending: false,
              })
            : t,
        ),
      );
      try {
        (await adminAPI.updateUserCerts(e, true, true),
          showAlert('Success', 'User fully verified'));
      } catch (e) {
        (loadTab(activeTab, true), showAlert('Error', 'Failed to complete verification'));
      }
    },
    handleDeleteCoupon = async (e) => {
      Alert.alert('Delete Coupon', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              (await adminAPI.deleteCoupon(e), loadTab(activeTab, true));
            } catch (e) {
              Alert.alert('Error', 'Failed to delete coupon');
            }
          },
        },
      ]);
    },
    handleDeleteOrderCode = async (e) => {
      try {
        (setOrderCodes((t) => t.filter((t) => t.id !== e)),
          await adminAPI.deleteOrderCode(e),
          Alert.alert('Success', 'Order code deleted'));
      } catch (e) {
        (Alert.alert('Error', 'Failed to delete order code'), loadTab(activeTab, true));
      }
    },
    handleDeleteAddress = async (e) => {
      Alert.alert('Delete Address', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              (await adminAPI.deleteDepositAddress(e),
                setAddresses((t) => t.filter((t) => t.id !== e)),
                loadAddresses());
            } catch (e) {
              (console.error('Delete address error:', e),
                Alert.alert('Error', e.response?.data?.detail || 'Failed to delete address'));
            }
          },
        },
      ]);
    },
    handleApproveDeposit = async (e) => {
      setDeposits((t) =>
        t.map((t) => (t.id === e ? Object.assign({}, t, { status: 'confirmed' }) : t)),
      );
      try {
        (await adminAPI.approveDeposit(e), showAlert('Success', 'Deposit approved'));
      } catch (e) {
        (loadTab('deposits', true), showAlert('Error', 'Failed to approve deposit'));
      }
    },
    handleRejectDeposit = async (e) => {
      setDeposits((t) =>
        t.map((t) => (t.id === e ? Object.assign({}, t, { status: 'rejected' }) : t)),
      );
      try {
        (await adminAPI.rejectDeposit(e), showAlert('Success', 'Deposit rejected'));
      } catch (e) {
        (loadTab('deposits', true), showAlert('Error', 'Failed to reject deposit'));
      }
    },
    handleApproveWithdrawal = async (e) => {
      setWithdrawals((t) =>
        t.map((t) => (t.id === e ? Object.assign({}, t, { status: 'completed' }) : t)),
      );
      try {
        (await adminAPI.approveWithdrawal(e), showAlert('Success', 'Withdrawal approved'));
      } catch (e) {
        (loadTab('withdrawals', true), showAlert('Error', 'Failed to approve withdrawal'));
      }
    },
    handleRejectWithdrawal = async (e) => {
      setWithdrawals((t) =>
        t.map((t) => (t.id === e ? Object.assign({}, t, { status: 'rejected' }) : t)),
      );
      try {
        (await adminAPI.rejectWithdrawal(e),
          showAlert('Success', 'Withdrawal rejected and refunded'));
      } catch (e) {
        (loadTab('withdrawals', true), showAlert('Error', 'Failed to reject withdrawal'));
      }
    },
    openDeleteUserModal = async (e) => {
      const t = users.find((t) => t.id === e);
      (setUserToDelete(t), setShowDeleteUserModal(true));
    },
    pickLogo = async () => {
      const e = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });
      if (!e.canceled)
        try {
          const t = new FormData(),
            l = e.assets[0].uri,
            r = l.split('/').pop() || 'logo.jpg',
            o = /\.([\w]+)$/.exec(r),
            n = o ? `image/${o[1]}` : 'image/jpeg';
          (t.append('logo', { uri: l, name: r, type: n }),
            await adminAPI.uploadLogo(t),
            Alert.alert('Success', 'Logo updated successfully'),
            loadTab(activeTab, true));
        } catch (e) {
          Alert.alert('Error', 'Failed to upload logo');
        }
    },
    copyCoupon = async (e) => {
      (await Clipboard.setStringAsync(e), Alert.alert('Copied', 'Coupon code copied to clipboard'));
    },
    kycUsers = useMemo(
      () =>
        'pending' === kycFilter
          ? users.filter((e) => e.youth_cert_pending || e.advanced_cert_pending)
          : 'verified' === kycFilter
            ? users.filter((e) => e.advanced_cert && !e.advanced_cert_pending)
            : users.filter(
                (e) => e.kyc_rejection_reason && !e.advanced_cert_pending && !e.youth_cert_pending,
              ),
      [users, kycFilter],
    ),
    filteredUsers = useMemo(() => {
      const e = userSearch.toLowerCase();
      return users.filter(
        (t) => t.email?.toLowerCase()?.includes(e) || t.user_id?.toString()?.includes(e),
      );
    }, [users, userSearch]),
    renderWithdrawals =
      (useMemo(() => {
        const e = userSearch.toLowerCase();
        return users.filter(
          (t) =>
            !t.is_admin &&
            (t.email?.toLowerCase()?.includes(e) || t.user_id?.toString()?.includes(e)),
        );
      }, [users, userSearch]),
      useMemo(() => {
        const e = users.filter((e) => !e.is_admin);
        return 'pending' === kycFilter
          ? e.filter((e) => e.youth_cert_pending || e.advanced_cert_pending)
          : 'verified' === kycFilter
            ? e.filter((e) => e.youth_cert && e.advanced_cert)
            : 'rejected' === kycFilter
              ? e.filter((e) => e.kyc_rejection_reason)
              : e;
      }, [users, kycFilter]),
      () => {
        const e = withdrawals.filter((e) => e.status === withdrawalFilter);
        return (
          <FlatList
            data={e}
            keyExtractor={(e) => e.id}
            style={[styles.content, { alignSelf: 'center' }]}
            renderItem={({ item: e }) => (
              <View
                style={[
                  styles.listItem,
                  {
                    borderLeftWidth: 4,
                    borderLeftColor:
                      'completed' === e.status
                        ? '#00A3FF'
                        : 'rejected' === e.status
                          ? '#FF5252'
                          : '#FFD700',
                  },
                ]}
                key={e.id}
              >
                <View style={styles.listItemHeader}>
                  <View>
                    <Text style={styles.listItemTitle}>
                      {e.amount} {e.currency}
                    </Text>
                    {e.penalty_applied && (
                      <Text
                        style={{ color: '#FF5252', fontSize: 11, fontWeight: 'bold', marginTop: 2 }}
                      >
                        ⚠️ 20% PENALTY APPLIED (-{(e.amount - e.final_amount).toFixed(2)}{' '}
                        {e.currency}){'\n'}
                        {'NET TO SEND: '}
                        {e.final_amount} {e.currency}
                      </Text>
                    )}
                    <Text
                      style={{
                        color:
                          'completed' === e.status
                            ? '#00A3FF'
                            : 'rejected' === e.status
                              ? '#FF5252'
                              : 'approved' === e.status
                                ? '#00C853'
                                : '#FFD700',
                        fontSize: 12,
                      }}
                    >
                      {e.email}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.statusBadge,
                      {
                        color:
                          'completed' === e.status
                            ? '#00A3FF'
                            : 'rejected' === e.status
                              ? '#FF5252'
                              : '#FFD700',
                      },
                    ]}
                  >
                    {e.status.toUpperCase()}
                  </Text>
                </View>
                <View
                  style={{
                    backgroundColor: '#0D1421',
                    padding: 12,
                    borderRadius: 8,
                    marginVertical: 8,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 6,
                    }}
                  >
                    <Text style={{ color: '#888', fontSize: 12 }}>Destination Address</Text>
                    <View
                      style={{
                        backgroundColor: 'ERC20' === e.network ? '#C0C0C0' : '#FFD700',
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderRadius: 4,
                      }}
                    >
                      <Text style={{ color: '#000', fontSize: 10, fontWeight: 'bold' }}>
                        {e.network || 'TRC20'}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.addressText, { fontSize: 13 }]} numberOfLines={1}>
                    {e.address}
                  </Text>
                </View>
                {'pending' === e.status && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.approveButton}
                      onPress={() => handleApproveWithdrawal(e.id)}
                    >
                      <Text style={styles.approveButtonText}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.rejectButton}
                      onPress={() => handleRejectWithdrawal(e.id)}
                    >
                      <Text style={styles.rejectButtonText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
            ListHeaderComponent={
              <View
                style={{
                  flexDirection: 'row',
                  backgroundColor: '#1A2332',
                  borderRadius: 12,
                  padding: 4,
                  marginBottom: 16,
                }}
              >
                {['pending', 'completed', 'rejected'].map((e) => (
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      alignItems: 'center',
                      borderRadius: 10,
                      backgroundColor:
                        withdrawalFilter === e
                          ? 'pending' === e
                            ? '#FFD700'
                            : 'completed' === e
                              ? '#00A3FF'
                              : '#FF5252'
                          : 'transparent',
                    }}
                    onPress={() => setWithdrawalFilter(e)}
                    key={e}
                  >
                    <Text
                      style={{
                        color:
                          withdrawalFilter === e ? ('pending' === e ? '#000' : '#FFF') : '#888',
                        fontSize: 13,
                        fontWeight: 'bold',
                      }}
                    >
                      {'pending' === e ? 'Pending' : 'completed' === e ? 'Completed' : 'Rejected'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            }
            ListEmptyComponent={
              <Text style={{ color: '#666', textAlign: 'center', marginTop: 40, fontSize: 16 }}>
                {'No '}
                {withdrawalFilter}
                {' withdrawals found'}
              </Text>
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor="#00A3FF"
              />
            }
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          />
        );
      }),
    setCodeLimit = async (e, t) => {
      try {
        (await adminAPI.setUserCodeLimit(e, t),
          showAlert('Success', `Daily code limit updated to ${t}`),
          loadTab(activeTab, true));
      } catch (e) {
        showAlert('Error', 'Failed to update code limit');
      }
    },
    renderVip = () => {
      const e = vipSearch.toLowerCase(),
        t = users
          .filter((e) => !e.is_admin)
          .map((e) => {
            const t = users.filter((t) => t.referred_by === e.id),
              l = t.filter((e) => (e.wallet?.USDT || 0) >= 300),
              r = 1 === (o = e.vip_level || 0) ? 5 : 2 === o ? 30 : 3 === o ? 100 : 0;
            var o;
            const n = (e.vip_level || 0) > 0 && r > 0 && l.length < r,
              s = (e.vip_level || 0) < 1 && t.length >= 5 && l.length < 5,
              a = (e.vip_level || 0) < 2 && t.length >= 30 && l.length < 30,
              d = (e.vip_level || 0) < 2 && l.length >= 30,
              c = !d && (e.vip_level || 0) < 1 && l.length >= 5;
            return Object.assign({}, e, {
              _referrals: t,
              _fundedReferrals: l,
              _isAtRisk: n,
              _isWarningVip1: s,
              _isWarningVip2: a,
              _isEligibleVip1: c,
              _isEligibleVip2: d,
              _requiredForCurrentVip: r,
            });
          })
          .filter(
            (t) =>
              !(!t.email?.toLowerCase()?.includes(e) && !t.user_id?.toString()?.includes(e)) &&
              ('warnings' === vipFilter
                ? t._isAtRisk || t._isWarningVip1 || t._isWarningVip2
                : 'eligible' === vipFilter
                  ? t._isEligibleVip1 || t._isEligibleVip2
                  : 'all' === vipFilter || String(t.vip_level || 0) === vipFilter),
          );
      return (
        <FlatList
          data={t}
          keyExtractor={(e) => e.id}
          style={[styles.content, { alignSelf: 'center' }]}
          renderItem={({ item: e }) => (
            <View style={styles.vipUserRow}>
              <View style={styles.vipUserInfo}>
                <Text style={styles.vipUserEmail}>{e.email}</Text>
                <Text style={styles.vipUserStats}>
                  Level: VIP{e.vip_level || 0}
                  {' | Balance: $'}
                  {(e.wallet?.USDT || 0).toFixed(2)}
                </Text>
                {e._isEligibleVip2 && (
                  <View
                    style={{
                      backgroundColor: '#00C85320',
                      padding: 8,
                      borderRadius: 8,
                      marginTop: 8,
                      borderWidth: 1,
                      borderColor: '#00C853',
                    }}
                  >
                    <Text style={{ color: '#00C853', fontSize: 12, fontWeight: 'bold' }}>
                      {'🌟 Eligible for VIP 2: User has '}
                      {e._fundedReferrals.length}
                      {' active referrals ($300+). Ready for manual promotion.'}
                    </Text>
                  </View>
                )}
                {e._isEligibleVip1 && (
                  <View
                    style={{
                      backgroundColor: '#00C85320',
                      padding: 8,
                      borderRadius: 8,
                      marginTop: 8,
                      borderWidth: 1,
                      borderColor: '#00C853',
                    }}
                  >
                    <Text style={{ color: '#00C853', fontSize: 12, fontWeight: 'bold' }}>
                      {'🌟 Eligible for VIP 1: User has '}
                      {e._fundedReferrals.length}
                      {' active referrals ($300+). Ready for manual promotion.'}
                    </Text>
                  </View>
                )}
                {e._isAtRisk && (
                  <View
                    style={{
                      backgroundColor: '#FF980020',
                      padding: 8,
                      borderRadius: 8,
                      marginTop: 8,
                      borderWidth: 1,
                      borderColor: '#FF9800',
                    }}
                  >
                    <Text style={{ color: '#FF9800', fontSize: 12, fontWeight: 'bold' }}>
                      {'⚠️ At Risk (VIP '}
                      {e.vip_level}
                      {'): Only '}
                      {e._fundedReferrals.length}
                      {' active referalls. Needs '}
                      {e._requiredForCurrentVip}
                      {' to maintain VIP '}
                      {e.vip_level}.
                    </Text>
                  </View>
                )}
                {e._isWarningVip1 && !e._isAtRisk && !e._isEligibleVip1 && !e._isEligibleVip2 && (
                  <View
                    style={{
                      backgroundColor: '#FF525220',
                      padding: 8,
                      borderRadius: 8,
                      marginTop: 8,
                      borderWidth: 1,
                      borderColor: '#FF5252',
                    }}
                  >
                    <Text style={{ color: '#FF5252', fontSize: 12, fontWeight: 'bold' }}>
                      {'⚠️ Setup VIP 1: Invited '}
                      {e._referrals.length}
                      {' users but only '}
                      {e._fundedReferrals.length}
                      {' active. Needs 5 active.'}
                    </Text>
                  </View>
                )}
                {e._isWarningVip2 && !e._isAtRisk && !e._isEligibleVip2 && (
                  <View
                    style={{
                      backgroundColor: '#FF525220',
                      padding: 8,
                      borderRadius: 8,
                      marginTop: 8,
                      borderWidth: 1,
                      borderColor: '#FF5252',
                    }}
                  >
                    <Text style={{ color: '#FF5252', fontSize: 12, fontWeight: 'bold' }}>
                      {'⚠️ Setup VIP 2: Invited '}
                      {e._referrals.length}
                      {' users but only '}
                      {e._fundedReferrals.length}
                      {' active. Needs 30 active.'}
                    </Text>
                  </View>
                )}
              </View>
              <View style={{ gap: 8 }}>
                <View style={{ marginBottom: 4 }}>
                  <Text
                    style={{ color: '#888', fontSize: 10, marginBottom: 4, textAlign: 'center' }}
                  >
                    Daily Code Limit
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 4, justifyContent: 'center' }}>
                    {[1, 2, 3, 4, 5, 6].map((t) => (
                      <TouchableOpacity
                        onPress={() => setCodeLimit(e.id, t)}
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 11,
                          backgroundColor: (e.daily_code_limit || 2) === t ? '#FFD700' : '#1A2332',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderWidth: 1,
                          borderColor: (e.daily_code_limit || 2) === t ? '#FFD700' : '#333',
                        }}
                        key={t}
                      >
                        <Text
                          style={{
                            color: (e.daily_code_limit || 2) === t ? '#000' : '#FFF',
                            fontSize: 10,
                            fontWeight: 'bold',
                          }}
                        >
                          {t}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <TouchableOpacity
                  style={[
                    styles.setVipButton,
                    { backgroundColor: '#1A2332', borderWidth: 1, borderColor: '#00A3FF' },
                  ]}
                  onPress={() => {
                    (setReferralInviter(e), setShowReferralsModal(true));
                  }}
                >
                  <Text style={[styles.setVipButtonText, { color: '#00A3FF' }]}>
                    View Referrals
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.setVipButton}
                  onPress={() => {
                    (setVipUser(e),
                      setVipLevelInput(String(e.vip_level || 0)),
                      setShowVipModal(true));
                  }}
                >
                  <Text style={styles.setVipButtonText}>Set VIP</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListHeaderComponent={
            <View style={{ padding: 16 }}>
              <Text style={styles.sectionTitle}>Manage VIP Levels</Text>
              <Text style={styles.vipDescription}>
                Set custom VIP levels for users based on their active referrals ($300+ balance).
              </Text>
              <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search VIP by Email or User ID"
                  placeholderTextColor="#666"
                  value={vipSearch}
                  onChangeText={setVipSearch}
                />
                {'' !== vipSearch && (
                  <TouchableOpacity onPress={() => setVipSearch('')}>
                    <Ionicons name="close-circle" size={20} color="#666" />
                  </TouchableOpacity>
                )}
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  backgroundColor: '#1A2332',
                  borderRadius: 12,
                  padding: 8,
                  marginBottom: 16,
                  flexWrap: 'wrap',
                  gap: 6,
                }}
              >
                {['all', '0', '1', '2', 'warnings', 'eligible'].map((e) => (
                  <TouchableOpacity
                    style={{
                      flex: 'warnings' === e || 'eligible' === e ? 0 : 1,
                      minWidth: 'warnings' === e || 'eligible' === e ? '48%' : 'auto',
                      paddingVertical: 10,
                      alignItems: 'center',
                      borderRadius: 10,
                      backgroundColor:
                        vipFilter === e
                          ? 'warnings' === e
                            ? '#FF9800'
                            : 'eligible' === e
                              ? '#00C853'
                              : '#FFD700'
                          : 'warnings' === e
                            ? '#FF980020'
                            : 'eligible' === e
                              ? '#00C85320'
                              : 'transparent',
                      borderWidth: 'warnings' === e || 'eligible' === e ? 1 : 0,
                      borderColor: 'warnings' === e ? '#FF9800' : '#00C853',
                    }}
                    onPress={() => setVipFilter(e)}
                    key={e}
                  >
                    <Text
                      style={{
                        color:
                          vipFilter === e
                            ? '#000'
                            : 'warnings' === e
                              ? '#FF9800'
                              : 'eligible' === e
                                ? '#00C853'
                                : '#888',
                        fontSize: 13,
                        fontWeight: 'bold',
                      }}
                    >
                      {'all' === e
                        ? 'All'
                        : 'warnings' === e
                          ? '\u26a0\ufe0f At Risk'
                          : 'eligible' === e
                            ? '\ud83c\udf1f Eligible Upgrades'
                            : `VIP ${e}`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#00A3FF" />
          }
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      );
    },
    tabs = [
      { key: 'dashboard', label: 'Dashboard', icon: 'grid' },
      { key: 'users', label: 'Users', icon: 'people' },
      { key: 'kyc', label: 'KYC', icon: 'shield-checkmark' },
      { key: 'coupons', label: 'Coupons', icon: 'ticket' },
      { key: 'order_codes', label: 'Order Codes', icon: 'barcode' },
      { key: 'deposits', label: 'Deposits', icon: 'arrow-down' },
      { key: 'withdrawals', label: 'Withdrawals', icon: 'arrow-up' },
      { key: 'addresses', label: 'Addresses', icon: 'wallet' },
      { key: 'vip', label: 'VIP', icon: 'star' },
      { key: 'rankings', label: 'Rankings', icon: 'trending-up' },
      { key: 'settings', label: 'Settings', icon: 'settings' },
      { key: 'passwords', label: 'Passwords', icon: 'key' },
    ];
  return (
    <SafeAreaView style={styles.container}>
      {isAuthorized ? (
        <>
          <View style={styles.header}>
            <Text style={styles.title}>Admin Panel</Text>
            <TouchableOpacity
              onPress={async () => {
                (await logout(), router.replace('/login'));
              }}
            >
              <Ionicons name="log-out-outline" size={24} color="#FF5252" />
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            style={styles.tabScroll}
          >
            {tabs.map((e) => (
              <TouchableOpacity
                style={[styles.tab, activeTab === e.key && styles.tabActive]}
                onPress={() => setActiveTab(e.key)}
                key={e.key}
              >
                <Ionicons
                  name={e.icon}
                  size={20}
                  color={activeTab === e.key ? '#00A3FF' : '#666'}
                />
                <Text style={[styles.tabText, activeTab === e.key && styles.tabTextActive]}>
                  {e.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={styles.content}>
            {tabLoading && !refreshing && (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: '#0D1421CC',
                  zIndex: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ActivityIndicator size="large" color="#00A3FF" />
              </View>
            )}
            {(() => {
              if (tabLoading && 'rankings' !== activeTab)
                return (
                  <ActivityIndicator size="large" color="#00A3FF" style={{ marginTop: 100 }} />
                );
              switch (activeTab) {
                case 'dashboard':
                  return (
                    <ScrollView
                      style={styles.content}
                      refreshControl={
                        <RefreshControl
                          refreshing={refreshing}
                          onRefresh={handleRefresh}
                          tintColor="#00A3FF"
                        />
                      }
                    >
                      <View style={styles.dashboard}>
                        <View style={styles.statsGrid}>
                          <View style={styles.statCard}>
                            <Ionicons name="people" size={32} color="#00A3FF" />
                            <Text style={styles.statValue}>{stats?.total_users || 0}</Text>
                            <Text style={styles.statLabel}>Total Users</Text>
                          </View>
                          <View style={styles.statCard}>
                            <Ionicons name="arrow-down-circle" size={32} color="#00BFFF" />
                            <Text style={styles.statValue}>{stats?.total_deposits || 0}</Text>
                            <Text style={styles.statLabel}>Deposits</Text>
                          </View>
                          <View style={styles.statCard}>
                            <Ionicons name="arrow-up-circle" size={32} color="#FFD700" />
                            <Text style={styles.statValue}>{stats?.total_withdrawals || 0}</Text>
                            <Text style={styles.statLabel}>Withdrawals</Text>
                          </View>
                          <View style={styles.statCard}>
                            <Ionicons name="swap-horizontal" size={32} color="#FF69B4" />
                            <Text style={styles.statValue}>{stats?.total_trades || 0}</Text>
                            <Text style={styles.statLabel}>Trades</Text>
                          </View>
                        </View>
                        <View style={styles.pendingSection}>
                          <Text style={styles.sectionTitle}>Pending Actions</Text>
                          <TouchableOpacity
                            style={styles.pendingRow}
                            onPress={() => setActiveTab('deposits')}
                          >
                            <Text style={styles.pendingLabel}>Pending Deposits</Text>
                            <View style={styles.pendingBadge}>
                              <Text style={styles.pendingValue}>
                                {stats?.pending_deposits || 0}
                              </Text>
                            </View>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.pendingRow}
                            onPress={() => setActiveTab('withdrawals')}
                          >
                            <Text style={styles.pendingLabel}>Pending Withdrawals</Text>
                            <View style={styles.pendingBadge}>
                              <Text style={styles.pendingValue}>
                                {stats?.pending_withdrawals || 0}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </ScrollView>
                  );
                case 'users':
                  return (
                    <FlatList
                      data={filteredUsers}
                      keyExtractor={(e) => e.id}
                      style={[styles.content, { alignSelf: 'center' }]}
                      renderItem={({ item: e }) => (
                        <UserCard
                          user={e}
                          onDelete={openDeleteUserModal}
                          onAddBalance={(e) => {
                            (setSelectedUser(e), setShowAddBalanceModal(true));
                          }}
                          onSubBalance={(e) => {
                            (setSelectedUser(e), setShowSubBalanceModal(true));
                          }}
                          onResetPassword={(e) => {
                            (setPasswordUser(e), setNewPassword(''), setShowPasswordModal(true));
                          }}
                          onSetVip={(e) => {
                            (setVipUser(e),
                              setVipLevelInput(String(e.vip_level || 0)),
                              setShowVipModal(true));
                          }}
                        />
                      )}
                      ListHeaderComponent={
                        <View
                          style={[styles.searchContainer, { marginHorizontal: 16, marginTop: 16 }]}
                        >
                          <Ionicons
                            name="search"
                            size={20}
                            color="#666"
                            style={styles.searchIcon}
                          />
                          <TextInput
                            style={styles.searchInput}
                            placeholder="Search by Email or User ID"
                            placeholderTextColor="#666"
                            value={userSearch}
                            onChangeText={setUserSearch}
                          />
                          {'' !== userSearch && (
                            <TouchableOpacity onPress={() => setUserSearch('')}>
                              <Ionicons name="close-circle" size={20} color="#666" />
                            </TouchableOpacity>
                          )}
                        </View>
                      }
                      ListEmptyComponent={
                        <View style={{ paddingVertical: 60, alignItems: 'center' }}>
                          <Ionicons name="people-outline" size={60} color="#333" />
                          <Text
                            style={{
                              color: '#666',
                              textAlign: 'center',
                              marginTop: 16,
                              fontSize: 16,
                            }}
                          >
                            No users found
                          </Text>
                        </View>
                      }
                      refreshControl={
                        <RefreshControl
                          refreshing={refreshing}
                          onRefresh={handleRefresh}
                          tintColor="#00A3FF"
                        />
                      }
                      contentContainerStyle={{ paddingBottom: 100 }}
                    />
                  );
                case 'kyc':
                  return (
                    <FlatList
                      data={kycUsers}
                      keyExtractor={(e) => e.id}
                      style={[styles.content, { alignSelf: 'center' }]}
                      renderItem={({ item: e }) => (
                        <View
                          style={[
                            styles.listItem,
                            {
                              borderLeftWidth: 4,
                              borderLeftColor:
                                'verified' === kycFilter
                                  ? '#00C853'
                                  : 'rejected' === kycFilter
                                    ? '#FF5252'
                                    : '#FFD700',
                            },
                          ]}
                          key={e.id}
                        >
                          <View style={styles.listItemHeader}>
                            <Text style={styles.listItemTitle}>{e.email}</Text>
                            <View
                              style={{
                                backgroundColor:
                                  'verified' === kycFilter
                                    ? '#00C853'
                                    : 'rejected' === kycFilter
                                      ? '#FF5252'
                                      : '#FFD700',
                                paddingHorizontal: 8,
                                paddingVertical: 2,
                                borderRadius: 4,
                              }}
                            >
                              <Text
                                style={{
                                  color: 'pending' === kycFilter ? '#000' : '#FFF',
                                  fontSize: 10,
                                  fontWeight: 'bold',
                                }}
                              >
                                {kycFilter.toUpperCase()}
                              </Text>
                            </View>
                          </View>
                          <View
                            style={{
                              backgroundColor: '#0D1421',
                              padding: 12,
                              borderRadius: 12,
                              marginVertical: 12,
                            }}
                          >
                            <Text
                              style={{
                                color: '#00A3FF',
                                fontSize: 13,
                                fontWeight: 'bold',
                                marginBottom: 4,
                              }}
                            >
                              Biographical Data:
                            </Text>
                            <Text style={{ color: '#00A3FF', fontWeight: 'bold' }}>
                              {e.youth_cert_first_name} {e.youth_cert_last_name}
                            </Text>
                            <Text style={{ color: '#888', fontSize: 11, marginTop: 2 }}>
                              {e.email}
                            </Text>
                            <Text style={{ color: '#888', fontSize: 11 }}>
                              {'ID Numer: '}
                              {e.youth_cert_id_number || 'N/A'}
                            </Text>
                            <Text style={{ color: '#888', fontSize: 11 }}>
                              {'Date of Birth: '}
                              {e.youth_cert_dob || 'N/A'}
                            </Text>
                            <Text style={{ color: '#888', fontSize: 11 }}>
                              {'Residence: '}
                              {e.youth_cert_residence || 'N/A'}
                            </Text>
                            {e.kyc_rejection_reason && 'rejected' === kycFilter && (
                              <Text
                                style={{
                                  color: '#FF5252',
                                  fontSize: 13,
                                  marginTop: 4,
                                  fontWeight: 'bold',
                                }}
                              >
                                {'Reason: '}
                                {e.kyc_rejection_reason}
                              </Text>
                            )}
                          </View>
                          <View style={{ flexDirection: 'row', gap: 10 }}>
                            <TouchableOpacity
                              style={[styles.actionButton, { backgroundColor: '#00BFFF', flex: 1 }]}
                              onPress={async () => {
                                (setKycUser(e),
                                  setKycPhotos(null),
                                  setShowKycModal(true),
                                  setKycPhotosLoading(true));
                                try {
                                  const t = await adminAPI.getUserKycPhotos(e.id);
                                  (console.log('\ud83d\udcf7 KYC Photos loaded:', {
                                    idPhotoLength: t.data?.id_photo?.length || 0,
                                    selfieLength: t.data?.selfie_photo?.length || 0,
                                    hasId: !!t.data?.id_photo,
                                    hasSelfie: !!t.data?.selfie_photo,
                                  }),
                                    setKycPhotos(t.data));
                                } catch (e) {
                                  (console.error(
                                    '\u274c Failed to load KYC photos:',
                                    e.message || e,
                                  ),
                                    showAlert(
                                      'Error',
                                      `Failed to load documents: ${e.message || 'Unknown error'}`,
                                    ));
                                } finally {
                                  setKycPhotosLoading(false);
                                }
                              }}
                            >
                              <Ionicons name="eye" size={18} color="#FFF" />
                              <Text style={styles.actionButtonText}>View Docs</Text>
                            </TouchableOpacity>
                            {'pending' === kycFilter && (
                              <View style={{ flex: 2, flexDirection: 'column', gap: 6 }}>
                                <View style={{ flexDirection: 'row', gap: 6 }}>
                                  <TouchableOpacity
                                    style={[
                                      styles.actionButton,
                                      {
                                        backgroundColor: '#00A3FF20',
                                        borderColor: '#00A3FF',
                                        borderWidth: 1,
                                        flex: 1,
                                        paddingVertical: 6,
                                      },
                                    ]}
                                    onPress={() => approveBasicCert(e.id)}
                                  >
                                    <Text
                                      style={[
                                        styles.actionButtonText,
                                        { color: '#00A3FF', fontSize: 11 },
                                      ]}
                                    >
                                      Approve Basic
                                    </Text>
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    style={[
                                      styles.actionButton,
                                      {
                                        backgroundColor: '#BB86FC20',
                                        borderColor: '#BB86FC',
                                        borderWidth: 1,
                                        flex: 1,
                                        paddingVertical: 6,
                                      },
                                    ]}
                                    onPress={() => approveAdvancedCert(e.id)}
                                  >
                                    <Text
                                      style={[
                                        styles.actionButtonText,
                                        { color: '#BB86FC', fontSize: 11 },
                                      ]}
                                    >
                                      Approve Adv
                                    </Text>
                                  </TouchableOpacity>
                                </View>
                                <View style={{ flexDirection: 'row', gap: 6 }}>
                                  <TouchableOpacity
                                    style={[
                                      styles.actionButton,
                                      {
                                        backgroundColor: '#00C85320',
                                        borderColor: '#00C853',
                                        borderWidth: 1,
                                        flex: 1,
                                        paddingVertical: 6,
                                      },
                                    ]}
                                    onPress={() => approveFullCert(e.id)}
                                  >
                                    <Text
                                      style={[
                                        styles.actionButtonText,
                                        { color: '#00C853', fontSize: 11 },
                                      ]}
                                    >
                                      Approve All
                                    </Text>
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    style={[
                                      styles.actionButton,
                                      {
                                        backgroundColor: '#FF525220',
                                        borderColor: '#FF5252',
                                        borderWidth: 1,
                                        flex: 1,
                                        paddingVertical: 6,
                                      },
                                    ]}
                                    onPress={() => {
                                      (setKycUser(e), setShowRejectKycModal(true));
                                    }}
                                  >
                                    <Text
                                      style={[
                                        styles.actionButtonText,
                                        { color: '#FF5252', fontSize: 11 },
                                      ]}
                                    >
                                      Reject
                                    </Text>
                                  </TouchableOpacity>
                                </View>
                              </View>
                            )}
                            {'rejected' === kycFilter && (
                              <TouchableOpacity
                                style={[
                                  styles.actionButton,
                                  {
                                    backgroundColor: '#00C85330',
                                    borderColor: '#00C853',
                                    borderWidth: 1,
                                    flex: 1.2,
                                  },
                                ]}
                                onPress={() => approveFullCert(e.id)}
                              >
                                <Text style={[styles.actionButtonText, { color: '#00C853' }]}>
                                  Approve anyway
                                </Text>
                              </TouchableOpacity>
                            )}
                          </View>
                        </View>
                      )}
                      ListHeaderComponent={
                        <View style={{ padding: 16 }}>
                          <View
                            style={{
                              flexDirection: 'row',
                              backgroundColor: '#1A2332',
                              borderRadius: 12,
                              padding: 4,
                              marginBottom: 16,
                            }}
                          >
                            {['pending', 'verified', 'rejected'].map((e) => (
                              <TouchableOpacity
                                style={{
                                  flex: 1,
                                  paddingVertical: 10,
                                  alignItems: 'center',
                                  borderRadius: 10,
                                  backgroundColor:
                                    kycFilter === e
                                      ? 'pending' === e
                                        ? '#FFD700'
                                        : 'verified' === e
                                          ? '#00C853'
                                          : '#FF5252'
                                      : 'transparent',
                                }}
                                onPress={() => setKycFilter(e)}
                                key={e}
                              >
                                <Text
                                  style={{
                                    color:
                                      kycFilter === e
                                        ? 'pending' === e
                                          ? '#000'
                                          : '#FFF'
                                        : '#888',
                                    fontSize: 13,
                                    fontWeight: 'bold',
                                  }}
                                >
                                  {'pending' === e
                                    ? 'Pending'
                                    : 'verified' === e
                                      ? 'Verified'
                                      : 'Rejected'}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        </View>
                      }
                      ListEmptyComponent={
                        <View style={{ paddingVertical: 60, alignItems: 'center' }}>
                          <Ionicons name="shield-checkmark-outline" size={60} color="#333" />
                          <Text
                            style={{
                              color: '#666',
                              textAlign: 'center',
                              marginTop: 16,
                              fontSize: 16,
                            }}
                          >
                            {'No '}
                            {kycFilter}
                            {' requests found'}
                          </Text>
                        </View>
                      }
                      refreshControl={
                        <RefreshControl
                          refreshing={refreshing}
                          onRefresh={handleRefresh}
                          tintColor="#00A3FF"
                        />
                      }
                      contentContainerStyle={{ paddingBottom: 100 }}
                    />
                  );
                case 'coupons':
                  return (
                    <FlatList
                      data={coupons}
                      keyExtractor={(e) => e.id}
                      style={[styles.content, { alignSelf: 'center' }]}
                      renderItem={({ item: e }) => (
                        <View style={styles.couponItem}>
                          <View style={styles.couponHeader}>
                            <TouchableOpacity onPress={() => copyCoupon(e.code)}>
                              <Text style={styles.couponCode}>{e.code}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleDeleteCoupon(e.id)}>
                              <Ionicons name="trash" size={20} color="#FF5252" />
                            </TouchableOpacity>
                          </View>
                          <Text style={styles.couponAmount}>
                            ${e.amount} {e.currency}
                          </Text>
                          <Text
                            style={[
                              styles.couponStatus,
                              { color: e.is_active ? '#00A3FF' : '#FF5252' },
                            ]}
                          >
                            {e.is_active ? 'Active' : 'Redeemed'}
                          </Text>
                          <Text style={styles.couponExpiry}>
                            {'Expires: '}
                            {new Date(e.expires_at).toLocaleString()}
                          </Text>
                        </View>
                      )}
                      ListHeaderComponent={
                        <TouchableOpacity
                          style={[styles.createButton, { margin: 16 }]}
                          onPress={() => setShowCouponModal(true)}
                        >
                          <Ionicons name="add" size={20} color="#FFF" />
                          <Text style={styles.createButtonText}>Create Coupon</Text>
                        </TouchableOpacity>
                      }
                      ListEmptyComponent={
                        <Text
                          style={{
                            color: '#666',
                            textAlign: 'center',
                            marginTop: 40,
                            fontSize: 16,
                          }}
                        >
                          No coupons created
                        </Text>
                      }
                      refreshControl={
                        <RefreshControl
                          refreshing={refreshing}
                          onRefresh={handleRefresh}
                          tintColor="#00A3FF"
                        />
                      }
                      contentContainerStyle={{ paddingBottom: 100 }}
                    />
                  );
                case 'order_codes':
                  return (
                    <FlatList
                      data={orderCodes}
                      keyExtractor={(e) => e.id}
                      style={[styles.content, { alignSelf: 'center' }]}
                      renderItem={({ item: e }) => (
                        <View style={styles.couponItem}>
                          <View style={styles.couponHeader}>
                            <TouchableOpacity
                              onPress={async () => {
                                (await Clipboard.setStringAsync(e.code),
                                  showAlert('Copied', 'Order code copied'));
                              }}
                            >
                              <Text style={styles.couponCode}>{e.code}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleDeleteOrderCode(e.id)}>
                              <Ionicons name="trash" size={20} color="#FF5252" />
                            </TouchableOpacity>
                          </View>
                          <View style={styles.codeDetails}>
                            <Text style={styles.codeDetailText}>
                              {'Profit: '}
                              {e.profit_percent}%
                            </Text>
                            <Text style={styles.codeDetailText}>
                              {'Dur: '}
                              {e.duration_seconds}s
                            </Text>
                            <Text style={styles.codeDetailText}>
                              {e.symbol}
                              {' ('}
                              {e.action})
                            </Text>
                          </View>
                          <Text
                            style={[
                              styles.couponStatus,
                              { color: e.is_active ? '#00A3FF' : '#FF5252' },
                            ]}
                          >
                            {e.is_active ? 'Active' : 'Inactive'}
                          </Text>
                          <Text style={styles.couponExpiry}>
                            {'Expires: '}
                            {new Date(e.expires_at).toLocaleString()}
                          </Text>
                        </View>
                      )}
                      ListHeaderComponent={
                        <TouchableOpacity
                          style={[styles.createButton, { margin: 16 }]}
                          onPress={() => setShowOrderCodeModal(true)}
                        >
                          <Ionicons name="add-circle" size={20} color="#FFF" />
                          <Text style={styles.createButtonText}>Generate Order Code</Text>
                        </TouchableOpacity>
                      }
                      ListEmptyComponent={
                        <Text
                          style={{
                            color: '#666',
                            textAlign: 'center',
                            marginTop: 40,
                            fontSize: 16,
                          }}
                        >
                          No order codes found
                        </Text>
                      }
                      refreshControl={
                        <RefreshControl
                          refreshing={refreshing}
                          onRefresh={handleRefresh}
                          tintColor="#00A3FF"
                        />
                      }
                      contentContainerStyle={{ paddingBottom: 100 }}
                    />
                  );
                case 'deposits':
                  return (
                    <FlatList
                      data={deposits}
                      keyExtractor={(e) => e.id}
                      style={[styles.content, { alignSelf: 'center' }]}
                      renderItem={({ item: e }) => (
                        <View style={styles.listItem}>
                          <View style={styles.listItemHeader}>
                            <View>
                              <Text style={styles.listItemTitle}>
                                {e.amount} {e.currency}
                              </Text>
                              <Text style={{ color: '#00A3FF', fontSize: 12 }}>{e.email}</Text>
                            </View>
                            <Text
                              style={[
                                styles.statusBadge,
                                { color: 'confirmed' === e.status ? '#00A3FF' : '#FFD700' },
                              ]}
                            >
                              {e.status}
                            </Text>
                          </View>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              marginTop: 8,
                              gap: 8,
                            }}
                          >
                            <View
                              style={{
                                backgroundColor: '#1A2332',
                                paddingHorizontal: 8,
                                paddingVertical: 4,
                                borderRadius: 4,
                                borderWidth: 1,
                                borderColor: '#00A3FF',
                              }}
                            >
                              <Text style={{ color: '#00A3FF', fontSize: 10, fontWeight: 'bold' }}>
                                {e.network || 'TRC20'}
                              </Text>
                            </View>
                            <Text style={styles.listItemSubtitle}>{e.currency}</Text>
                          </View>
                          {'pending' === e.status && (
                            <View style={styles.actionButtons}>
                              <TouchableOpacity
                                style={styles.approveButton}
                                onPress={() => handleApproveDeposit(e.id)}
                              >
                                <Text style={styles.approveButtonText}>Approve</Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.rejectButton}
                                onPress={() => handleRejectDeposit(e.id)}
                              >
                                <Text style={styles.rejectButtonText}>Reject</Text>
                              </TouchableOpacity>
                            </View>
                          )}
                        </View>
                      )}
                      ListEmptyComponent={
                        <Text
                          style={{
                            color: '#666',
                            textAlign: 'center',
                            marginTop: 40,
                            fontSize: 16,
                          }}
                        >
                          No deposits found
                        </Text>
                      }
                      refreshControl={
                        <RefreshControl
                          refreshing={refreshing}
                          onRefresh={handleRefresh}
                          tintColor="#00A3FF"
                        />
                      }
                      contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                    />
                  );
                case 'withdrawals':
                  return renderWithdrawals();
                case 'addresses':
                  return (
                    <ScrollView
                      style={styles.content}
                      refreshControl={
                        <RefreshControl
                          refreshing={refreshing}
                          onRefresh={handleRefresh}
                          tintColor="#00A3FF"
                        />
                      }
                    >
                      <View style={styles.listContainer}>
                        <TouchableOpacity
                          style={styles.createButton}
                          onPress={() => setShowAddressModal(true)}
                        >
                          <Ionicons name="add" size={20} color="#FFF" />
                          <Text style={styles.createButtonText}>Add Address</Text>
                        </TouchableOpacity>
                        {addresses.map((e) => (
                          <View
                            style={[
                              styles.listItem,
                              {
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              },
                            ]}
                            key={e.id}
                          >
                            <View style={{ flex: 1, marginRight: 10 }}>
                              <View
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  marginBottom: 5,
                                }}
                              >
                                <View
                                  style={{
                                    backgroundColor: '#1A2332',
                                    paddingHorizontal: 8,
                                    paddingVertical: 4,
                                    borderRadius: 4,
                                    borderWidth: 1,
                                    borderColor: '#00A3FF',
                                  }}
                                >
                                  <Text
                                    style={{ color: '#00A3FF', fontSize: 10, fontWeight: 'bold' }}
                                  >
                                    {e.network}
                                  </Text>
                                </View>
                              </View>
                              <Text style={{ color: '#FFF', fontSize: 13 }} numberOfLines={1}>
                                {e.address}
                              </Text>
                            </View>
                            <TouchableOpacity
                              onPress={() => {
                                (console.log('\ud83d\udd25 DELETE PRESSED: ', e.id),
                                  handleDeleteAddress(e.id));
                              }}
                              hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                              style={{
                                padding: 10,
                                backgroundColor: '#2A1A1A',
                                borderRadius: 8,
                                justifyContent: 'center',
                                alignItems: 'center',
                              }}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="trash" size={22} color="#FF5252" />
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    </ScrollView>
                  );
                case 'vip':
                  return renderVip();
                case 'rankings':
                  return (
                    <ScrollView
                      style={styles.content}
                      refreshControl={
                        <RefreshControl
                          refreshing={refreshing}
                          onRefresh={handleRefresh}
                          tintColor="#00A3FF"
                        />
                      }
                    >
                      <View style={styles.dashboard}>
                        <Text style={styles.sectionTitle}>Referral Rankings</Text>
                        <View style={styles.searchContainer}>
                          <Ionicons
                            name="search"
                            size={20}
                            color="#666"
                            style={{ marginLeft: 12 }}
                          />
                          <TextInput
                            style={styles.searchInput}
                            placeholder="Search user..."
                            placeholderTextColor="#666"
                            value={rankingSearch}
                            onChangeText={(e) => {
                              (setRankingSearch(e), e || fetchRankings(''));
                            }}
                            onSubmitEditing={() => fetchRankings()}
                          />
                          {'' !== rankingSearch && (
                            <TouchableOpacity
                              onPress={() => {
                                (setRankingSearch(''), fetchRankings(''));
                              }}
                            >
                              <Ionicons
                                name="close-circle"
                                size={20}
                                color="#666"
                                style={{ marginRight: 12 }}
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                        <ScrollView
                          horizontal={true}
                          showsHorizontalScrollIndicator={false}
                          style={{ marginVertical: 12 }}
                        >
                          <TouchableOpacity
                            style={[styles.tierBtn, null === rankingFilter && styles.tierBtnActive]}
                            onPress={() => setRankingFilter(null)}
                          >
                            <Text
                              style={[
                                styles.tierText,
                                null === rankingFilter && styles.tierTextActive,
                              ]}
                            >
                              All
                            </Text>
                          </TouchableOpacity>
                          {[
                            { label: '5-100', min: 5, max: 100 },
                            { label: '100-200', min: 100, max: 200 },
                            { label: '200-500', min: 200, max: 500 },
                            { label: '500-1000', min: 500, max: 1e3 },
                            { label: '1000+', min: 1e3 },
                          ].map((e) => (
                            <TouchableOpacity
                              style={[
                                styles.tierBtn,
                                rankingFilter?.label === e.label && styles.tierBtnActive,
                              ]}
                              onPress={() => setRankingFilter(e)}
                              key={e.label}
                            >
                              <Text
                                style={[
                                  styles.tierText,
                                  rankingFilter?.label === e.label && styles.tierTextActive,
                                ]}
                              >
                                {e.label}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                        {rankingsLoading ? (
                          <ActivityIndicator
                            size="large"
                            color="#00A3FF"
                            style={{ marginTop: 40 }}
                          />
                        ) : (
                          <View style={styles.listContainer}>
                            {rankings.length > 0 ? (
                              rankings.map((e, t) => (
                                <View style={styles.listItem} key={e.id}>
                                  <View style={styles.listItemHeader}>
                                    <View
                                      style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        gap: 12,
                                      }}
                                    >
                                      <View
                                        style={[styles.rankBadge, t < 3 && styles.rankBadgeTop]}
                                      >
                                        <Text style={styles.rankText}>{t + 1}</Text>
                                      </View>
                                      <View>
                                        <Text style={styles.listItemTitle}>{e.email}</Text>
                                        <Text style={styles.listItemSubtitle}>
                                          {'ID: '}
                                          {e.user_id}
                                        </Text>
                                      </View>
                                    </View>
                                    <View style={styles.countBadge}>
                                      <Text style={styles.countValue}>{e.referral_count}</Text>
                                      <Text style={styles.countLabel}>referrals</Text>
                                    </View>
                                  </View>
                                </View>
                              ))
                            ) : (
                              <Text style={{ color: '#666', textAlign: 'center', marginTop: 40 }}>
                                No users found in this range
                              </Text>
                            )}
                          </View>
                        )}
                      </View>
                    </ScrollView>
                  );
                case 'settings':
                  return (
                    <ScrollView style={styles.content}>
                      <View style={styles.settingsContainer}>
                        <TouchableOpacity
                          style={styles.settingItem}
                          onPress={() => setShowSettingsModal(true)}
                        >
                          <Ionicons name="text" size={24} color="#00A3FF" />
                          <View style={styles.settingInfo}>
                            <Text style={styles.settingTitle}>{'App Name & Color'}</Text>
                            <Text style={styles.settingSubtitle}>
                              Change app name and primary color
                            </Text>
                          </View>
                          <Ionicons name="chevron-forward" size={20} color="#666" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.settingItem} onPress={pickLogo}>
                          <Ionicons name="image" size={24} color="#00BFFF" />
                          <View style={styles.settingInfo}>
                            <Text style={styles.settingTitle}>App Logo</Text>
                            <Text style={styles.settingSubtitle}>Upload a new logo</Text>
                          </View>
                          <Ionicons name="chevron-forward" size={20} color="#666" />
                        </TouchableOpacity>
                      </View>
                    </ScrollView>
                  );
                case 'passwords':
                  return (
                    <FlatList
                      data={filteredUsers}
                      keyExtractor={(e) => e.id}
                      style={[styles.content, { alignSelf: 'center' }]}
                      renderItem={({ item: e }) => (
                        <View style={styles.listItem}>
                          <View style={styles.listItemHeader}>
                            <View>
                              <Text style={styles.listItemTitle}>{e.email}</Text>
                              <Text style={{ color: '#00A3FF', fontSize: 12 }}>
                                {'ID: '}
                                {e.user_id || e.id}
                              </Text>
                            </View>
                            <TouchableOpacity
                              style={[
                                styles.actionButton,
                                { backgroundColor: '#00A3FF', paddingHorizontal: 16 },
                              ]}
                              onPress={() => {
                                (setPasswordUser(e),
                                  setNewPassword(''),
                                  setShowPasswordModal(true));
                              }}
                            >
                              <Ionicons name="key" size={16} color="#FFF" />
                              <Text style={styles.actionButtonText}>Reset Password</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      )}
                      ListHeaderComponent={
                        <View style={{ padding: 16 }}>
                          <Text style={styles.sectionTitle}>User Security Management</Text>
                          <Text style={styles.vipDescription}>
                            Search and reset user passwords directly. For security, current
                            passwords are encrypted and hidden.
                          </Text>
                          <View style={styles.searchContainer}>
                            <Ionicons
                              name="search"
                              size={20}
                              color="#666"
                              style={styles.searchIcon}
                            />
                            <TextInput
                              style={styles.searchInput}
                              placeholder="Search by Email or User ID"
                              placeholderTextColor="#666"
                              value={userSearch}
                              onChangeText={setUserSearch}
                            />
                          </View>
                        </View>
                      }
                      refreshControl={
                        <RefreshControl
                          refreshing={refreshing}
                          onRefresh={handleRefresh}
                          tintColor="#00A3FF"
                        />
                      }
                      contentContainerStyle={{ paddingBottom: 100 }}
                    />
                  );
                default:
                  return null;
              }
            })()}
          </View>
          <Modal visible={showVipModal} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Set VIP Level</Text>
                  <TouchableOpacity onPress={() => setShowVipModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.userEmail}>{vipUser?.email}</Text>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>VIP Level</Text>
                  <View style={styles.vipLevelButtons}>
                    {[0, 1, 2, 3, 4, 5].map((e) => (
                      <TouchableOpacity
                        style={[
                          styles.vipLevelButton,
                          vipLevelInput === String(e) && styles.vipLevelButtonActive,
                        ]}
                        onPress={() => setVipLevelInput(String(e))}
                        key={e}
                      >
                        <Text
                          style={[
                            styles.vipLevelButtonText,
                            vipLevelInput === String(e) && styles.vipLevelButtonTextActive,
                          ]}
                        >
                          VIP{e}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={async () => {
                    if (!vipUser) return;
                    const e = parseInt(vipLevelInput),
                      t = vipUser.id;
                    (setUsers((l) =>
                      l.map((l) =>
                        l.id === t || l.user_id === vipUser.user_id
                          ? Object.assign({}, l, { vip_level: e })
                          : l,
                      ),
                    ),
                      setShowVipModal(false),
                      setVipUser(null),
                      showAlert('Success', `VIP level set to ${vipLevelInput}`));
                    try {
                      await adminAPI.setUserVip(t, e);
                    } catch (e) {
                      (loadTab('users', true), showAlert('Error', 'Failed to set VIP level'));
                    }
                  }}
                >
                  <Text style={styles.modalButtonText}>VIP Seviyesini Kaydet</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          <Modal visible={showCouponModal} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Create Coupon</Text>
                  <TouchableOpacity onPress={() => setShowCouponModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Amount</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Enter amount"
                    placeholderTextColor="#666"
                    keyboardType="numeric"
                    value={couponForm.amount}
                    onChangeText={(e) =>
                      setCouponForm(Object.assign({}, couponForm, { amount: e }))
                    }
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Currency</Text>
                  <View style={styles.currencyButtons}>
                    {['USDT', 'BTC', 'ETH'].map((e) => (
                      <TouchableOpacity
                        style={[
                          styles.currencyButton,
                          couponForm.currency === e && styles.currencyButtonActive,
                        ]}
                        onPress={() =>
                          setCouponForm(Object.assign({}, couponForm, { currency: e }))
                        }
                        key={e}
                      >
                        <Text
                          style={[
                            styles.currencyButtonText,
                            couponForm.currency === e && styles.currencyButtonTextActive,
                          ]}
                        >
                          {e}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Expires In (Minutes)</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="e.g. 1440"
                    placeholderTextColor="#666"
                    keyboardType="numeric"
                    value={couponForm.hours}
                    onChangeText={(e) => setCouponForm(Object.assign({}, couponForm, { hours: e }))}
                  />
                </View>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={async () => {
                    if (!couponForm.amount || parseFloat(couponForm.amount) <= 0)
                      showAlert('Error', 'Please enter a valid amount');
                    else
                      try {
                        const e = await adminAPI.createCoupon(
                          parseFloat(couponForm.amount),
                          couponForm.currency,
                          parseInt(couponForm.hours) / 60,
                        );
                        (Alert.alert('Success', `Coupon created: ${e.data.coupon.code}`),
                          await Clipboard.setStringAsync(e.data.coupon.code),
                          setShowCouponModal(false),
                          setCouponForm({ amount: '', currency: 'USDT', hours: '24' }),
                          loadTab(activeTab, true));
                      } catch (e) {
                        Alert.alert('Error', e.response?.data?.detail || 'Failed to create coupon');
                      }
                  }}
                >
                  <Text style={styles.modalButtonText}>Create Coupon</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          <Modal visible={showOrderCodeModal} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Create Order Code</Text>
                  <TouchableOpacity onPress={() => setShowOrderCodeModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Code (Leave empty for random)</Text>
                    <TextInput
                      style={styles.modalInput}
                      placeholder="e.g. WINNER50"
                      placeholderTextColor="#666"
                      value={orderCodeForm.code}
                      onChangeText={(e) =>
                        setOrderCodeForm(Object.assign({}, orderCodeForm, { code: e }))
                      }
                    />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Profit Percentage (%)</Text>
                    <TextInput
                      style={styles.modalInput}
                      placeholder="10"
                      placeholderTextColor="#666"
                      keyboardType="numeric"
                      value={orderCodeForm.profit_percent}
                      onChangeText={(e) =>
                        setOrderCodeForm(Object.assign({}, orderCodeForm, { profit_percent: e }))
                      }
                    />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Trade Duration (Minutes)</Text>
                    <TextInput
                      style={styles.modalInput}
                      placeholder="e.g. 1"
                      placeholderTextColor="#666"
                      keyboardType="numeric"
                      value={orderCodeForm.duration_seconds}
                      onChangeText={(e) =>
                        setOrderCodeForm(Object.assign({}, orderCodeForm, { duration_seconds: e }))
                      }
                    />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Action</Text>
                    <View style={styles.currencyButtons}>
                      {['call', 'put'].map((e) => (
                        <TouchableOpacity
                          style={[
                            styles.currencyButton,
                            orderCodeForm.action === e && styles.currencyButtonActive,
                            orderCodeForm.action === e && {
                              borderColor: 'call' === e ? '#00C853' : '#FF5252',
                            },
                          ]}
                          onPress={() =>
                            setOrderCodeForm(Object.assign({}, orderCodeForm, { action: e }))
                          }
                          key={e}
                        >
                          <Text
                            style={[
                              styles.currencyButtonText,
                              orderCodeForm.action === e && {
                                color: 'call' === e ? '#00C853' : '#FF5252',
                              },
                            ]}
                          >
                            {e.toUpperCase()}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Expires In (Minutes)</Text>
                    <TextInput
                      style={styles.modalInput}
                      placeholder="e.g. 60"
                      placeholderTextColor="#666"
                      keyboardType="numeric"
                      value={orderCodeForm.hours}
                      onChangeText={(e) =>
                        setOrderCodeForm(Object.assign({}, orderCodeForm, { hours: e }))
                      }
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.modalButton}
                    onPress={async () => {
                      try {
                        const e = await adminAPI.createOrderCode({
                          code: orderCodeForm.code || undefined,
                          profit_percent: parseFloat(orderCodeForm.profit_percent),
                          duration_seconds: 60 * parseInt(orderCodeForm.duration_seconds),
                          expires_in_minutes: parseInt(orderCodeForm.hours) || 1440,
                          symbol: orderCodeForm.symbol,
                          action: orderCodeForm.action,
                        });
                        (Alert.alert('Success', `Order code created: ${e.data.order_code.code}`),
                          setShowOrderCodeModal(false),
                          setOrderCodeForm({
                            code: '',
                            profit_percent: '10',
                            duration_seconds: '60',
                            hours: '24',
                            symbol: 'BTC/USDT',
                            action: 'call',
                          }),
                          loadTab(activeTab, true));
                      } catch (e) {
                        Alert.alert(
                          'Error',
                          e.response?.data?.detail || 'Failed to create order code',
                        );
                      }
                    }}
                  >
                    <Text style={styles.modalButtonText}>Generate Code</Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </View>
          </Modal>
          <Modal visible={showAddressModal} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Add Deposit Address</Text>
                  <TouchableOpacity onPress={() => setShowAddressModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Network</Text>
                  <View style={styles.networkButtons}>
                    {['TRC20', 'ERC20'].map((e) => (
                      <TouchableOpacity
                        style={[
                          styles.networkButton,
                          addressForm.network === e && styles.networkButtonActive,
                        ]}
                        onPress={() =>
                          setAddressForm(Object.assign({}, addressForm, { network: e }))
                        }
                        key={e}
                      >
                        <Text
                          style={[
                            styles.networkButtonText,
                            addressForm.network === e && styles.networkButtonTextActive,
                          ]}
                        >
                          {e}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Address</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Enter wallet address"
                    placeholderTextColor="#666"
                    value={addressForm.address}
                    onChangeText={(e) =>
                      setAddressForm(Object.assign({}, addressForm, { address: e }))
                    }
                  />
                </View>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={async () => {
                    if (addressForm.address.trim())
                      try {
                        (await adminAPI.createDepositAddress(
                          addressForm.network,
                          addressForm.address,
                        ),
                          Alert.alert('Success', 'Deposit address created'),
                          setShowAddressModal(false),
                          setAddressForm({ network: 'TRC20', address: '' }),
                          loadTab(activeTab, true));
                      } catch (e) {
                        Alert.alert(
                          'Error',
                          e.response?.data?.detail || 'Failed to create address',
                        );
                      }
                    else Alert.alert('Error', 'Please enter an address');
                  }}
                >
                  <Text style={styles.modalButtonText}>Add Address</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          <Modal visible={showSettingsModal} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>App Settings</Text>
                  <TouchableOpacity onPress={() => setShowSettingsModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>App Name</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="FTXCOIN"
                    placeholderTextColor="#666"
                    value={settingsForm.app_name}
                    onChangeText={(e) =>
                      setSettingsForm(Object.assign({}, settingsForm, { app_name: e }))
                    }
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Primary Color (HEX)</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="#00C853"
                    placeholderTextColor="#666"
                    value={settingsForm.primary_color}
                    onChangeText={(e) =>
                      setSettingsForm(Object.assign({}, settingsForm, { primary_color: e }))
                    }
                  />
                </View>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={async () => {
                    try {
                      (await adminAPI.updateSettings(
                        settingsForm.app_name || undefined,
                        settingsForm.primary_color || undefined,
                      ),
                        Alert.alert('Success', 'Settings updated'),
                        setShowSettingsModal(false));
                    } catch (e) {
                      Alert.alert('Error', 'Failed to update settings');
                    }
                  }}
                >
                  <Text style={styles.modalButtonText}>Save Settings</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          <Modal visible={showAddBalanceModal} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Add Balance</Text>
                  <TouchableOpacity onPress={() => setShowAddBalanceModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.userEmail}>{selectedUser?.email}</Text>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Amount</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Enter amount"
                    placeholderTextColor="#666"
                    keyboardType="numeric"
                    value={balanceForm.amount}
                    onChangeText={(e) =>
                      setBalanceForm(Object.assign({}, balanceForm, { amount: e }))
                    }
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Currency</Text>
                  <View style={styles.currencyButtons}>
                    {['USDT', 'BTC', 'ETH', 'TRX'].map((e) => (
                      <TouchableOpacity
                        style={[
                          styles.currencyButton,
                          balanceForm.currency === e && styles.currencyButtonActive,
                        ]}
                        onPress={() =>
                          setBalanceForm(Object.assign({}, balanceForm, { currency: e }))
                        }
                        key={e}
                      >
                        <Text
                          style={[
                            styles.currencyButtonText,
                            balanceForm.currency === e && styles.currencyButtonTextActive,
                          ]}
                        >
                          {e}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={async () => {
                    if (!balanceForm.amount || parseFloat(balanceForm.amount) <= 0)
                      return void Alert.alert('Error', 'Please enter a valid amount');
                    const e = [...users],
                      t = parseFloat(balanceForm.amount),
                      l = balanceForm.currency,
                      r = selectedUser.id;
                    (setUsers((e) =>
                      e.map((e) => {
                        if (e.id === r || e.user_id === selectedUser.user_id) {
                          const r = Object.assign({}, e.wallet);
                          return ((r[l] = (r[l] || 0) + t), Object.assign({}, e, { wallet: r }));
                        }
                        return e;
                      }),
                    ),
                      setShowAddBalanceModal(false),
                      setBalanceForm({ amount: '', currency: 'USDT' }),
                      setSelectedUser(null),
                      showAlert('Success', `Added ${t} ${l} to user`));
                    try {
                      await adminAPI.addUserBalance(r, t, l);
                    } catch (t) {
                      (setUsers(e),
                        showAlert('Error', t.response?.data?.detail || 'Failed to add balance'));
                    }
                  }}
                >
                  <Text style={styles.modalButtonText}>Add Balance</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          <Modal visible={showSubBalanceModal} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Subtract Balance</Text>
                  <TouchableOpacity onPress={() => setShowSubBalanceModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.userEmail}>{selectedUser?.email}</Text>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Amount (to deduct)</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Enter amount to subtract"
                    placeholderTextColor="#666"
                    keyboardType="numeric"
                    value={balanceForm.amount}
                    onChangeText={(e) =>
                      setBalanceForm(Object.assign({}, balanceForm, { amount: e }))
                    }
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Currency</Text>
                  <View style={styles.currencyButtons}>
                    {['USDT', 'BTC', 'ETH', 'TRX'].map((e) => (
                      <TouchableOpacity
                        style={[
                          styles.currencyButton,
                          balanceForm.currency === e && styles.currencyButtonActive,
                        ]}
                        onPress={() =>
                          setBalanceForm(Object.assign({}, balanceForm, { currency: e }))
                        }
                        key={e}
                      >
                        <Text
                          style={[
                            styles.currencyButtonText,
                            balanceForm.currency === e && styles.currencyButtonTextActive,
                          ]}
                        >
                          {e}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: '#FF5252' }]}
                  onPress={async () => {
                    if (!balanceForm.amount || parseFloat(balanceForm.amount) <= 0)
                      return void Alert.alert('Error', 'Please enter a valid amount');
                    const e = [...users],
                      t = parseFloat(balanceForm.amount),
                      l = balanceForm.currency,
                      r = selectedUser.id;
                    (setUsers((e) =>
                      e.map((e) => {
                        if (e.id === r || e.user_id === selectedUser.user_id) {
                          const r = Object.assign({}, e.wallet);
                          return (
                            (r[l] = Math.max(0, (r[l] || 0) - t)),
                            Object.assign({}, e, { wallet: r })
                          );
                        }
                        return e;
                      }),
                    ),
                      setShowSubBalanceModal(false),
                      setBalanceForm({ amount: '', currency: 'USDT' }),
                      setSelectedUser(null),
                      showAlert('Success', `Subtracted ${t} ${l} from user`));
                    try {
                      await adminAPI.subtractUserBalance(r, t, l);
                    } catch (t) {
                      (setUsers(e),
                        showAlert(
                          'Error',
                          t.response?.data?.detail || 'Failed to subtract balance',
                        ));
                    }
                  }}
                >
                  <Text style={styles.modalButtonText}>Subtract Balance</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          <Modal visible={showKycModal} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={[styles.modalContent, { height: '80%', padding: 0 }]}>
                <View
                  style={[
                    styles.modalHeader,
                    { padding: 16, borderBottomWidth: 1, borderBottomColor: '#2A3A4A' },
                  ]}
                >
                  <Text style={styles.modalTitle}>Verification Assets</Text>
                  <TouchableOpacity onPress={() => setShowKycModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <ScrollView style={{ flex: 1, padding: 16 }}>
                  {kycPhotosLoading ? (
                    <View style={{ marginTop: 100, alignItems: 'center' }}>
                      <ActivityIndicator size="large" color="#00A3FF" />
                      <Text style={{ color: '#AAA', marginTop: 16, textAlign: 'center' }}>
                        Loading high resolution documents...{'\n'}
                        <Text style={{ color: '#666', fontSize: 11 }}>
                          This may take a few seconds
                        </Text>
                      </Text>
                    </View>
                  ) : (
                    kycUser && (
                      <>
                        <Text
                          style={{
                            color: '#00A3FF',
                            fontSize: 16,
                            fontWeight: '700',
                            marginBottom: 4,
                          }}
                        >
                          {kycUser.youth_cert_first_name || 'Unknown'}{' '}
                          {kycUser.youth_cert_last_name || ''}
                        </Text>
                        <Text style={{ color: '#888', marginBottom: 20 }}>
                          {'ID: '}
                          {kycUser.youth_cert_id_number || 'N/A'}
                          {' | DOB: '}
                          {kycUser.youth_cert_dob || 'N/A'}
                        </Text>
                        <Text style={{ color: '#FFF', marginBottom: 8, fontWeight: '600' }}>
                          1. ID Card Photo (Front):
                        </Text>
                        {kycPhotos?.id_photo ? (
                          <Image
                            source={{ uri: `data:image/jpeg;base64,${kycPhotos.id_photo}` }}
                            style={{
                              width: '100%',
                              height: 250,
                              borderRadius: 12,
                              backgroundColor: '#0D1421',
                              marginBottom: 24,
                            }}
                            resizeMode="contain"
                          />
                        ) : (
                          <Text style={{ color: '#FF5252', marginBottom: 24 }}>
                            ⚠️ No ID photo provided
                          </Text>
                        )}
                        <Text style={{ color: '#FFF', marginBottom: 8, fontWeight: '600' }}>
                          2. Selfie with ID Photo:
                        </Text>
                        {kycPhotos?.selfie_photo ? (
                          <Image
                            source={{ uri: `data:image/jpeg;base64,${kycPhotos.selfie_photo}` }}
                            style={{
                              width: '100%',
                              height: 400,
                              borderRadius: 12,
                              backgroundColor: '#0D1421',
                              marginBottom: 24,
                            }}
                            resizeMode="contain"
                          />
                        ) : (
                          <Text style={{ color: '#FF5252', marginBottom: 24 }}>
                            ⚠️ No selfie provided
                          </Text>
                        )}
                      </>
                    )
                  )}
                </ScrollView>
                <View
                  style={{
                    padding: 16,
                    borderTopWidth: 1,
                    borderTopColor: '#2A3A4A',
                    flexDirection: 'row',
                    gap: 12,
                  }}
                >
                  <TouchableOpacity
                    style={[styles.modalButton, { flex: 1, backgroundColor: '#00A3FF' }]}
                    onPress={async () => {
                      (await approveFullCert(kycUser.id), setShowKycModal(false));
                    }}
                  >
                    <Text style={styles.modalButtonText}>Approve All</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, { flex: 1, backgroundColor: '#FF5252' }]}
                    onPress={() => setShowRejectKycModal(true)}
                  >
                    <Text style={styles.modalButtonText}>Reject</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, { flex: 1, backgroundColor: '#4A5A6A' }]}
                    onPress={() => setShowKycModal(false)}
                  >
                    <Text style={styles.modalButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
          <Modal visible={showRejectKycModal} animationType="fade" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Reject Verification</Text>
                  <TouchableOpacity onPress={() => setShowRejectKycModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <Text style={{ color: '#AAA', marginBottom: 16 }}>
                  {'Reason for rejecting '}
                  {kycUser?.email}:
                </Text>
                <TextInput
                  style={[styles.modalInput, { height: 100, textAlignVertical: 'top' }]}
                  placeholder="e.g. ID photo is blurry, Please retake"
                  placeholderTextColor="#666"
                  multiline={true}
                  value={rejectReason}
                  onChangeText={setRejectReason}
                />
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: '#FF5252', marginTop: 16 }]}
                  onPress={async () => {
                    if (!kycUser || !rejectReason.trim())
                      return void showAlert('Error', 'Please provide a reason for rejection');
                    const e = kycUser.id;
                    (setUsers((t) =>
                      t.map((t) =>
                        t.id === e
                          ? Object.assign({}, t, {
                              youth_cert_pending: false,
                              advanced_cert_pending: false,
                              kyc_rejection_reason: rejectReason,
                            })
                          : t,
                      ),
                    ),
                      setShowKycModal(false),
                      setRejectReason(''));
                    try {
                      (await adminAPI.rejectKyc(e, rejectReason),
                        showAlert('Rejected', 'Verification request rejected'));
                    } catch (e) {
                      (loadTab(activeTab, true), showAlert('Error', 'Failed to reject KYC'));
                    }
                  }}
                >
                  <Text style={styles.modalButtonText}>Confirm Rejection</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          <Modal visible={showDeleteUserModal} animationType="fade" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: '#FF5252' }]}>Confirm Deletion</Text>
                  <TouchableOpacity onPress={() => setShowDeleteUserModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <Text
                  style={{ color: '#FFF', fontSize: 16, textAlign: 'center', marginVertical: 20 }}
                >
                  Are you sure you want to delete{'\n'}
                  <Text style={{ color: '#FFD700', fontWeight: 'bold' }}>
                    {userToDelete?.email}
                  </Text>
                  ?
                </Text>
                <Text
                  style={{ color: '#AAA', fontSize: 13, textAlign: 'center', marginBottom: 20 }}
                >
                  This action is permanent and cannot be undone. All wallet data and trades will be
                  lost.
                </Text>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <TouchableOpacity
                    style={[styles.modalButton, { flex: 1, backgroundColor: '#333' }]}
                    onPress={() => setShowDeleteUserModal(false)}
                  >
                    <Text style={styles.modalButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, { flex: 1, backgroundColor: '#FF5252' }]}
                    onPress={async () => {
                      if (!userToDelete) return;
                      const e = Object.assign({}, userToDelete);
                      (setUsers((t) => t.filter((t) => t.id !== e.id)),
                        setShowDeleteUserModal(false),
                        setUserToDelete(null),
                        Alert.alert('Success', 'User has been deleted'));
                      try {
                        await adminAPI.deleteUser(e.id);
                      } catch (t) {
                        (setUsers((t) => [...t, e]), Alert.alert('Error', 'Failed to delete user'));
                      }
                    }}
                  >
                    <Text style={styles.modalButtonText}>Confirm Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
          <Modal visible={showPasswordModal} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Reset User Password</Text>
                  <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.userEmail}>{passwordUser?.email}</Text>
                <Text style={{ color: '#888', marginBottom: 20 }}>
                  {'Setting a new password for User ID: '}
                  {passwordUser?.user_id}
                </Text>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>New Password (Min 6 chars)</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Enter new secure password"
                    placeholderTextColor="#666"
                    secureTextEntry={true}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={newPassword}
                    onChangeText={setNewPassword}
                  />
                </View>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: '#00A3FF' }]}
                  onPress={async () => {
                    if (!newPassword || newPassword.length < 6)
                      showAlert('Error', 'Password must be at least 6 characters');
                    else
                      try {
                        (await adminAPI.resetUserPassword(passwordUser.id, newPassword.trim()),
                          showAlert('Success', 'User password has been updated'),
                          setShowPasswordModal(false),
                          setNewPassword(''));
                      } catch (e) {
                        showAlert('Error', 'Failed to update password');
                      }
                  }}
                >
                  <Text style={styles.modalButtonText}>Update Password</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          <Modal visible={alertState.visible} animationType="fade" transparent={true}>
            <View style={styles.modalOverlay}>
              <View
                style={[
                  styles.modalContent,
                  { maxWidth: 350, alignSelf: 'center', borderRadius: 20, marginBottom: '20%' },
                ]}
              >
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{alertState.title}</Text>
                  <TouchableOpacity
                    onPress={() => setAlertState({ visible: false, title: '', message: '' })}
                  >
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                  <View
                    style={[
                      styles.avatar,
                      {
                        width: 70,
                        height: 70,
                        backgroundColor: alertState.title.toLowerCase().includes('success')
                          ? '#00C85322'
                          : '#FF525222',
                        marginBottom: 16,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        alertState.title.toLowerCase().includes('success')
                          ? 'checkmark-circle'
                          : 'alert-circle'
                      }
                      size={40}
                      color={
                        alertState.title.toLowerCase().includes('success') ? '#00C853' : '#FF5252'
                      }
                    />
                  </View>
                  <Text style={{ color: '#FFF', fontSize: 16, textAlign: 'center' }}>
                    {alertState.message}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.modalButton,
                    {
                      backgroundColor: alertState.title.toLowerCase().includes('success')
                        ? '#00C853'
                        : '#FF5252',
                    },
                  ]}
                  onPress={() => setAlertState({ visible: false, title: '', message: '' })}
                >
                  <Text style={styles.modalButtonText}>OK</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          <Modal visible={showReferralsModal} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
              <View style={[styles.modalContent, { maxHeight: '90%' }]}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>User Referrals</Text>
                  <TouchableOpacity onPress={() => setShowReferralsModal(false)}>
                    <Ionicons name="close" size={24} color="#FFF" />
                  </TouchableOpacity>
                </View>
                <Text style={{ color: '#FFF', fontSize: 16, marginBottom: 4 }}>
                  <Text style={{ fontWeight: 'bold', color: '#FFD700' }}>Inviter:</Text>{' '}
                  {referralInviter?.email}
                </Text>
                <View style={{ flex: 1, marginTop: 16 }}>
                  <FlatList
                    data={users.filter((e) => e.referred_by === referralInviter?.id)}
                    keyExtractor={(e) => e.id}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                      <Text style={{ color: '#888', textAlign: 'center', marginTop: 40 }}>
                        This user has not invited anyone yet.
                      </Text>
                    }
                    renderItem={({ item: e }) => {
                      const t = e.wallet?.USDT || 0,
                        l = t >= 300;
                      return (
                        <View
                          style={{
                            backgroundColor: '#0D1421',
                            padding: 16,
                            borderRadius: 12,
                            marginBottom: 12,
                            borderLeftWidth: 4,
                            borderLeftColor: l ? '#00C853' : '#FF5252',
                          }}
                        >
                          <View
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                            }}
                          >
                            <View>
                              <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{e.email}</Text>
                              <Text style={{ color: '#00A3FF', fontSize: 12, marginTop: 4 }}>
                                {'ID: '}
                                {e.user_id}
                              </Text>
                            </View>
                            <View
                              style={{
                                backgroundColor: l ? '#00C85320' : '#FF525220',
                                paddingHorizontal: 8,
                                paddingVertical: 4,
                                borderRadius: 4,
                              }}
                            >
                              <Text
                                style={{
                                  color: l ? '#00C853' : '#FF5252',
                                  fontSize: 10,
                                  fontWeight: 'bold',
                                }}
                              >
                                {l ? 'ACTIVE' : 'INACTIVE'}
                              </Text>
                            </View>
                          </View>
                          <View
                            style={{
                              marginTop: 12,
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <Text style={{ color: '#AAA', fontSize: 13 }}>
                              {'Balance: '}
                              <Text style={{ color: '#FFF', fontWeight: 'bold' }}>
                                ${t.toFixed(2)}
                                {' USDT'}
                              </Text>
                            </Text>
                          </View>
                        </View>
                      );
                    }}
                  />
                </View>
              </View>
            </View>
          </Modal>
        </>
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#00A3FF" />
          <Text style={{ color: '#888', marginTop: 16, fontSize: 14 }}>Verifying access...</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
