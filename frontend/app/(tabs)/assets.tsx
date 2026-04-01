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
import { walletAPI } from '../../src/services/api';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';

export default function AssetsScreen() {
  const router = useRouter();
  const { user, logout, updateWallet } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [refreshing, setRefreshing] = useState(false);
  const [depositAddresses, setDepositAddresses] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any>({ deposits: [], withdrawals: [] });
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [withdrawData, setWithdrawData] = useState({
    amount: '',
    address: '',
    network: 'TRC20',
    currency: 'USDT',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [walletRes, addressRes, transRes] = await Promise.all([
        walletAPI.getWallet(),
        walletAPI.getDepositAddresses(),
        walletAPI.getTransactions(),
      ]);
      updateWallet(walletRes.data.wallet);
      setDepositAddresses(addressRes.data.addresses || []);
      setTransactions(transRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleRedeemCoupon = async () => {
    if (!couponCode.trim()) {
      Alert.alert('Error', 'Please enter a coupon code');
      return;
    }

    try {
      const response = await walletAPI.redeemCoupon(couponCode.trim());
      Alert.alert('Success', response.data.message);
      setCouponCode('');
      setShowRedeemModal(false);
      loadData();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Invalid coupon code');
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawData.amount || !withdrawData.address) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const amount = parseFloat(withdrawData.amount);
    const balance = user?.wallet?.[withdrawData.currency] || 0;

    if (amount > balance) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    try {
      await walletAPI.createWithdrawal(
        amount,
        withdrawData.currency,
        withdrawData.network,
        withdrawData.address
      );
      Alert.alert('Success', 'Withdrawal request submitted');
      setWithdrawData({ amount: '', address: '', network: 'TRC20', currency: 'USDT' });
      setShowWithdrawModal(false);
      loadData();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Withdrawal failed');
    }
  };

  const copyAddress = async (address: string) => {
    await Clipboard.setStringAsync(address);
    Alert.alert('Copied', 'Address copied to clipboard');
  };

  const wallet = user?.wallet || {};
  const totalBalance = Object.entries(wallet).reduce((sum, [key, value]) => {
    if (key === 'USDT') return sum + (value as number);
    return sum;
  }, 0);

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Assets</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#FF5252" />
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00C853" />
        }
      >
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance (USDT)</Text>
          <Text style={styles.balanceAmount}>${totalBalance.toFixed(2)}</Text>
          <View style={styles.balanceActions}>
            <TouchableOpacity
              style={styles.balanceAction}
              onPress={() => setShowDepositModal(true)}
            >
              <Ionicons name="arrow-down-circle" size={24} color="#00C853" />
              <Text style={styles.balanceActionText}>Deposit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.balanceAction}
              onPress={() => setShowWithdrawModal(true)}
            >
              <Ionicons name="arrow-up-circle" size={24} color="#FFD700" />
              <Text style={styles.balanceActionText}>Withdraw</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.balanceAction}
              onPress={() => setShowRedeemModal(true)}
            >
              <Ionicons name="gift" size={24} color="#00BFFF" />
              <Text style={styles.balanceActionText}>Redeem</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Wallet Balances */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Wallet</Text>
          {Object.entries(wallet).map(([currency, balance]) => (
            <View key={currency} style={styles.walletRow}>
              <View style={styles.walletInfo}>
                <View style={styles.currencyIcon}>
                  <Text style={styles.currencyIconText}>{currency[0]}</Text>
                </View>
                <Text style={styles.currencyName}>{currency}</Text>
              </View>
              <Text style={styles.walletBalance}>
                {(balance as number).toFixed(currency === 'USDT' ? 2 : 8)}
              </Text>
            </View>
          ))}
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {transactions.deposits.length === 0 && transactions.withdrawals.length === 0 ? (
            <Text style={styles.emptyText}>No transactions yet</Text>
          ) : (
            [...transactions.deposits, ...transactions.withdrawals]
              .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
              .slice(0, 10)
              .map((tx: any) => (
                <View key={tx.id} style={styles.transactionRow}>
                  <View style={styles.transactionInfo}>
                    <Ionicons
                      name={tx.address ? 'arrow-up' : 'arrow-down'}
                      size={20}
                      color={tx.address ? '#FFD700' : '#00C853'}
                    />
                    <View>
                      <Text style={styles.transactionType}>
                        {tx.address ? 'Withdrawal' : 'Deposit'}
                      </Text>
                      <Text style={styles.transactionDate}>
                        {new Date(tx.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.transactionAmount}>
                    <Text style={styles.transactionAmountText}>
                      {tx.address ? '-' : '+'}{tx.amount} {tx.currency}
                    </Text>
                    <Text style={[
                      styles.transactionStatus,
                      { color: tx.status === 'confirmed' || tx.status === 'completed' ? '#00C853' : '#FFD700' }
                    ]}>
                      {tx.status}
                    </Text>
                  </View>
                </View>
              ))
          )}
        </View>
      </ScrollView>

      {/* Deposit Modal */}
      <Modal visible={showDepositModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Deposit</Text>
              <TouchableOpacity onPress={() => setShowDepositModal(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>Select network and copy address</Text>

            {depositAddresses.length === 0 ? (
              <Text style={styles.emptyText}>No deposit addresses available</Text>
            ) : (
              depositAddresses.map((addr: any) => (
                <View key={addr.id} style={styles.addressCard}>
                  <Text style={styles.networkLabel}>{addr.network}</Text>
                  <View style={styles.addressRow}>
                    <Text style={styles.addressText} numberOfLines={1}>
                      {addr.address}
                    </Text>
                    <TouchableOpacity onPress={() => copyAddress(addr.address)}>
                      <Ionicons name="copy" size={20} color="#00C853" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}

            <Text style={styles.depositNote}>
              Send only USDT to these addresses. Sending other cryptocurrencies may result in loss.
            </Text>
          </View>
        </View>
      </Modal>

      {/* Withdraw Modal */}
      <Modal visible={showWithdrawModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Withdraw</Text>
              <TouchableOpacity onPress={() => setShowWithdrawModal(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Network</Text>
              <View style={styles.networkButtons}>
                {['TRC20', 'ERC20'].map((network) => (
                  <TouchableOpacity
                    key={network}
                    style={[
                      styles.networkButton,
                      withdrawData.network === network && styles.networkButtonActive,
                    ]}
                    onPress={() => setWithdrawData({ ...withdrawData, network })}
                  >
                    <Text style={[
                      styles.networkButtonText,
                      withdrawData.network === network && styles.networkButtonTextActive,
                    ]}>
                      {network}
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
                value={withdrawData.address}
                onChangeText={(text) => setWithdrawData({ ...withdrawData, address: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Amount (Available: {(wallet.USDT || 0).toFixed(2)} USDT)
              </Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter amount"
                placeholderTextColor="#666"
                keyboardType="numeric"
                value={withdrawData.amount}
                onChangeText={(text) => setWithdrawData({ ...withdrawData, amount: text })}
              />
            </View>

            <TouchableOpacity style={styles.modalButton} onPress={handleWithdraw}>
              <Text style={styles.modalButtonText}>Submit Withdrawal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Redeem Modal */}
      <Modal visible={showRedeemModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Redeem Coupon</Text>
              <TouchableOpacity onPress={() => setShowRedeemModal(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Coupon Code</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter coupon code"
                placeholderTextColor="#666"
                value={couponCode}
                onChangeText={setCouponCode}
                autoCapitalize="characters"
              />
            </View>

            <TouchableOpacity style={styles.modalButton} onPress={handleRedeemCoupon}>
              <Text style={styles.modalButtonText}>Redeem</Text>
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
  balanceCard: {
    backgroundColor: '#1A2332',
    margin: 16,
    borderRadius: 16,
    padding: 24,
  },
  balanceLabel: {
    color: '#888',
    fontSize: 14,
  },
  balanceAmount: {
    color: '#FFF',
    fontSize: 36,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  balanceActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#2A3A4A',
    paddingTop: 16,
  },
  balanceAction: {
    alignItems: 'center',
    gap: 4,
  },
  balanceActionText: {
    color: '#FFF',
    fontSize: 12,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  walletRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  walletInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  currencyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A3A4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  currencyIconText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  currencyName: {
    color: '#FFF',
    fontSize: 16,
  },
  walletBalance: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  transactionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  transactionType: {
    color: '#FFF',
    fontSize: 14,
  },
  transactionDate: {
    color: '#666',
    fontSize: 12,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  transactionAmountText: {
    color: '#FFF',
    fontSize: 14,
  },
  transactionStatus: {
    fontSize: 12,
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
    paddingVertical: 24,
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
  modalSubtitle: {
    color: '#888',
    marginBottom: 16,
  },
  addressCard: {
    backgroundColor: '#0D1421',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  networkLabel: {
    color: '#00C853',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addressText: {
    flex: 1,
    color: '#FFF',
    fontSize: 14,
  },
  depositNote: {
    color: '#FFD700',
    fontSize: 12,
    marginTop: 16,
    textAlign: 'center',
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
});
