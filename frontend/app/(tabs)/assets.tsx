// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 913 (app/(tabs)/assets.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useAuthStore } from '../../src/store/authStore';
import { useLanguageStore } from '../../src/store/languageStore';
import { authAPI, walletAPI } from '../../src/services/api';

export default function AssetsScreen() {
  const router = useRouter(),
    { user: user, logout: logout, updateWallet: updateWallet, loadUser: loadUser } = useAuthStore(),
    { t: translate } = useLanguageStore(),
    [text1, setText1] = useState('overview'),
    [refreshing, setRefreshing] = useState(false),
    [transactions, setTransactions] = useState({ deposits: [], withdrawals: [] }),
    [modal1Visible, setModal1Visible] = useState(false),
    [modal2Visible, setModal2Visible] = useState(false),
    [modal3Visible, setModal3Visible] = useState(false),
    [input1, setInput1] = useState(''),
    [form1, setForm1] = useState({ amount: '', address: '', network: 'TRC20', currency: 'USDT' }),
    [todayProfit, setTodayProfit] = useState(0),
    [form2, setForm2] = useState({ USDT: 0, BTC: 0, ETH: 0, TRX: 0 }),
    [flag1, setFlag1] = useState(0),
    [flag2, setFlag2] = useState(0),
    [flag3, setFlag3] = useState(false),
    [text2, setText2] = useState(''),
    [addresses, setAddresses] = useState([]),
    [addrError, setAddrError] = useState(false),
    [selected1, setSelected1] = useState(null),
    [selected2, setSelected2] = useState(null),
    loadDepositAddresses = async () => {
      try {
        const e = Date.now();
        if (selected2 && e - selected2.timestamp < 3e5) return void setAddresses(selected2.data);
        const t = await walletAPI.getDepositAddresses(),
          a = t.data.addresses || t.data.list || t.data || [];
        Array.isArray(a) &&
          a.length > 0 &&
          (setAddresses(a), setSelected2({ data: a, timestamp: e }));
        setAddrError(false);
      } catch {
        setAddresses([]);
        setAddrError(true);
      }
    },
    loadTransactions = async () => {
      try {
        const e = Date.now();
        if (selected1 && e - selected1.timestamp < 3e4) return void setTransactions(selected1.data);
        const t = await walletAPI.getTransactions();
        setTransactions(t.data);
        setSelected1({ data: t.data, timestamp: e });
      } catch {}
    },
    loadMe = async (e = false) => {
      const t = useAuthStore.getState().user;
      if (t?.wallet) {
        const e = Object.assign({ USDT: 0, BTC: 0, ETH: 0, TRX: 0 }, t.wallet);
        setForm2(e);
        setTodayProfit(t.today_profit || 0);
        const a = t.total_deposited || 0,
          o = t.trading_volume || 0;
        setFlag1(a > 0 ? (o / a) * 100 : 100);
        setFlag2(Math.max(0, a - o));
        setFlag3(o >= a);
      }
      e || setRefreshing(true);
      setText2('\ud83d\udd04 Loading wallet from /auth/me...');
      authAPI
        .getMe()
        .then((e) => {
          const t = e.data.wallet || {},
            a = Object.assign({ USDT: 0, BTC: 0, ETH: 0, TRX: 0 }, t);
          setForm2(a);
          updateWallet(a);
          setTodayProfit(e.data.today_profit || 0);
          const o = e.data.total_deposited || 0,
            l = e.data.trading_volume || 0,
            n = Math.max(0, o - l),
            s = o > 0 ? (l / o) * 100 : 100,
            d = l >= o;
          setFlag1(s);
          setFlag2(n);
          setFlag3(d);
          setText2(`\u2705 /auth/me: USDT=${a.USDT}, vol=${s.toFixed(1)}%`);
        })
        .catch((e) => {
          setText2(`\u274c /auth/me failed: ${e.message}`);
        });
      walletAPI
        .getWallet()
        .then((e) => {
          const t = e.data;
          setFlag1(t.volume_progress || 0);
          setFlag2(t.volume_remaining || 0);
          setFlag3(t.volume_complete || false);
          undefined !== t.today_profit && setTodayProfit(t.today_profit);
          setText2((e) => e + ` | /wallet: vol=${t.volume_progress}%`);
        })
        .catch((e) => {
          console.warn('\u26a0\ufe0f /wallet slow/failed, using /auth/me data:', e.message);
        });
      loadDepositAddresses();
      loadTransactions();
    };
  useEffect(() => {
    setText2('\ud83d\ude80 useEffect triggered - calling loadData...');
    loadMe(true);
  }, []);
  const handleCreateWithdrawal = async (e) => {
      try {
        const t = (
            await walletAPI.createWithdrawal(e, form1.currency, form1.network, form1.address)
          ).data.new_balance,
          a = useAuthStore.getState();
        if (a.user?.wallet) {
          const e = Object.assign({}, a.user.wallet);
          e[form1.currency] = t;
          updateWallet(e);
        }
        setForm2((e) => Object.assign({}, e, { [form1.currency]: t }));
        'undefined' != typeof window
          ? window.alert(translate('withdraw_request_submitted') || 'Success')
          : Alert.alert(translate('success'), translate('withdraw_request_submitted'));
        setForm1({ amount: '', address: '', network: 'TRC20', currency: 'USDT' });
        setModal2Visible(false);
        loadMe();
      } catch (e) {
        'undefined' != typeof window
          ? window.alert(e.response?.data?.detail || translate('withdrawal_failed') || 'Error')
          : Alert.alert(
              translate('error'),
              e.response?.data?.detail || translate('withdrawal_failed'),
            );
      }
    },
    handler1 = async (e) => {
      await Clipboard.setStringAsync(e);
      Alert.alert(translate('copied'), translate('address_copied'));
    },
    me = user?.wallet || {},
    memo1 = useMemo(() => {
      const e = (undefined !== form2.USDT ? form2 : me).USDT;
      return 'number' == typeof e ? e.toFixed(2) : '0.00';
    }, [form2, me]),
    xe = 'number' == typeof todayProfit ? todayProfit.toFixed(2) : '0.00',
    ye = 'number' == typeof flag1 ? flag1.toFixed(1) : '0.0';
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{translate('wallet')}</Text>
        <TouchableOpacity
          onPress={async () => {
            await logout();
            router.replace('/login');
          }}
        >
          <Ionicons name="log-out-outline" size={24} color="#FF5252" />
        </TouchableOpacity>
      </View>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              setSelected1(null);
              setSelected2(null);
              loadMe(false);
              setTimeout(() => setRefreshing(false), 2e3);
            }}
            tintColor="#00A3FF"
          />
        }
      >
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>
            {translate('total_balance')}
            {' (USDT)'}
          </Text>
          <Text style={styles.balanceAmount}>${memo1}</Text>
          <View style={styles.profitBadge}>
            <Text style={styles.profitLabel}>
              {translate('profit_today')}
              {': '}
            </Text>
            <Text style={[styles.profitValue, { color: todayProfit >= 0 ? '#00A3FF' : '#FF5252' }]}>
              {todayProfit >= 0 ? '+' : ''}
              {xe}
              {' USDT'}
            </Text>
          </View>
          <View
            style={{ marginTop: 15, backgroundColor: '#0D1421', padding: 12, borderRadius: 10 }}
          >
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}
            >
              <Text style={{ color: '#888', fontSize: 11 }}>{translate('trading_volume')}</Text>
              <Text
                style={{ color: flag3 ? '#00C853' : '#00A3FF', fontSize: 11, fontWeight: 'bold' }}
              >
                {flag3 ? '\u2705 100%' : `${ye}%`}
              </Text>
            </View>
            <View
              style={{ height: 4, backgroundColor: '#2A3A4A', borderRadius: 2, overflow: 'hidden' }}
            >
              <View
                style={{
                  height: '100%',
                  backgroundColor: flag3 ? '#00C853' : '#00A3FF',
                  width: `${Math.min(100, flag1)}%`,
                }}
              />
            </View>
            <Text style={{ color: flag3 ? '#00C853' : '#555', fontSize: 9, marginTop: 6 }}>
              {flag3
                ? '\u2705 Free withdrawal - No penalty!'
                : `Remaining: ${flag2.toFixed(2)} USDT of ${(user?.total_deposited || 0).toFixed(2)} USDT`}
            </Text>
          </View>
          <View style={styles.balanceActions}>
            <TouchableOpacity style={styles.balanceAction} onPress={() => setModal1Visible(true)}>
              <Ionicons name="arrow-down-circle" size={24} color="#00A3FF" />
              <Text style={styles.balanceActionText}>{translate('deposit')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.balanceAction} onPress={() => setModal2Visible(true)}>
              <Ionicons name="arrow-up-circle" size={24} color="#FFD700" />
              <Text style={styles.balanceActionText}>{translate('withdraw')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.balanceAction} onPress={() => setModal3Visible(true)}>
              <Ionicons name="gift" size={24} color="#00BFFF" />
              <Text style={styles.balanceActionText}>{translate('redeem_code')}</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{translate('balances')}</Text>
          {Object.entries(form2).map(([e, t]) => (
            <View style={styles.walletRow} key={e}>
              <View style={styles.walletInfo}>
                <View style={styles.currencyIcon}>
                  <Text style={styles.currencyIconText}>{e[0]}</Text>
                </View>
                <Text style={styles.currencyName}>{e}</Text>
              </View>
              <Text style={styles.walletBalance}>{t.toFixed('USDT' === e ? 2 : 8)}</Text>
            </View>
          ))}
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{translate('recent_transactions')}</Text>
          {0 === transactions.deposits.length && 0 === transactions.withdrawals.length ? (
            <Text style={styles.emptyText}>{translate('no_transactions')}</Text>
          ) : (
            [...transactions.deposits, ...transactions.withdrawals]
              .sort((e, t) => new Date(t.created_at).getTime() - new Date(e.created_at).getTime())
              .slice(0, 10)
              .map((e) => (
                <View style={styles.transactionRow} key={e.id}>
                  <View style={styles.transactionInfo}>
                    <Ionicons
                      name={e.address ? 'arrow-up' : 'arrow-down'}
                      size={20}
                      color={e.address ? '#FFD700' : '#00A3FF'}
                    />
                    <View>
                      <Text style={styles.transactionType}>
                        {e.address ? translate('withdrawal_tx') : translate('deposit_tx')}
                      </Text>
                      <Text style={styles.transactionDate}>
                        {new Date(e.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.transactionAmount}>
                    <Text style={styles.transactionAmountText}>
                      {e.address ? '-' : '+'}
                      {e.amount} {e.currency}
                    </Text>
                    {e.penalty_applied && (
                      <Text style={{ color: '#FF5252', fontSize: 10, marginTop: 2 }}>
                        (-20% Penalty)
                      </Text>
                    )}
                    <Text
                      style={[
                        styles.transactionStatus,
                        {
                          color:
                            'confirmed' === e.status || 'completed' === e.status
                              ? '#00A3FF'
                              : '#FFD700',
                          marginTop: 2,
                        },
                      ]}
                    >
                      {e.status}
                    </Text>
                  </View>
                </View>
              ))
          )}
        </View>
      </ScrollView>
      <Modal visible={modal1Visible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{translate('deposit')}</Text>
              <TouchableOpacity onPress={() => setModal1Visible(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>{translate('upload_docs')}</Text>
            {addrError ? (
              <Text style={styles.emptyText}>
                {translate('error')}: {translate('no_deposit_addresses')}
              </Text>
            ) : 0 === addresses.length ? (
              <Text style={styles.emptyText}>{translate('no_deposit_addresses')}</Text>
            ) : (
              addresses.map((e) => (
                <View style={styles.addressCard} key={e.id}>
                  <Text style={styles.networkLabel}>{e.network}</Text>
                  <View style={styles.addressRow}>
                    <Text style={styles.addressText} numberOfLines={1}>
                      {e.address}
                    </Text>
                    <TouchableOpacity onPress={() => handler1(e.address)}>
                      <Ionicons name="copy" size={20} color="#00A3FF" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
            <Text style={styles.depositNote}>{translate('deposit_note')}</Text>
          </View>
        </View>
      </Modal>
      <Modal visible={modal2Visible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{translate('withdraw')}</Text>
              <TouchableOpacity onPress={() => setModal2Visible(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>
            {(user?.trading_volume || 0) < (user?.total_deposited || 0) && (
              <View
                style={{
                  backgroundColor: '#FF525215',
                  padding: 12,
                  borderRadius: 8,
                  marginBottom: 16,
                  borderLeftWidth: 3,
                  borderLeftColor: '#FF5252',
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <Ionicons name="warning" size={16} color="#FF5252" style={{ marginRight: 6 }} />
                  <Text style={{ color: '#FF5252', fontWeight: 'bold', fontSize: 13 }}>
                    Penalty Warning
                  </Text>
                </View>
                <Text style={{ color: '#AAA', fontSize: 11, lineHeight: 16 }}>
                  {translate('volume_warning').replace(
                    '$VOLUME',
                    `${(user?.total_deposited || 0).toFixed(2)} USDT`,
                  )}
                </Text>
              </View>
            )}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{translate('network')}</Text>
              <View style={styles.networkButtons}>
                {['TRC20', 'ERC20'].map((e) => (
                  <TouchableOpacity
                    style={[
                      styles.networkButton,
                      form1.network === e && styles.networkButtonActive,
                    ]}
                    onPress={() => setForm1(Object.assign({}, form1, { network: e }))}
                    key={e}
                  >
                    <Text
                      style={[
                        styles.networkButtonText,
                        form1.network === e && styles.networkButtonTextActive,
                      ]}
                    >
                      {e}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{translate('address')}</Text>
              <TextInput
                style={styles.modalInput}
                placeholder={translate('enter_address')}
                placeholderTextColor="#666"
                value={form1.address}
                onChangeText={(e) => setForm1(Object.assign({}, form1, { address: e }))}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                {'Amount (Available: '}
                {(me.USDT || 0).toFixed(2)}
                {' USDT)'}
              </Text>
              <TextInput
                style={styles.modalInput}
                placeholder={translate('amount')}
                placeholderTextColor="#666"
                keyboardType="numeric"
                value={form1.amount}
                onChangeText={(e) => setForm1(Object.assign({}, form1, { amount: e }))}
              />
            </View>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={async () => {
                try {
                  if (!form1.amount || !form1.address)
                    return void ('undefined' != typeof window
                      ? window.alert(translate('fill_all_fields') || 'Please fill all fields')
                      : Alert.alert(translate('error'), translate('fill_all_fields')));
                  const e = parseFloat(form1.amount),
                    t = form2[form1.currency] || 0;
                  if (e > t)
                    return void ('undefined' != typeof window
                      ? window.alert(translate('insufficient_balance') || 'Insufficient balance')
                      : Alert.alert(
                          translate('error'),
                          translate('insufficient_balance') || 'Insufficient balance',
                        ));
                  const a = user?.total_deposited || 0;
                  if (flag3) handleCreateWithdrawal(e);
                  else {
                    let t = false;
                    'undefined' != typeof window
                      ? ((t = window.confirm(
                          translate('volume_warning').replace('$VOLUME', `${a.toFixed(2)} USDT`),
                        )),
                        t && handleCreateWithdrawal(e))
                      : Alert.alert(
                          translate('warning'),
                          translate('volume_warning').replace('$VOLUME', `${a.toFixed(2)} USDT`),
                          [
                            { text: translate('cancel'), style: 'cancel' },
                            {
                              text: translate('confirm'),
                              onPress: () => handleCreateWithdrawal(e),
                            },
                          ],
                        );
                  }
                } catch (e) {
                  console.error(e);
                  'undefined' != typeof window
                    ? window.alert(e.message || 'Error occurred')
                    : Alert.alert(translate('error'), e.message || 'Error occurred');
                }
              }}
            >
              <Text style={styles.modalButtonText}>{translate('submit_withdrawal')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal visible={modal3Visible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{translate('redeem_code')}</Text>
              <TouchableOpacity onPress={() => setModal3Visible(false)}>
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Coupon Code</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter coupon code"
                placeholderTextColor="#666"
                value={input1}
                onChangeText={setInput1}
                autoCapitalize="characters"
              />
            </View>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={async () => {
                if (input1.trim())
                  try {
                    const e = await walletAPI.redeemCoupon(input1.trim());
                    Alert.alert(translate('success'), e.data.message);
                    setInput1('');
                    setModal3Visible(false);
                    loadMe();
                  } catch (e) {
                    Alert.alert(
                      translate('error'),
                      e.response?.data?.detail || translate('invalid_code'),
                    );
                  }
                else Alert.alert(translate('error'), translate('please_enter_code'));
              }}
            >
              <Text style={styles.modalButtonText}>{translate('redeem_code')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1421' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  title: { color: '#FFF', fontSize: 28, fontWeight: 'bold' },
  balanceCard: { backgroundColor: '#1A2332', margin: 16, borderRadius: 16, padding: 24 },
  balanceLabel: { color: '#888', fontSize: 14 },
  balanceAmount: { color: '#FFF', fontSize: 36, fontWeight: 'bold', marginVertical: 8 },
  balanceActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#2A3A4A',
    paddingTop: 16,
  },
  balanceAction: { alignItems: 'center', gap: 4 },
  balanceActionText: { color: '#FFF', fontSize: 12 },
  profitBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  profitLabel: { color: '#888', fontSize: 14 },
  profitValue: { fontSize: 14, fontWeight: 'bold' },
  section: { padding: 16 },
  sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  walletRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  walletInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  currencyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A3A4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  currencyIconText: { color: '#FFF', fontWeight: 'bold' },
  currencyName: { color: '#FFF', fontSize: 16 },
  walletBalance: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  transactionInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  transactionType: { color: '#FFF', fontSize: 14 },
  transactionDate: { color: '#666', fontSize: 12 },
  transactionAmount: { alignItems: 'flex-end' },
  transactionAmountText: { color: '#FFF', fontSize: 14 },
  transactionStatus: { fontSize: 12 },
  emptyText: { color: '#666', textAlign: 'center', paddingVertical: 24 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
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
  modalTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  modalSubtitle: { color: '#888', marginBottom: 16 },
  addressCard: { backgroundColor: '#0D1421', borderRadius: 12, padding: 16, marginBottom: 12 },
  networkLabel: { color: '#00A3FF', fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  addressText: { flex: 1, color: '#FFF', fontSize: 14 },
  depositNote: { color: '#FFD700', fontSize: 12, marginTop: 16, textAlign: 'center' },
  inputGroup: { marginBottom: 16 },
  inputLabel: { color: '#888', fontSize: 14, marginBottom: 8 },
  modalInput: {
    backgroundColor: '#0D1421',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#FFF',
    borderWidth: 1,
    borderColor: '#2A3A4A',
  },
  networkButtons: { flexDirection: 'row', gap: 12 },
  networkButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#0D1421',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A3A4A',
  },
  networkButtonActive: { borderColor: '#00A3FF' },
  networkButtonText: { color: '#888' },
  networkButtonTextActive: { color: '#00A3FF' },
  modalButton: {
    backgroundColor: '#00A3FF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  modalButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});
