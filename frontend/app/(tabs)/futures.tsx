import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePriceStore } from '../../src/store/priceStore';
import { useAuthStore } from '../../src/store/authStore';
import { tradingAPI, walletAPI } from '../../src/services/api';

const DURATIONS = [
  { label: '60s', value: 60 },
  { label: '120s', value: 120 },
  { label: '5min', value: 300 },
  { label: '10min', value: 600 },
];

export default function FuturesScreen() {
  const { prices, fetchPrices, getPrice } = usePriceStore();
  const { user, updateWallet } = useAuthStore();
  const [selectedSymbol, setSelectedSymbol] = useState('BTC');
  const [selectedDuration, setSelectedDuration] = useState(60);
  const [amount, setAmount] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [activeTab, setActiveTab] = useState('Position order');
  const [trades, setTrades] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  const currentPrice = getPrice(selectedSymbol);

  useEffect(() => {
    fetchPrices();
    loadTrades();
    const interval = setInterval(fetchPrices, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Calculate countdown to next period
    const updateCountdown = () => {
      const now = new Date();
      const seconds = now.getSeconds();
      const remaining = selectedDuration - (seconds % selectedDuration);
      setCountdown(remaining);
    };
    updateCountdown();
    countdownRef.current = setInterval(updateCountdown, 1000);
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [selectedDuration]);

  const loadTrades = async () => {
    try {
      const response = await tradingAPI.getTrades();
      setTrades(response.data.trades.filter((t: any) => t.trade_type === 'futures'));
    } catch (error) {
      console.error('Error loading trades:', error);
    }
  };

  const loadWallet = async () => {
    try {
      const response = await walletAPI.getWallet();
      updateWallet(response.data.wallet);
    } catch (error) {
      console.error('Error loading wallet:', error);
    }
  };

  const handleTrade = async (action: 'call' | 'put') => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const tradeAmount = parseFloat(amount);
    const balance = user?.wallet?.USDT || 0;

    if (tradeAmount > balance) {
      Alert.alert('Error', 'Insufficient USDT balance');
      return;
    }

    setIsLoading(true);
    try {
      await tradingAPI.createTrade({
        trade_type: 'futures',
        action,
        symbol: `${selectedSymbol}/USDT`,
        amount: tradeAmount,
        duration: selectedDuration,
      });

      Alert.alert('Success', `${action.toUpperCase()} order placed!`);
      setAmount('');
      loadTrades();
      loadWallet();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to place order');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const now = new Date();
  const nextPeriod = new Date(now.getTime() + countdown * 1000);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Ionicons name="menu" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Text style={styles.symbolText}>{selectedSymbol} / USDT</Text>
          <Text style={[
            styles.changeText,
            { color: (currentPrice?.change_24h || 0) >= 0 ? '#00C853' : '#FF5252' }
          ]}>
            {(currentPrice?.change_24h || 0) >= 0 ? '+' : ''}{(currentPrice?.change_24h || 0).toFixed(2)}%
          </Text>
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
        {/* Duration Tabs */}
        <View style={styles.durationTabs}>
          {DURATIONS.map((d) => (
            <TouchableOpacity
              key={d.value}
              style={[
                styles.durationTab,
                selectedDuration === d.value && styles.durationTabActive,
              ]}
              onPress={() => setSelectedDuration(d.value)}
            >
              <Text style={[
                styles.durationText,
                selectedDuration === d.value && styles.durationTextActive,
              ]}>
                {d.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Order Info */}
        <View style={styles.orderInfo}>
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderLabel}>Order deadline(UTC+3)</Text>
            <Text style={styles.countdownLabel}>Countdown</Text>
            <Text style={styles.periodLabel}>Time Period</Text>
          </View>
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderValue}>
              {now.toLocaleDateString()} {formatTime(now)}
            </Text>
            <Text style={styles.countdownValue}>{countdown} s</Text>
            <Text style={styles.periodValue}>
              {formatTime(now)}~{formatTime(nextPeriod)}
            </Text>
          </View>
        </View>

        {/* Price Display */}
        <View style={styles.priceContainer}>
          <View style={styles.chartPlaceholder}>
            <View style={styles.chartArea}>
              <Text style={styles.chartPrice}>
                {currentPrice?.price?.toLocaleString() || '0.00'}
              </Text>
            </View>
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

        {/* Tabs */}
        <View style={styles.tradeTabs}>
          {['Position order', 'Historical orders', 'Invited me', 'Follow-up'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tradeTab, activeTab === tab && styles.tradeTabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[
                styles.tradeTabText,
                activeTab === tab && styles.tradeTabTextActive
              ]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Trade List */}
        <View style={styles.tradeList}>
          {trades.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-outline" size={64} color="#333" />
              <Text style={styles.emptyText}>No orders yet</Text>
            </View>
          ) : (
            trades.slice(0, 5).map((trade: any) => (
              <View key={trade.id} style={styles.tradeItem}>
                <Text style={styles.tradeSymbol}>{trade.symbol}</Text>
                <Text style={[
                  styles.tradeAction,
                  { color: trade.action === 'call' ? '#00C853' : '#FF5252' }
                ]}>
                  {trade.action.toUpperCase()}
                </Text>
                <Text style={styles.tradeAmount}>${trade.amount}</Text>
              </View>
            ))
          )}
        </View>

        {/* Order Code Input */}
        <View style={styles.codeInput}>
          <TouchableOpacity style={styles.followButton}>
            <Ionicons name="add" size={20} color="#FFF" />
            <Text style={styles.followText}>Initiate a follow-up order</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.historyButton}>
            <Ionicons name="document-text" size={20} color="#FFF" />
            <Text style={styles.historyText}>Copying history</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.orderCodeContainer}>
          <TextInput
            style={styles.orderCodeInput}
            placeholder="Please enter the order code"
            placeholderTextColor="#666"
          />
          <TouchableOpacity style={styles.confirmButton}>
            <Text style={styles.confirmText}>Confirm</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom Trading Buttons */}
      <View style={styles.bottomButtons}>
        <View style={styles.amountInput}>
          <Text style={styles.amountLabel}>Amount (USDT)</Text>
          <TextInput
            style={styles.amountInputField}
            placeholder="Enter amount"
            placeholderTextColor="#666"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
          />
          <Text style={styles.balanceText}>
            Balance: {(user?.wallet?.USDT || 0).toFixed(2)} USDT
          </Text>
        </View>
        <View style={styles.tradeButtons}>
          <TouchableOpacity
            style={[styles.callButton, isLoading && styles.buttonDisabled]}
            onPress={() => handleTrade('call')}
            disabled={isLoading}
          >
            <Ionicons name="trending-up" size={20} color="#FFF" />
            <Text style={styles.buttonLabel}>CALL</Text>
            <Text style={styles.buttonPercentage}>61.39%</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.putButton, isLoading && styles.buttonDisabled]}
            onPress={() => handleTrade('put')}
            disabled={isLoading}
          >
            <Text style={styles.buttonPercentage}>63.61%</Text>
            <Ionicons name="trending-down" size={20} color="#FFF" />
            <Text style={styles.buttonLabel}>PUT</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    alignItems: 'center',
  },
  symbolText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  changeText: {
    fontSize: 14,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  trendText: {
    color: '#FFF',
    fontSize: 14,
  },
  content: {
    flex: 1,
  },
  durationTabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
  },
  durationTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    backgroundColor: '#1A2332',
  },
  durationTabActive: {
    backgroundColor: '#3D4A3D',
  },
  durationText: {
    color: '#888',
    fontSize: 14,
  },
  durationTextActive: {
    color: '#00C853',
  },
  orderInfo: {
    padding: 16,
  },
  orderInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  orderLabel: {
    color: '#888',
    fontSize: 12,
  },
  countdownLabel: {
    color: '#00C853',
    fontSize: 12,
  },
  periodLabel: {
    color: '#888',
    fontSize: 12,
  },
  orderValue: {
    color: '#FFF',
    fontSize: 12,
  },
  countdownValue: {
    color: '#00C853',
    fontSize: 16,
    fontWeight: 'bold',
  },
  periodValue: {
    color: '#FFF',
    fontSize: 12,
  },
  priceContainer: {
    height: 200,
    paddingHorizontal: 16,
  },
  chartPlaceholder: {
    flex: 1,
    backgroundColor: '#1A2332',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartArea: {
    padding: 16,
  },
  chartPrice: {
    color: '#00C853',
    fontSize: 32,
    fontWeight: 'bold',
  },
  volumeInfo: {
    marginTop: 8,
  },
  volumeLabel: {
    color: '#888',
    fontSize: 12,
  },
  maRow: {
    flexDirection: 'row',
    gap: 16,
  },
  ma5: {
    color: '#FFD700',
    fontSize: 12,
  },
  ma10: {
    color: '#00BFFF',
    fontSize: 12,
  },
  ma20: {
    color: '#FF69B4',
    fontSize: 12,
  },
  tradeTabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 16,
  },
  tradeTab: {
    paddingBottom: 8,
  },
  tradeTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#00C853',
  },
  tradeTabText: {
    color: '#666',
    fontSize: 12,
  },
  tradeTabTextActive: {
    color: '#00C853',
  },
  tradeList: {
    padding: 16,
    minHeight: 100,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    color: '#666',
    marginTop: 8,
  },
  tradeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  tradeSymbol: {
    color: '#FFF',
    flex: 1,
  },
  tradeAction: {
    flex: 1,
    textAlign: 'center',
  },
  tradeAmount: {
    color: '#FFF',
    flex: 1,
    textAlign: 'right',
  },
  codeInput: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
  },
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
  followText: {
    color: '#FFF',
    fontSize: 12,
  },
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
  historyText: {
    color: '#FFF',
    fontSize: 12,
  },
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
    backgroundColor: '#00C853',
    paddingHorizontal: 24,
    borderRadius: 8,
    justifyContent: 'center',
  },
  confirmText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  bottomButtons: {
    padding: 16,
    backgroundColor: '#0D1421',
    borderTopWidth: 1,
    borderTopColor: '#1A2332',
  },
  amountInput: {
    marginBottom: 12,
  },
  amountLabel: {
    color: '#888',
    fontSize: 12,
    marginBottom: 4,
  },
  amountInputField: {
    backgroundColor: '#1A2332',
    borderRadius: 8,
    paddingHorizontal: 16,
    color: '#FFF',
    height: 44,
  },
  balanceText: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  tradeButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  callButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00C853',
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
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonLabel: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  buttonPercentage: {
    color: '#FFF',
    fontSize: 14,
  },
});
