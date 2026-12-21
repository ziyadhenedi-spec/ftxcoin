// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 763 (app/(tabs)/futures.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import { LineChart } from 'react-native-gifted-charts';
import CandleChart from '../../src/components/CandleChart';
import { usePriceStore } from '../../src/store/priceStore';
import { useAuthStore } from '../../src/store/authStore';
import { useLanguageStore } from '../../src/store/languageStore';
import { marketAPI, tradingAPI, walletAPI } from '../../src/services/api';

const w = [
  { label: '1min', value: 60 },
  { label: '2min', value: 120 },
  { label: '5min', value: 300 },
  { label: '10min', value: 600 },
];

export default function FuturesScreen() {
  const { symbol: e } = useLocalSearchParams(),
    { prices: prices, fetchPrices: fetchPrices, getPrice: getPrice } = usePriceStore(),
    { user: user, updateWallet: updateWallet } = useAuthStore(),
    { t: translate } = useLanguageStore(),
    [value1, setValue1] = useState(e || 'BTC');
  useEffect(() => {
    e && setValue1(e);
  }, [e]);
  const [value2, setValue2] = useState(60),
    [input1, setInput1] = useState(''),
    [flag1, setFlag1] = useState(0),
    [value3, setValue3] = useState(translate('position_order')),
    [trades, setTrades] = useState([]),
    [flag2, setFlag2] = useState(false),
    [input2, setInput2] = useState(''),
    [flag3, setFlag3] = useState(false),
    [list1, setList1] = useState([]),
    [map, setMap] = useState([]),
    [flag4, setFlag4] = useState(true),
    te = useRef(null),
    oe = getPrice(value1);
  useEffect(() => {
    fetchPrices();
    loadTrades();
    loadPriceHistory();
    loadWallet();
    const e = setInterval(() => {
      fetchPrices();
      loadTrades();
      loadWallet();
    }, 5e3);
    return () => clearInterval(e);
  }, [value1]);
  const loadPriceHistory = async () => {
    try {
      const e = await marketAPI.getPriceHistory(value1);
      if (e.data && e.data.length > 0) {
        if (undefined !== e.data[0].open) {
          const t = e.data.map((e) => ({
            time: e.time || 0,
            open: e.open || 0,
            high: e.high || 0,
            low: e.low || 0,
            close: e.close || 0,
          }));
          setMap(t);
          setList1(t.map((e) => ({ value: e.close })));
        } else {
          const t = e.data.map((e) => e.price || e.value || 0),
            o = t[0] || 100,
            l = 15,
            n = Math.max(1, Math.floor(t.length / l)),
            i = [];
          for (let e = 0; e < t.length; e += n) {
            const o = t.slice(e, e + n),
              l = o[0],
              d = o[o.length - 1],
              s = Math.max(...o),
              c = Math.min(...o);
            i.push({ time: e, open: l, high: s, low: c, close: d });
          }
          if (i.length < 5) {
            let e = 0.99 * o;
            const t = [];
            for (let o = 0; o < l; o++) {
              const l = e * (0.03 * Math.random() - 0.015),
                n = e,
                i = e + l,
                d = Math.max(n, i) * (1 + 0.005 * Math.random()),
                s = Math.min(n, i) * (1 - 0.005 * Math.random());
              t.push({
                time: o,
                open: +n.toFixed(2),
                high: +d.toFixed(2),
                low: +s.toFixed(2),
                close: +i.toFixed(2),
              });
              e = i;
            }
            setMap(t);
            setList1(t.map((e) => ({ value: e.close })));
          } else (setMap(i), setList1(i.map((e) => ({ value: e.close }))));
        }
      }
    } catch (e) {
      console.error('Error loading chart:', e);
    }
  };
  useEffect(() => {
    const handler1 = () => {
      const e = new Date().getSeconds();
      setFlag1(value2 - (e % value2));
    };
    handler1();
    te.current = setInterval(handler1, 1e3);
    return () => {
      te.current && clearInterval(te.current);
    };
  }, [value2]);
  const loadTrades = async () => {
      try {
        const e = (await tradingAPI.getTrades()).data.trades || [];
        console.log('Total trades fetched:', e.length);
        setTrades(e);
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
    handleCreateTrade = async (e) => {
      if (!input1 || parseFloat(input1) <= 0)
        return void Alert.alert(translate('error'), translate('fill_all_fields'));
      const t = parseFloat(input1);
      if (t > (user?.wallet?.USDT || 0))
        Alert.alert(translate('error'), translate('insufficient_balance'));
      else {
        setFlag2(true);
        try {
          await tradingAPI.createTrade({
            trade_type: 'futures',
            action: e,
            symbol: `${value1}/USDT`,
            amount: t,
            duration: value2,
          });
          Alert.alert(translate('success'), translate('order_placed'));
          setInput1('');
          loadTrades();
          loadWallet();
        } catch (e) {
          Alert.alert(translate('error'), e.response?.data?.detail || translate('order_failed'));
        } finally {
          setFlag2(false);
        }
      }
    },
    [selected1, setSelected1] = useState(null),
    handler2 = (e, t = '#00A3FF') => {
      setSelected1({ text: e, color: t });
      setTimeout(() => setSelected1(null), 3e3);
    },
    handler3 = (e) =>
      e.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    ue = new Date(),
    fe = new Date(ue.getTime() + 1e3 * flag1);
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity>
          <Ionicons name="menu" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Text style={styles.symbolText}>
            {value1}
            {' / USDT'}
          </Text>
          <Text
            style={[
              styles.changeText,
              { color: (oe?.change_24h || 0) >= 0 ? '#00A3FF' : '#FF5252' },
            ]}
          >{`${(oe?.change_24h || 0) >= 0 ? '+' : ''}${(oe?.change_24h || 0).toFixed(2)}%`}</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity>
            <Ionicons name="information-circle-outline" size={24} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Text style={styles.trendText}>Trend</Text>
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView style={styles.content}>
        <View style={styles.durationTabs}>
          {w.map((e) => (
            <TouchableOpacity
              style={[styles.durationTab, value2 === e.value && styles.durationTabActive]}
              onPress={() => setValue2(e.value)}
              key={e.value}
            >
              <Text style={[styles.durationText, value2 === e.value && styles.durationTextActive]}>
                {e.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.orderInfo}>
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderLabel}>Order deadline(UTC+3)</Text>
            <Text style={styles.countdownLabel}>Countdown</Text>
            <Text style={styles.periodLabel}>Time Period</Text>
          </View>
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderValue}>{`${ue.toLocaleDateString()} ${handler3(ue)}`}</Text>
            <Text style={styles.countdownValue}>
              {flag1}
              {' s'}
            </Text>
            <Text style={styles.periodValue}>{`${handler3(ue)}~${handler3(fe)}`}</Text>
          </View>
        </View>
        <View style={styles.priceContainer}>
          <View style={styles.chartWrapper}>
            <View style={styles.priceHeader}>
              <Text style={styles.chartPrice}>{oe?.price?.toLocaleString() || '0.00'}</Text>
              <Text
                style={[
                  styles.priceChangeRate,
                  { color: (oe?.change_24h || 0) >= 0 ? '#00A3FF' : '#FF5252' },
                ]}
              >
                {(oe?.change_24h || 0).toFixed(2)}%
              </Text>
            </View>
            <View
              style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 4, gap: 6 }}
            >
              <TouchableOpacity
                onPress={() => setFlag4(false)}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 4,
                  backgroundColor: flag4 ? 'transparent' : '#00A3FF33',
                }}
              >
                <Text style={{ color: flag4 ? '#666' : '#00A3FF', fontSize: 10 }}>Line</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setFlag4(true)}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 4,
                  backgroundColor: flag4 ? '#00A3FF33' : 'transparent',
                }}
              >
                <Text style={{ color: flag4 ? '#00A3FF' : '#666', fontSize: 10 }}>Candles</Text>
              </TouchableOpacity>
            </View>
            {flag4 && map.length > 0 ? (
              <CandleChart data={map} width={350} height={160} />
            ) : !flag4 && list1.length > 0 ? (
              <LineChart
                data={list1}
                width={350}
                height={180}
                color="#00A3FF"
                thickness={2.5}
                hideDataPoints={true}
                noOfSections={4}
                yAxisLabelWidth={50}
                yAxisTextStyle={{ color: '#666', fontSize: 9 }}
                xAxisLabelTextStyle={{ color: '#666', fontSize: 9 }}
                backgroundColor="transparent"
                initialSpacing={0}
                endSpacing={0}
                curved={true}
                gradientColor="#00A3FF"
                startFillColor="rgba(0, 163, 255, 0.3)"
                endFillColor="rgba(0, 163, 255, 0.02)"
                gridConfig={{ gridLineColor: '#1a2332', horizontalLinesOpacity: 0.5 }}
              />
            ) : (
              <View style={styles.chartArea}>
                <ActivityIndicator color="#00A3FF" />
              </View>
            )}
          </View>
          <View style={styles.volumeInfo}>
            <Text style={styles.volumeLabel}>VOL(5,10,20)</Text>
            <View style={styles.maRow}>
              <Text style={styles.ma5}>MA5: 14.08</Text>
              <Text style={styles.ma10}>MA10: 9.79</Text>
              <Text style={styles.ma20}>MA20: 11</Text>
            </View>
          </View>
        </View>
        <View style={styles.tradeTabs}>
          {[translate('position_order'), translate('historical_orders')].map((e) => (
            <TouchableOpacity
              style={[styles.tradeTab, value3 === e && styles.tradeTabActive]}
              onPress={() => setValue3(e)}
              key={e}
            >
              <Text style={[styles.tradeTabText, value3 === e && styles.tradeTabTextActive]}>
                {e}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.tradeList}>
          {(() => {
            const e = trades.filter((e) =>
              value3 === translate('position_order') ? 'open' === e.status : 'closed' === e.status,
            );
            return 0 === e.length ? (
              <View style={styles.emptyState}>
                <Ionicons name="document-outline" size={64} color="#333" />
                <Text style={styles.emptyText}>{translate('no_transactions')}</Text>
              </View>
            ) : (
              e.map((e) => (
                <View style={styles.tradeItem} key={e.id}>
                  <View>
                    <Text style={styles.tradeSymbol}>{e.symbol}</Text>
                    <Text style={styles.tradeTime}>
                      {new Date(e.created_at).toLocaleTimeString()}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.tradeAction,
                      { color: 'call' === e.action ? '#00A3FF' : '#FF5252' },
                    ]}
                  >
                    {e.action.toUpperCase()}
                  </Text>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.tradeAmount}>${e.amount}</Text>
                    {'closed' === e.status && (
                      <Text
                        style={[
                          styles.profitText,
                          { color: e.profit_loss >= 0 ? '#00A3FF' : '#FF5252' },
                        ]}
                      >
                        {e.profit_loss >= 0 ? '+' : ''}
                        {e.profit_loss.toFixed(2)}
                      </Text>
                    )}
                  </View>
                </View>
              ))
            );
          })()}
        </View>
        <View
          style={[
            styles.activeTradeCard,
            { backgroundColor: trades.some((e) => 'open' === e.status) ? '#1A2332' : '#1e2126' },
          ]}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ color: '#00A3FF', fontSize: 11, fontWeight: 'bold' }}>
              {translate('system_status')}
            </Text>
            <Text style={{ color: '#666', fontSize: 10 }}>
              {translate('status')}: Active ({trades.length})
            </Text>
          </View>
          {selected1 && (
            <View
              style={{
                backgroundColor: `${selected1.color}22`,
                padding: 8,
                borderRadius: 6,
                marginBottom: 8,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name={'#00A3FF' === selected1.color ? 'checkmark-circle' : 'alert-circle'}
                size={16}
                color={selected1.color}
              />
              <Text style={{ color: selected1.color, marginLeft: 6, fontWeight: 'bold' }}>
                {selected1.text}
              </Text>
            </View>
          )}
          {(() => {
            const e = trades.find((e) => 'open' === e.status);
            if (!e)
              return (
                <View
                  style={{
                    alignItems: 'center',
                    paddingVertical: 15,
                    borderStyle: 'dashed',
                    borderWidth: 1,
                    borderColor: '#333',
                    borderRadius: 8,
                  }}
                >
                  <Ionicons
                    name="flash-outline"
                    size={20}
                    color="#555"
                    style={{ marginBottom: 5 }}
                  />
                  <Text style={[styles.activeTradeValue, { color: '#888', fontWeight: 'bold' }]}>
                    {translate('ready_enter_code')}
                  </Text>
                  <Text style={{ color: '#555', fontSize: 10, marginTop: 4 }}>
                    {translate('enter_code_instr')}
                  </Text>
                </View>
              );
            const t = (0.01 * (user?.wallet?.USDT || 0)).toFixed(2);
            return (
              <>
                <View
                  style={[
                    styles.activeTradeRow,
                    {
                      backgroundColor: '#00A3FF11',
                      padding: 10,
                      borderRadius: 8,
                      marginBottom: 12,
                    },
                  ]}
                >
                  <Text style={[styles.activeTradeLabel, { color: '#00A3FF' }]}>
                    {translate('status')}:
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <ActivityIndicator size="small" color="#00A3FF" style={{ marginRight: 6 }} />
                    <Text
                      style={[styles.activeTradeValue, { color: '#00A3FF', fontWeight: 'bold' }]}
                    >
                      {translate('order_active')}
                    </Text>
                  </View>
                </View>
                <View style={styles.activeTradeRow}>
                  <Text style={styles.activeTradeLabel}>{translate('investment_amount')}:</Text>
                  <Text style={styles.activeTradeValue}>
                    {e.amount}
                    {' USDT'}
                  </Text>
                </View>
                <View style={styles.activeTradeRow}>
                  <Text style={styles.activeTradeLabel}>{translate('direction')}:</Text>
                  <Text
                    style={[
                      styles.activeTradeValue,
                      { color: 'call' === e.action ? '#00A3FF' : '#FF5252', fontWeight: 'bold' },
                    ]}
                  >
                    {e.symbol}
                    {' / '}
                    {'call' === e.action ? translate('call') : translate('put')}
                  </Text>
                </View>
                <View style={styles.activeTradeRow}>
                  <Text style={styles.activeTradeLabel}>{translate('risk_display')}:</Text>
                  <Text style={styles.activeTradeValue}>
                    {t}
                    {' USDT'}
                  </Text>
                </View>
                <View style={styles.activeTradeRow}>
                  <Text style={styles.activeTradeLabel}>{translate('start_time')}:</Text>
                  <Text style={styles.activeTradeValue}>
                    {new Date(e.created_at).toLocaleTimeString()}
                  </Text>
                </View>
              </>
            );
          })()}
        </View>
        <View style={styles.codeInput}>
          <TouchableOpacity style={styles.followButton} onPress={loadTrades}>
            <Ionicons name="refresh" size={20} color="#FFF" />
            <Text style={styles.followText}>{translate('refresh_trades') || 'Refresh Trades'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.historyButton}>
            <Ionicons name="document-text" size={20} color="#FFF" />
            <Text style={styles.historyText}>Copying history</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.orderCodeContainer}>
          <TextInput
            style={styles.orderCodeInput}
            placeholder="Please enter the exact order code"
            placeholderTextColor="#666"
            value={input2}
            onChangeText={setInput2}
            autoCapitalize="none"
          />
          <TouchableOpacity
            style={[styles.confirmButton, flag3 && styles.buttonDisabled]}
            onPress={async () => {
              if (input2) {
                setFlag3(true);
                try {
                  const e = await tradingAPI.redeemOrderCode(input2);
                  handler2(e.data.message || translate('order_placed'), '#00A3FF');
                  setInput2('');
                  loadTrades();
                  loadWallet();
                } catch (e) {
                  console.error('Redeem error:', e.response?.data || e);
                  const t = translate(e.response?.data?.detail || 'invalid_code');
                  handler2(t, '#FF5252');
                } finally {
                  setFlag3(false);
                }
              } else handler2(translate('please_enter_code'), '#FF5252');
            }}
            disabled={flag3}
          >
            <Text style={styles.confirmText}>
              {flag3 ? '...' : translate('confirm_order') || 'Confirm Order'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <View style={styles.bottomButtons}>
        <View style={styles.amountInput}>
          <Text style={styles.amountLabel}>
            {translate('amount')}
            {' (USDT)'}
          </Text>
          <TextInput
            style={styles.amountInputField}
            placeholder={translate('amount_placeholder') || 'Enter amount'}
            placeholderTextColor="#666"
            value={input1}
            onChangeText={setInput1}
            keyboardType="numeric"
          />
          <Text style={styles.balanceText}>
            {translate('balance')}
            {': '}
            {(user?.wallet?.USDT || 0).toFixed(2)}
            {' USDT'}
          </Text>
        </View>
        <View style={styles.tradeButtons}>
          <TouchableOpacity
            style={[styles.callButton, flag2 && styles.buttonDisabled]}
            onPress={() => handleCreateTrade('call')}
            disabled={flag2}
          >
            <Ionicons name="trending-up" size={20} color="#FFF" />
            <Text style={styles.buttonLabel}>{translate('call')}</Text>
            <Text style={styles.buttonPercentage}>61.39%</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.putButton, flag2 && styles.buttonDisabled]}
            onPress={() => handleCreateTrade('put')}
            disabled={flag2}
          >
            <Text style={styles.buttonPercentage}>63.61%</Text>
            <Ionicons name="trending-down" size={20} color="#FFF" />
            <Text style={styles.buttonLabel}>{translate('put')}</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  symbolText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  changeText: { fontSize: 14 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  trendText: { color: '#FFF', fontSize: 14 },
  content: { flex: 1 },
  durationTabs: { flexDirection: 'row', paddingHorizontal: 16, gap: 8 },
  durationTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    backgroundColor: '#1A2332',
  },
  durationTabActive: { backgroundColor: '#3D4A3D' },
  durationText: { color: '#888', fontSize: 14 },
  durationTextActive: { color: '#00A3FF' },
  orderInfo: { padding: 16 },
  orderInfoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  orderLabel: { color: '#888', fontSize: 12 },
  countdownLabel: { color: '#00A3FF', fontSize: 12 },
  periodLabel: { color: '#888', fontSize: 12 },
  orderValue: { color: '#FFF', fontSize: 12 },
  countdownValue: { color: '#00A3FF', fontSize: 16, fontWeight: 'bold' },
  periodValue: { color: '#FFF', fontSize: 12 },
  priceContainer: { paddingHorizontal: 16, marginBottom: 16 },
  chartWrapper: {
    backgroundColor: '#1A2332',
    borderRadius: 12,
    padding: 16,
    height: 220,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  priceHeader: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 12 },
  chartPrice: { color: '#FFF', fontSize: 28, fontWeight: 'bold' },
  priceChangeRate: { fontSize: 16, fontWeight: '600' },
  chartArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  volumeInfo: { marginTop: 12 },
  volumeLabel: { color: '#888', fontSize: 12 },
  maRow: { flexDirection: 'row', gap: 16 },
  ma5: { color: '#FFD700', fontSize: 12 },
  ma10: { color: '#00BFFF', fontSize: 12 },
  ma20: { color: '#FF69B4', fontSize: 12 },
  tradeTabs: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 16, gap: 16 },
  tradeTab: { paddingBottom: 8 },
  tradeTabActive: { borderBottomWidth: 2, borderBottomColor: '#00A3FF' },
  tradeTabText: { color: '#666', fontSize: 12 },
  tradeTabTextActive: { color: '#00A3FF' },
  tradeList: { padding: 16, minHeight: 100 },
  emptyState: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { color: '#666', marginTop: 8 },
  tradeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  tradeSymbol: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  tradeTime: { color: '#666', fontSize: 10, marginTop: 2 },
  tradeAction: { fontWeight: 'bold', fontSize: 14 },
  tradeAmount: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  profitText: { fontSize: 12, fontWeight: 'bold', marginTop: 2 },
  activeTradeCard: {
    backgroundColor: '#1A2332',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00A3FF33',
  },
  activeTradeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  activeTradeLabel: { color: '#888', fontSize: 12 },
  activeTradeValue: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00A3FF1A',
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
  },
  statusText: { color: '#00A3FF', fontSize: 11, fontWeight: '600' },
  codeInput: { flexDirection: 'row', paddingHorizontal: 16, gap: 8 },
  followButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A2332',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 4,
  },
  followText: { color: '#FFF', fontSize: 12 },
  historyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A2332',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 4,
  },
  historyText: { color: '#FFF', fontSize: 12 },
  orderCodeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 16,
    gap: 8,
  },
  orderCodeInput: {
    flex: 1,
    backgroundColor: '#1A2332',
    borderRadius: 8,
    paddingHorizontal: 16,
    color: '#FFF',
    height: 44,
  },
  confirmButton: {
    backgroundColor: '#00A3FF',
    paddingHorizontal: 24,
    borderRadius: 8,
    justifyContent: 'center',
  },
  confirmText: { color: '#FFF', fontWeight: 'bold' },
  bottomButtons: {
    padding: 16,
    backgroundColor: '#0D1421',
    borderTopWidth: 1,
    borderTopColor: '#1A2332',
  },
  amountInput: { marginBottom: 12 },
  amountLabel: { color: '#888', fontSize: 12, marginBottom: 4 },
  amountInputField: {
    backgroundColor: '#1A2332',
    borderRadius: 8,
    paddingHorizontal: 16,
    color: '#FFF',
    height: 44,
  },
  balanceText: { color: '#666', fontSize: 12, marginTop: 4 },
  tradeButtons: { flexDirection: 'row', gap: 12 },
  callButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00A3FF',
    paddingVertical: 16,
    borderRadius: 8,
    gap: 8,
  },
  putButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF5252',
    paddingVertical: 16,
    borderRadius: 8,
    gap: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonLabel: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  buttonPercentage: { color: '#FFF', fontSize: 14 },
});
