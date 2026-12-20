// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 899 (app/(tabs)/perpetual.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePriceStore } from '../../src/store/priceStore';
import { useAuthStore } from '../../src/store/authStore';
import { useLanguageStore } from '../../src/store/languageStore';
import { tradingAPI, walletAPI } from '../../src/services/api';

const T = [25, 50, 75, 100];

export default function PerpetualScreen() {
  const { symbol: e } = useLocalSearchParams(),
    { prices: prices, fetchPrices: fetchPrices, getPrice: getPrice } = usePriceStore(),
    { user: user, updateWallet: updateWallet } = useAuthStore(),
    { t: translate } = useLanguageStore(),
    [value1, setValue1] = useState(e || 'ETH'),
    [mode, setMode] = useState('long');
  useEffect(() => {
    e && setValue1(e);
  }, [e]);
  const [text1, setText1] = useState('Market'),
    [input1, setInput1] = useState(''),
    [input2, setInput2] = useState(''),
    [value2, setValue2] = useState(10),
    [text2, setText2] = useState('Positions'),
    [trades, setTrades] = useState([]),
    [flag1, setFlag1] = useState(false),
    [flag2, setFlag2] = useState(false),
    handler1 = (e, t) => {
      'undefined' != typeof window && window.alert
        ? window.alert(`${e}\n\n${t}`)
        : Alert.alert(e, t);
    },
    handler2 = (e) => {
      const t = parseFloat(input2) || 0,
        o = Math.max(0, t + e);
      setInput2(o.toFixed(2));
    },
    X = getPrice(value1),
    Y = user?.wallet?.USDT || 0;
  useEffect(() => {
    fetchPrices();
    loadTrades();
    loadWallet();
    const e = setInterval(() => {
      fetchPrices();
      loadTrades();
      loadWallet();
    }, 5e3);
    return () => clearInterval(e);
  }, []);
  useEffect(() => {
    X && setInput1(X.price.toFixed(2));
  }, [X]);
  const loadTrades = async () => {
      try {
        const e = await tradingAPI.getTrades();
        setTrades(e.data.trades.filter((e) => 'perpetual' === e.trade_type));
      } catch (e) {
        console.error('Error loading trades:', e);
      }
    },
    loadWallet = async () => {
      try {
        const e = await walletAPI.getWallet();
        updateWallet(e.data.wallet);
      } catch (e) {
        console.error('Error loading wallet:', e);
      }
    },
    handleCloseTrade = async (e) => {
      try {
        const t = await tradingAPI.closeTrade(e);
        handler1(
          'Position Closed',
          `Profit/Loss: ${t.data.profit_loss >= 0 ? '+' : ''}$${t.data.profit_loss.toFixed(2)}`,
        );
        loadTrades();
        loadWallet();
      } catch (e) {
        handler1('Error', e.response?.data?.detail || 'Failed to close position');
      }
    },
    memo1 = useMemo(() => {
      const e = X?.price || 2134;
      return Array.from({ length: 8 }, (t, o) => ({
        key: `order-${o}`,
        price: e + 0.5 * (o - 4),
        amount: 10 * Math.random(),
        isBuy: o >= 4,
      }));
    }, [X?.price]);
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity>
          <Ionicons name="menu" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Text style={styles.symbolText}>
            {value1}
            {' / USDT Perpetual'}
          </Text>
          <Text
            style={[
              styles.changeText,
              { color: (X?.change_24h || 0) >= 0 ? '#00A3FF' : '#FF5252' },
            ]}
          >
            {(X?.change_24h || 0) >= 0 ? '+' : ''}
            {(X?.change_24h || 0).toFixed(2)}%
          </Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity>
            <Ionicons name="information-circle-outline" size={24} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Ionicons name="settings-outline" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView style={styles.content}>
        <View style={styles.tradingContainer}>
          <View style={styles.orderForm}>
            <Text style={styles.sectionTitle}>{translate('isolated_position')}</Text>
            <View style={styles.positionToggle}>
              <TouchableOpacity
                style={[styles.positionButton, 'long' === mode && styles.longActive]}
                onPress={() => setMode('long')}
              >
                <Text style={styles.positionText}>{translate('long')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.positionButton, 'short' === mode && styles.shortActive]}
                onPress={() => setMode('short')}
              >
                <Text style={styles.positionText}>{translate('short')}</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.orderTypeContainer}>
              <TouchableOpacity
                style={styles.orderTypeButton}
                onPress={() => setText1((e) => ('Market' === e ? 'Limit' : 'Market'))}
              >
                <Text style={styles.orderTypeText}>{text1}</Text>
                <Ionicons name="chevron-down" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={input1}
                onChangeText={setInput1}
                keyboardType="numeric"
                placeholder={translate('price')}
                placeholderTextColor="#666"
              />
            </View>
            <View style={styles.quantityContainer}>
              <TouchableOpacity style={styles.quantityButton} onPress={() => handler2(-1)}>
                <Text style={styles.quantityButtonText}>-</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.quantityInput}
                value={input2}
                onChangeText={setInput2}
                keyboardType="numeric"
                placeholder={translate('quantity') || 'Enter quantity'}
                placeholderTextColor="#666"
              />
              <TouchableOpacity style={styles.quantityButton} onPress={() => handler2(1)}>
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.percentageRow}>
              {T.map((e) => (
                <TouchableOpacity
                  style={styles.percentButton}
                  onPress={() => {
                    setInput2((((Y / value2) * e) / 100).toFixed(2));
                  }}
                  key={e}
                >
                  <Text style={styles.percentText}>{e}%</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.tpslRow} onPress={() => setFlag2(!flag2)}>
              <View
                style={[
                  styles.checkbox,
                  flag2 && {
                    backgroundColor: '#00A3FF',
                    borderColor: '#00A3FF',
                    alignItems: 'center',
                    justifyContent: 'center',
                  },
                ]}
              >
                {flag2 && <Ionicons name="checkmark" size={12} color="#FFF" />}
              </View>
              <Text style={styles.tpslText}>TP/SL</Text>
            </TouchableOpacity>
            <Text style={styles.balanceInfo}>
              {'Available Amount '}
              {Y.toFixed(2)}
              {' USDT'}
            </Text>
            <Text style={styles.balanceInfo}>Maximum Positions 0 Pieces</Text>
            <TouchableOpacity
              style={[
                styles.tradeButton,
                'long' === mode ? styles.longButton : styles.shortButton,
                flag1 && styles.buttonDisabled,
              ]}
              onPress={async () => {
                if (!input2 || parseFloat(input2) <= 0)
                  return void handler1('Error', 'Please enter a valid quantity');
                const e = parseFloat(input2);
                if (e > Y) handler1('Error', 'Insufficient USDT balance');
                else {
                  setFlag1(true);
                  try {
                    await tradingAPI.createTrade({
                      trade_type: 'perpetual',
                      action: mode,
                      symbol: `${value1}/USDT`,
                      amount: e,
                      leverage: value2,
                    });
                    handler1('Success', `${mode.toUpperCase()} position opened!`);
                    setInput2('');
                    loadTrades();
                    loadWallet();
                  } catch (e) {
                    handler1('Error', e.response?.data?.detail || 'Failed to open position');
                  } finally {
                    setFlag1(false);
                  }
                }
              }}
              disabled={flag1}
            >
              <Text style={styles.tradeButtonText}>
                {'long' === mode ? 'Buy Long' : 'Sell Short'}
              </Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
              <Text style={styles.priceLabel}>{'Price: '}</Text>
              <Text style={[styles.priceLabel, { color: '#00A3FF' }]}>{X?.price.toFixed(2)}</Text>
            </View>
          </View>
          <View style={styles.orderBook}>
            <View style={styles.orderBookHeader}>
              <Text style={styles.orderBookTitle}>Price(USDT)</Text>
              <Text style={styles.orderBookTitle}>Amount({value1})</Text>
            </View>
            {memo1.map((e) => (
              <View style={styles.orderRow} key={e.key}>
                <Text style={[styles.orderPrice, { color: e.isBuy ? '#00A3FF' : '#FF5252' }]}>
                  {e.price.toFixed(2)}
                </Text>
                <Text style={styles.orderAmount}>{(100 * e.amount).toFixed(0)}K</Text>
              </View>
            ))}
            <View style={styles.currentPriceRow}>
              <Text style={styles.currentPrice}>{X?.price.toFixed(2)}</Text>
              <Text style={styles.currentPriceUsd}>≈ ${X?.price.toFixed(2)}</Text>
            </View>
          </View>
        </View>
        <View style={styles.tabs}>
          {['Positions', 'Orders', 'History Orders', 'Trades'].map((e, t) => (
            <TouchableOpacity
              style={[styles.tab, text2 === e && styles.tabActive]}
              onPress={() => setText2(e)}
              key={`tab-${e}-${t}`}
            >
              <Text style={[styles.tabText, text2 === e && styles.tabTextActive]}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.positionList}>
          {0 === trades.filter((e) => 'open' === e.status).length ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-outline" size={64} color="#333" />
              <Text style={styles.emptyText}>No open positions</Text>
            </View>
          ) : (
            trades
              .filter((e) => 'open' === e.status)
              .map((e) => (
                <View style={styles.positionItem} key={e.id}>
                  <View style={styles.positionHeader}>
                    <Text style={styles.positionSymbol}>{e.symbol}</Text>
                    <Text
                      style={[
                        styles.positionAction,
                        { color: 'long' === e.action ? '#00A3FF' : '#FF5252' },
                      ]}
                    >
                      {e.action.toUpperCase()} {e.leverage}x
                    </Text>
                  </View>
                  <View style={styles.positionDetails}>
                    <Text style={styles.positionDetail}>Entry: ${e.entry_price.toFixed(2)}</Text>
                    <Text style={styles.positionDetail}>Amount: ${e.amount}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => handleCloseTrade(e.id)}
                  >
                    <Text style={styles.closeButtonText}>Close Position</Text>
                  </TouchableOpacity>
                </View>
              ))
          )}
        </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { alignItems: 'center' },
  symbolText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  changeText: { fontSize: 14 },
  headerRight: { flexDirection: 'row', gap: 16 },
  content: { flex: 1 },
  tradingContainer: { flexDirection: 'row', padding: 16, gap: 16 },
  orderForm: { flex: 1 },
  sectionTitle: { color: '#FFF', fontSize: 14, fontWeight: '600', marginBottom: 12 },
  positionToggle: { flexDirection: 'row', marginBottom: 12 },
  positionButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#1A2332',
  },
  longActive: { backgroundColor: '#00A3FF' },
  shortActive: { backgroundColor: '#FF5252' },
  positionText: { color: '#FFF', fontWeight: '600' },
  orderTypeContainer: { marginBottom: 12 },
  orderTypeButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 4,
  },
  orderTypeText: { color: '#FFF' },
  inputContainer: { marginBottom: 12 },
  input: {
    backgroundColor: '#1A2332',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 4,
    color: '#FFF',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    borderRadius: 4,
    marginBottom: 12,
  },
  quantityButton: { padding: 12 },
  quantityButtonText: { color: '#FFF', fontSize: 20 },
  quantityInput: { flex: 1, color: '#FFF', textAlign: 'center' },
  percentageRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  percentButton: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: '#1A2332',
    borderRadius: 4,
    alignItems: 'center',
  },
  percentText: { color: '#888', fontSize: 12 },
  tpslRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  checkbox: { width: 16, height: 16, borderWidth: 1, borderColor: '#666', borderRadius: 2 },
  tpslText: { color: '#888' },
  balanceInfo: { color: '#888', fontSize: 12, marginBottom: 4 },
  tradeButton: { paddingVertical: 16, borderRadius: 4, alignItems: 'center', marginTop: 12 },
  longButton: { backgroundColor: '#00A3FF' },
  shortButton: { backgroundColor: '#FF5252' },
  buttonDisabled: { opacity: 0.6 },
  tradeButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  priceLabel: { color: '#888', fontSize: 12, marginTop: 8 },
  orderBook: { flex: 1 },
  orderBookHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  orderBookTitle: { color: '#888', fontSize: 12 },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  orderPrice: { fontSize: 14 },
  orderAmount: { color: '#888', fontSize: 14 },
  currentPriceRow: {
    paddingVertical: 8,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1A2332',
  },
  currentPrice: { color: '#00A3FF', fontSize: 20, fontWeight: 'bold' },
  currentPriceUsd: { color: '#888', fontSize: 12 },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  tab: { paddingVertical: 12, paddingHorizontal: 16 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#00A3FF' },
  tabText: { color: '#666', fontSize: 14 },
  tabTextActive: { color: '#00A3FF' },
  positionList: { padding: 16 },
  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyText: { color: '#666', marginTop: 12 },
  positionItem: { backgroundColor: '#1A2332', borderRadius: 8, padding: 16, marginBottom: 12 },
  positionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  positionSymbol: { color: '#FFF', fontWeight: 'bold' },
  positionAction: { fontWeight: 'bold' },
  positionDetails: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  positionDetail: { color: '#888' },
  closeButton: {
    backgroundColor: '#FF5252',
    paddingVertical: 8,
    borderRadius: 4,
    alignItems: 'center',
  },
  closeButtonText: { color: '#FFF', fontWeight: '600' },
});
