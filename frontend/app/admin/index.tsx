import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { adminAPI } from '../../src/services/api';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';

type TabType = 'dashboard' | 'users' | 'coupons' | 'deposits' | 'withdrawals' | 'addresses' | 'vip' | 'settings';

export default function AdminPanel() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});

  // Modal states
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAddBalanceModal, setShowAddBalanceModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  // Form states
  const [couponForm, setCouponForm] = useState({ amount: '', currency: 'USDT', hours: '24' });
  const [addressForm, setAddressForm] = useState({ network: 'TRC20', address: '' });
  const [settingsForm, setSettingsForm] = useState({ app_name: '', primary_color: '' });
  const [balanceForm, setBalanceForm] = useState({ amount: '', currency: 'USDT' });
  const [vipSettings, setVipSettings] = useState({ vip1: '5', vip2: '15', vip3: '30', vip4: '50', vip5: '100' });
  const [showVipModal, setShowVipModal] = useState(false);
  const [selectedUserForVip, setSelectedUserForVip] = useState<any>(null);
  const [selectedVipLevel, setSelectedVipLevel] = useState('0');

  useEffect(() => {
    // Wait for auth to load before checking
    const checkAuth = async () => {
      if (user === null) {
        // Still loading, wait
        return;
      }
      if (!user?.is_admin) {
        router.replace('/login');
        return;
      }
      loadData();
    };
    checkAuth();
  }, [user]);

  const loadData = async () => {
    try {
      const [statsRes, usersRes, couponsRes, depositsRes, withdrawalsRes, addressesRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers(),
        adminAPI.getCoupons(),
        adminAPI.getDeposits(),
        adminAPI.getWithdrawals(),
        adminAPI.getDepositAddresses(),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.users);
      setCoupons(couponsRes.data.coupons);
      setDeposits(depositsRes.data.deposits);
      setWithdrawals(withdrawalsRes.data.withdrawals);
      setAddresses(addressesRes.data.addresses);
    } catch (error) {
      console.error('Error loading admin data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const handleCreateCoupon = async () => {
    if (!couponForm.amount || parseFloat(couponForm.amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    try {
      const response = await adminAPI.createCoupon(
        parseFloat(couponForm.amount),
        couponForm.currency,
        parseInt(couponForm.hours)
      );
      Alert.alert('Success', `Coupon created: ${response.data.coupon.code}`);
      await Clipboard.setStringAsync(response.data.coupon.code);
      setShowCouponModal(false);
      setCouponForm({ amount: '', currency: 'USDT', hours: '24' });
      loadData();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to create coupon');
    }
  };

  const handleDeleteCoupon = async (couponId: string) => {
    Alert.alert('Delete Coupon', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminAPI.deleteCoupon(couponId);
            loadData();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete coupon');
          }
        },
      },
    ]);
  };

  const handleCreateAddress = async () => {
    if (!addressForm.address.trim()) {
      Alert.alert('Error', 'Please enter an address');
      return;
    }

    try {
      await adminAPI.createDepositAddress(addressForm.network, addressForm.address);
      Alert.alert('Success', 'Deposit address created');
      setShowAddressModal(false);
      setAddressForm({ network: 'TRC20', address: '' });
      loadData();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to create address');
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    Alert.alert('Delete Address', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminAPI.deleteDepositAddress(addressId);
            loadData();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete address');
          }
        },
      },
    ]);
  };

  const handleApproveDeposit = async (depositId: string) => {
    try {
      await adminAPI.approveDeposit(depositId);
      Alert.alert('Success', 'Deposit approved');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to approve deposit');
    }
  };

  const handleApproveWithdrawal = async (withdrawalId: string) => {
    try {
      await adminAPI.approveWithdrawal(withdrawalId);
      Alert.alert('Success', 'Withdrawal approved');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to approve withdrawal');
    }
  };

  const handleRejectWithdrawal = async (withdrawalId: string) => {
    try {
      await adminAPI.rejectWithdrawal(withdrawalId);
      Alert.alert('Success', 'Withdrawal rejected and refunded');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to reject withdrawal');
    }
  };

  const handleUpdateSettings = async () => {
    try {
      await adminAPI.updateSettings(settingsForm.app_name || undefined, settingsForm.primary_color || undefined);
      Alert.alert('Success', 'Settings updated');
      setShowSettingsModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to update settings');
    }
  };

  const handleAddBalance = async () => {
    if (!balanceForm.amount || parseFloat(balanceForm.amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    try {
      await adminAPI.addUserBalance(selectedUser.id, parseFloat(balanceForm.amount), balanceForm.currency);
      Alert.alert('Success', `Added ${balanceForm.amount} ${balanceForm.currency} to user`);
      setShowAddBalanceModal(false);
      setBalanceForm({ amount: '', currency: 'USDT' });
      setSelectedUser(null);
      loadData();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to add balance');
    }
  };

  const handleUploadLogo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      try {
        const formData = new FormData();
        const uri = result.assets[0].uri;
        const filename = uri.split('/').pop() || 'logo.jpg';
        const match = /\.([\w]+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';
        
        formData.append('file', {
          uri,
          name: filename,
          type,
        } as any);

        await adminAPI.uploadLogo(formData);
        Alert.alert('Success', 'Logo updated');
      } catch (error) {
        Alert.alert('Error', 'Failed to upload logo');
      }
    }
  };

  const copyCouponCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    Alert.alert('Copied', 'Coupon code copied to clipboard');
  };

  const renderDashboard = () => (
    <View style={styles.dashboard}>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Ionicons name="people" size={32} color="#00C853" />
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
        <View style={styles.pendingRow}>
          <Text style={styles.pendingLabel}>Pending Deposits</Text>
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingValue}>{stats?.pending_deposits || 0}</Text>
          </View>
        </View>
        <View style={styles.pendingRow}>
          <Text style={styles.pendingLabel}>Pending Withdrawals</Text>
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingValue}>{stats?.pending_withdrawals || 0}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderUsers = () => (
    <View style={styles.listContainer}>
      {users.map((u) => (
        <View key={u.id} style={styles.listItem}>
          <View style={styles.listItemHeader}>
            <Text style={styles.listItemTitle}>{u.email}</Text>
            {u.is_admin && <Text style={styles.adminBadge}>ADMIN</Text>}
          </View>
          <Text style={styles.listItemSubtitle}>
            USDT: {(u.wallet?.USDT || 0).toFixed(2)}
          </Text>
          <TouchableOpacity
            style={styles.addBalanceButton}
            onPress={() => {
              setSelectedUser(u);
              setShowAddBalanceModal(true);
            }}
          >
            <Text style={styles.addBalanceText}>Add Balance</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderCoupons = () => (
    <View style={styles.listContainer}>
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => setShowCouponModal(true)}
      >
        <Ionicons name="add" size={20} color="#FFF" />
        <Text style={styles.createButtonText}>Create Coupon</Text>
      </TouchableOpacity>

      {coupons.map((coupon) => (
        <View key={coupon.id} style={styles.couponItem}>
          <View style={styles.couponHeader}>
            <TouchableOpacity onPress={() => copyCouponCode(coupon.code)}>
              <Text style={styles.couponCode}>{coupon.code}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDeleteCoupon(coupon.id)}>
              <Ionicons name="trash" size={20} color="#FF5252" />
            </TouchableOpacity>
          </View>
          <Text style={styles.couponAmount}>
            {coupon.amount} {coupon.currency}
          </Text>
          <Text style={[
            styles.couponStatus,
            { color: coupon.is_used ? '#FF5252' : '#00C853' }
          ]}>
            {coupon.is_used ? 'Used' : 'Active'}
          </Text>
          <Text style={styles.couponExpiry}>
            Expires: {new Date(coupon.expires_at).toLocaleString()}
          </Text>
        </View>
      ))}
    </View>
  );

  const renderDeposits = () => (
    <View style={styles.listContainer}>
      {deposits.map((deposit) => (
        <View key={deposit.id} style={styles.listItem}>
          <View style={styles.listItemHeader}>
            <Text style={styles.listItemTitle}>
              {deposit.amount} {deposit.currency}
            </Text>
            <Text style={[
              styles.statusBadge,
              { color: deposit.status === 'confirmed' ? '#00C853' : '#FFD700' }
            ]}>
              {deposit.status}
            </Text>
          </View>
          <Text style={styles.listItemSubtitle}>{deposit.network}</Text>
          {deposit.status === 'pending' && (
            <TouchableOpacity
              style={styles.approveButton}
              onPress={() => handleApproveDeposit(deposit.id)}
            >
              <Text style={styles.approveButtonText}>Approve</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </View>
  );

  const renderWithdrawals = () => (
    <View style={styles.listContainer}>
      {withdrawals.map((withdrawal) => (
        <View key={withdrawal.id} style={styles.listItem}>
          <View style={styles.listItemHeader}>
            <Text style={styles.listItemTitle}>
              {withdrawal.amount} {withdrawal.currency}
            </Text>
            <Text style={[
              styles.statusBadge,
              { color: withdrawal.status === 'completed' ? '#00C853' : withdrawal.status === 'rejected' ? '#FF5252' : '#FFD700' }
            ]}>
              {withdrawal.status}
            </Text>
          </View>
          <Text style={styles.listItemSubtitle} numberOfLines={1}>
            {withdrawal.address}
          </Text>
          {withdrawal.status === 'pending' && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.approveButton}
                onPress={() => handleApproveWithdrawal(withdrawal.id)}
              >
                <Text style={styles.approveButtonText}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.rejectButton}
                onPress={() => handleRejectWithdrawal(withdrawal.id)}
              >
                <Text style={styles.rejectButtonText}>Reject</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}
    </View>
  );

  const renderAddresses = () => (
    <View style={styles.listContainer}>
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => setShowAddressModal(true)}
      >
        <Ionicons name="add" size={20} color="#FFF" />
        <Text style={styles.createButtonText}>Add Address</Text>
      </TouchableOpacity>

      {addresses.map((addr) => (
        <View key={addr.id} style={styles.listItem}>
          <View style={styles.listItemHeader}>
            <Text style={styles.networkBadge}>{addr.network}</Text>
            <TouchableOpacity onPress={() => handleDeleteAddress(addr.id)}>
              <Ionicons name="trash" size={20} color="#FF5252" />
            </TouchableOpacity>
          </View>
          <Text style={styles.addressText} numberOfLines={1}>
            {addr.address}
          </Text>
        </View>
      ))}
    </View>
  );

  const handleUpdateVipSettings = async () => {
    try {
      await adminAPI.updateVipSettings(
        parseInt(vipSettings.vip1),
        parseInt(vipSettings.vip2),
        parseInt(vipSettings.vip3),
        parseInt(vipSettings.vip4),
        parseInt(vipSettings.vip5)
      );
      Alert.alert('Success', 'VIP settings updated');
    } catch (error) {
      Alert.alert('Error', 'Failed to update VIP settings');
    }
  };

  const handleSetUserVip = async () => {
    if (!selectedUserForVip) return;
    try {
      await adminAPI.setUserVip(selectedUserForVip.id, parseInt(selectedVipLevel));
      Alert.alert('Success', `VIP level set to ${selectedVipLevel}`);
      setShowVipModal(false);
      setSelectedUserForVip(null);
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to set VIP level');
    }
  };

  const renderVip = () => (
    <View style={styles.listContainer}>
      <Text style={styles.sectionTitle}>VIP Seviye Ayarları</Text>
      <Text style={styles.vipDescription}>
        Kullanıcıların davet ettiği kişi sayısına göre VIP seviyesi belirlenir
      </Text>
      
      {[1, 2, 3, 4, 5].map((level) => (
        <View key={level} style={styles.vipInputRow}>
          <View style={[styles.vipLevelBadge, { backgroundColor: ['#CD7F32', '#C0C0C0', '#FFD700', '#E5E4E2', '#B9F2FF'][level - 1] }]}>
            <Text style={styles.vipLevelText}>VIP{level}</Text>
          </View>
          <TextInput
            style={styles.vipInput}
            placeholder={`${level * 5} davet`}
            placeholderTextColor="#666"
            keyboardType="numeric"
            value={vipSettings[`vip${level}` as keyof typeof vipSettings]}
            onChangeText={(text) => setVipSettings({ ...vipSettings, [`vip${level}`]: text })}
          />
          <Text style={styles.vipInputLabel}>davet</Text>
        </View>
      ))}
      
      <TouchableOpacity style={styles.saveButton} onPress={handleUpdateVipSettings}>
        <Text style={styles.saveButtonText}>Ayarları Kaydet</Text>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Kullanıcı VIP Yönetimi</Text>
      {users.filter(u => !u.is_admin).map((u) => (
        <View key={u.id} style={styles.vipUserRow}>
          <View style={styles.vipUserInfo}>
            <Text style={styles.vipUserEmail}>{u.email}</Text>
            <Text style={styles.vipUserStats}>
              Davet: {u.referral_count || 0} | VIP{u.vip_level || 0}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.setVipButton}
            onPress={() => {
              setSelectedUserForVip(u);
              setSelectedVipLevel(String(u.vip_level || 0));
              setShowVipModal(true);
            }}
          >
            <Text style={styles.setVipButtonText}>VIP Ayarla</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderSettings = () => (
    <View style={styles.settingsContainer}>
      <TouchableOpacity
        style={styles.settingItem}
        onPress={() => setShowSettingsModal(true)}
      >
        <Ionicons name="text" size={24} color="#00C853" />
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>App Name & Color</Text>
          <Text style={styles.settingSubtitle}>Change app name and primary color</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#666" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.settingItem}
        onPress={handleUploadLogo}
      >
        <Ionicons name="image" size={24} color="#00BFFF" />
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>App Logo</Text>
          <Text style={styles.settingSubtitle}>Upload a new logo</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#666" />
      </TouchableOpacity>
    </View>
  );

  const tabs: { key: TabType; label: string; icon: string }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: 'grid' },
    { key: 'users', label: 'Users', icon: 'people' },
    { key: 'coupons', label: 'Coupons', icon: 'gift' },
    { key: 'deposits', label: 'Deposits', icon: 'arrow-down' },
    { key: 'withdrawals', label: 'Withdrawals', icon: 'arrow-up' },
    { key: 'addresses', label: 'Addresses', icon: 'wallet' },
    { key: 'vip', label: 'VIP', icon: 'star' },
    { key: 'settings', label: 'Settings', icon: 'settings' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin Panel</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#FF5252" />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabScroll}
      >
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons
              name={tab.icon as any}
              size={20}
              color={activeTab === tab.key ? '#00C853' : '#666'}
            />
            <Text style={[
              styles.tabText,
              activeTab === tab.key && styles.tabTextActive
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00C853" />
        }
      >
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'users' && renderUsers()}
        {activeTab === 'coupons' && renderCoupons()}
        {activeTab === 'deposits' && renderDeposits()}
        {activeTab === 'withdrawals' && renderWithdrawals()}
        {activeTab === 'addresses' && renderAddresses()}
        {activeTab === 'vip' && renderVip()}
        {activeTab === 'settings' && renderSettings()}
      </ScrollView>

      {/* Set VIP Modal */}
      <Modal visible={showVipModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>VIP Seviyesi Ayarla</Text>
              <TouchableOpacity onPress={() => setShowVipModal(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            <Text style={styles.userEmail}>{selectedUserForVip?.email}</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>VIP Seviyesi</Text>
              <View style={styles.vipLevelButtons}>
                {[0, 1, 2, 3, 4, 5].map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.vipLevelButton,
                      selectedVipLevel === String(level) && styles.vipLevelButtonActive,
                    ]}
                    onPress={() => setSelectedVipLevel(String(level))}
                  >
                    <Text style={[
                      styles.vipLevelButtonText,
                      selectedVipLevel === String(level) && styles.vipLevelButtonTextActive,
                    ]}>
                      VIP{level}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.modalButton} onPress={handleSetUserVip}>
              <Text style={styles.modalButtonText}>VIP Seviyesini Kaydet</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Create Coupon Modal */}
      <Modal visible={showCouponModal} animationType="slide" transparent>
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
                onChangeText={(text) => setCouponForm({ ...couponForm, amount: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Currency</Text>
              <View style={styles.currencyButtons}>
                {['USDT', 'BTC', 'ETH'].map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[
                      styles.currencyButton,
                      couponForm.currency === c && styles.currencyButtonActive,
                    ]}
                    onPress={() => setCouponForm({ ...couponForm, currency: c })}
                  >
                    <Text style={[
                      styles.currencyButtonText,
                      couponForm.currency === c && styles.currencyButtonTextActive,
                    ]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Expires In (Hours)</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="24"
                placeholderTextColor="#666"
                keyboardType="numeric"
                value={couponForm.hours}
                onChangeText={(text) => setCouponForm({ ...couponForm, hours: text })}
              />
            </View>

            <TouchableOpacity style={styles.modalButton} onPress={handleCreateCoupon}>
              <Text style={styles.modalButtonText}>Create Coupon</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Address Modal */}
      <Modal visible={showAddressModal} animationType="slide" transparent>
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
                {['TRC20', 'ERC20'].map((n) => (
                  <TouchableOpacity
                    key={n}
                    style={[
                      styles.networkButton,
                      addressForm.network === n && styles.networkButtonActive,
                    ]}
                    onPress={() => setAddressForm({ ...addressForm, network: n })}
                  >
                    <Text style={[
                      styles.networkButtonText,
                      addressForm.network === n && styles.networkButtonTextActive,
                    ]}>
                      {n}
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
                onChangeText={(text) => setAddressForm({ ...addressForm, address: text })}
              />
            </View>

            <TouchableOpacity style={styles.modalButton} onPress={handleCreateAddress}>
              <Text style={styles.modalButtonText}>Add Address</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Settings Modal */}
      <Modal visible={showSettingsModal} animationType="slide" transparent>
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
                placeholder="XDCBIT"
                placeholderTextColor="#666"
                value={settingsForm.app_name}
                onChangeText={(text) => setSettingsForm({ ...settingsForm, app_name: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Primary Color (HEX)</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="#00C853"
                placeholderTextColor="#666"
                value={settingsForm.primary_color}
                onChangeText={(text) => setSettingsForm({ ...settingsForm, primary_color: text })}
              />
            </View>

            <TouchableOpacity style={styles.modalButton} onPress={handleUpdateSettings}>
              <Text style={styles.modalButtonText}>Save Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Balance Modal */}
      <Modal visible={showAddBalanceModal} animationType="slide" transparent>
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
                onChangeText={(text) => setBalanceForm({ ...balanceForm, amount: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Currency</Text>
              <View style={styles.currencyButtons}>
                {['USDT', 'BTC', 'ETH', 'TRX'].map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[
                      styles.currencyButton,
                      balanceForm.currency === c && styles.currencyButtonActive,
                    ]}
                    onPress={() => setBalanceForm({ ...balanceForm, currency: c })}
                  >
                    <Text style={[
                      styles.currencyButtonText,
                      balanceForm.currency === c && styles.currencyButtonTextActive,
                    ]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.modalButton} onPress={handleAddBalance}>
              <Text style={styles.modalButtonText}>Add Balance</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1421',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  tabScroll: {
    maxHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 6,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#00C853',
  },
  tabText: {
    color: '#666',
    fontSize: 14,
  },
  tabTextActive: {
    color: '#00C853',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  dashboard: {},
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '47%',
    backgroundColor: '#1A2332',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    color: '#888',
    fontSize: 12,
    marginTop: 4,
  },
  pendingSection: {
    marginTop: 24,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  pendingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  pendingLabel: {
    color: '#FFF',
  },
  pendingBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingValue: {
    color: '#000',
    fontWeight: 'bold',
  },
  listContainer: {},
  listItem: {
    backgroundColor: '#1A2332',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  listItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  listItemTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  listItemSubtitle: {
    color: '#888',
    fontSize: 14,
  },
  adminBadge: {
    backgroundColor: '#00C853',
    color: '#FFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 10,
    fontWeight: 'bold',
  },
  addBalanceButton: {
    backgroundColor: '#00C853',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 12,
  },
  addBalanceText: {
    color: '#FFF',
    fontWeight: '600',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00C853',
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  createButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  couponItem: {
    backgroundColor: '#1A2332',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  couponHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  couponCode: {
    color: '#00C853',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  couponAmount: {
    color: '#FFF',
    fontSize: 16,
  },
  couponStatus: {
    fontSize: 14,
    marginTop: 4,
  },
  couponExpiry: {
    color: '#888',
    fontSize: 12,
    marginTop: 4,
  },
  statusBadge: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  approveButton: {
    flex: 1,
    backgroundColor: '#00C853',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  approveButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  rejectButton: {
    flex: 1,
    backgroundColor: '#FF5252',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  rejectButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  networkBadge: {
    color: '#00C853',
    fontWeight: 'bold',
  },
  addressText: {
    color: '#FFF',
    fontFamily: 'monospace',
  },
  settingsContainer: {},
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 16,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  settingSubtitle: {
    color: '#888',
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1A2332',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  userEmail: {
    color: '#888',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    color: '#888',
    fontSize: 14,
    marginBottom: 8,
  },
  modalInput: {
    backgroundColor: '#0D1421',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#FFF',
    borderWidth: 1,
    borderColor: '#2A3A4A',
  },
  currencyButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  currencyButton: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#0D1421',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A3A4A',
  },
  currencyButtonActive: {
    borderColor: '#00C853',
  },
  currencyButtonText: {
    color: '#888',
  },
  currencyButtonTextActive: {
    color: '#00C853',
  },
  networkButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  networkButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#0D1421',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A3A4A',
  },
  networkButtonActive: {
    borderColor: '#00C853',
  },
  networkButtonText: {
    color: '#888',
  },
  networkButtonTextActive: {
    color: '#00C853',
  },
  modalButton: {
    backgroundColor: '#00C853',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  modalButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // VIP Styles
  sectionTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  vipDescription: {
    color: '#888',
    fontSize: 14,
    marginBottom: 16,
  },
  vipInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  vipLevelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 60,
    alignItems: 'center',
  },
  vipLevelText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
  vipInput: {
    flex: 1,
    backgroundColor: '#0D1421',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#FFF',
    borderWidth: 1,
    borderColor: '#2A3A4A',
  },
  vipInputLabel: {
    color: '#888',
    fontSize: 14,
  },
  saveButton: {
    backgroundColor: '#00C853',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  vipUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  vipUserInfo: {
    flex: 1,
  },
  vipUserEmail: {
    color: '#FFF',
    fontSize: 14,
  },
  vipUserStats: {
    color: '#888',
    fontSize: 12,
  },
  setVipButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  setVipButtonText: {
    color: '#000',
    fontWeight: '600',
    fontSize: 12,
  },
  vipLevelButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vipLevelButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#0D1421',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2A3A4A',
  },
  vipLevelButtonActive: {
    borderColor: '#00C853',
    backgroundColor: '#00C85320',
  },
  vipLevelButtonText: {
    color: '#888',
  },
  vipLevelButtonTextActive: {
    color: '#00C853',
  },
});
