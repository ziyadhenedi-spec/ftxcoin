import React, { useState, useEffect } from 'react';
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

const LEVERAGES = [1, 5, 10, 20, 50, 100];
const PERCENTAGES = [25, 50, 75, 100];

export default function PerpetualScreen() {
  const { prices, fetchPrices, getPrice } = usePriceStore();
  const { user, updateWallet } = useAuthStore();
  const [selectedSymbol, setSelectedSymbol] = useState('ETH');
  const [position, setPosition] = useState<'long' | 'short'>('long');
  const [orderType, setOrderType] = useState('Market');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [leverage, setLeverage] = useState(10);
  const [activeTab, setActiveTab] = useState('Positions');
  const [trades, setTrades] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const currentPrice = getPrice(selectedSymbol);
  const balance = user?.wallet?.USDT || 0;

  useEffect(() => {
    fetchPrices();
    loadTrades();
    const interval = setInterval(fetchPrices, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (currentPrice) {
      setPrice(currentPrice.price.toFixed(2));
    }
  }, [currentPrice]);

  const loadTrades = async () => {
    try {
      const response = await tradingAPI.getTrades();
      setTrades(response.data.trades.filter((t: any) => t.trade_type === 'perpetual'));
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

  const handleTrade = async () => {
    if (!quantity || parseFloat(quantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    const tradeAmount = parseFloat(quantity);
    if (tradeAmount > balance) {
      Alert.alert('Error', 'Insufficient USDT balance');
      return;
    }

    setIsLoading(true);
    try {
      await tradingAPI.createTrade({
        trade_type: 'perpetual',
        action: position,
        symbol: `${selectedSymbol}/USDT`,
        amount: tradeAmount,
        leverage,
      });

      Alert.alert('Success', `${position.toUpperCase()} position opened!`);
      setQuantity('');
      loadTrades();
      loadWallet();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to open position');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseTrade = async (tradeId: string) => {
    try {
      const response = await tradingAPI.closeTrade(tradeId);
      Alert.alert(
        'Position Closed',
        `Profit/Loss: ${response.data.profit_loss >= 0 ? '+' : ''}$${response.data.profit_loss.toFixed(2)}`
      );
      loadTrades();
      loadWallet();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to close position');
    }
  };

  const setPercentage = (percent: number) => {
    const maxAmount = balance / leverage;
    setQuantity((maxAmount * percent / 100).toFixed(2));
  };

  // Generate mock order book data
  const orderBook = Array.from({ length: 8 }, (_, i) => ({
    price: (currentPrice?.price || 2134) + (i - 4) * 0.5,
    amount: Math.random() * 10,
    isBuy: i >= 4,
  }));

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Ionicons name="menu" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Text style={styles.symbolText}>{selectedSymbol} / USDT Perpetual</Text>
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
            <Ionicons name="settings-outline" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.tradingContainer}>
          {/* Left Side - Order Form */}
          <View style={styles.orderForm}>
            <Text style={styles.sectionTitle}>Isolated Position</Text>

            {/* Long/Short Toggle */}
            <View style={styles.positionToggle}>
              <TouchableOpacity
                style={[styles.positionButton, position === 'long' && styles.longActive]}
                onPress={() => setPosition('long')}
              >
                <Text style={styles.positionText}>Long</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.positionButton, position === 'short' && styles.shortActive]}
                onPress={() => setPosition('short')}
              >
                <Text style={styles.positionText}>Short</Text>
              </TouchableOpacity>
            </View>

            {/* Order Type */}
            <View style={styles.orderTypeContainer}>
              <TouchableOpacity style={styles.orderTypeButton}>
                <Text style={styles.orderTypeText}>{orderType}</Text>
                <Ionicons name="chevron-down" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>

            {/* Price Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
                placeholder="Price"
                placeholderTextColor="#666"
              />
            </View>

            {/* Quantity Input */}
            <View style={styles.quantityContainer}>
              <TouchableOpacity style={styles.quantityButton}>
                <Text style={styles.quantityButtonText}>-</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.quantityInput}
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="numeric"
                placeholder="Enter quantity(Piec"
                placeholderTextColor="#666"
              />
              <TouchableOpacity style={styles.quantityButton}>
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Percentage Buttons */}
            <View style={styles.percentageRow}>
              {PERCENTAGES.map((p) => (
                <TouchableOpacity
                  key={p}
                  style={styles.percentButton}
                  onPress={() => setPercentage(p)}
                >
                  <Text style={styles.percentText}>{p}%</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* TP/SL */}
            <View style={styles.tpslRow}>
              <View style={styles.checkbox} />
              <Text style={styles.tpslText}>TP/SL</Text>
            </View>

            {/* Balance Info */}
            <Text style={styles.balanceInfo}>Available Amount {balance.toFixed(2)} USDT</Text>
            <Text style={styles.balanceInfo}>Maximum Positions 0 Pieces</Text>

            {/* Trade Button */}
            <TouchableOpacity
              style={[
                styles.tradeButton,
                position === 'long' ? styles.longButton : styles.shortButton,
                isLoading && styles.buttonDisabled,
              ]}
              onPress={handleTrade}
              disabled={isLoading}
            >
              <Text style={styles.tradeButtonText}>
                {position === 'long' ? 'Buy Long' : 'Sell Short'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.priceLabel}>Price {currentPrice?.price.toFixed(2)}</Text>
          </View>

          {/* Right Side - Order Book */}
          <View style={styles.orderBook}>
            <View style={styles.orderBookHeader}>
              <Text style={styles.orderBookTitle}>Price(USDT)</Text>
              <Text style={styles.orderBookTitle}>Amount({selectedSymbol})</Text>
            </View>
            {orderBook.map((order, index) => (
              <View key={index} style={styles.orderRow}>
                <Text style={[
                  styles.orderPrice,
                  { color: order.isBuy ? '#00C853' : '#FF5252' }
                ]}>
                  {order.price.toFixed(2)}
                </Text>
                <Text style={styles.orderAmount}>{(order.amount * 100).toFixed(0)}K</Text>
              </View>
            ))}
            <View style={styles.currentPriceRow}>
              <Text style={styles.currentPrice}>{currentPrice?.price.toFixed(2)}</Text>
              <Text style={styles.currentPriceUsd}>≈ ${currentPrice?.price.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Position Tabs */}
        <View style={styles.tabs}>
          {['Positions', 'Orders', 'History Orders', 'Trades'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Position List */}
        <View style={styles.positionList}>
          {trades.filter(t => t.status === 'open').length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-outline" size={64} color="#333" />
              <Text style={styles.emptyText}>No open positions</Text>
            </View>
          ) : (
            trades.filter(t => t.status === 'open').map((trade: any) => (
              <View key={trade.id} style={styles.positionItem}>
                <View style={styles.positionHeader}>
                  <Text style={styles.positionSymbol}>{trade.symbol}</Text>
                  <Text style={[
                    styles.positionAction,
                    { color: trade.action === 'long' ? '#00C853' : '#FF5252' }
                  ]}>
                    {trade.action.toUpperCase()} {trade.leverage}x
                  </Text>
                </View>
                <View style={styles.positionDetails}>
                  <Text style={styles.positionDetail}>Entry: ${trade.entry_price.toFixed(2)}</Text>
                  <Text style={styles.positionDetail}>Amount: ${trade.amount}</Text>
                </View>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => handleCloseTrade(trade.id)}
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
    fontSize: 16,
    fontWeight: 'bold',
  },
  changeText: {
    fontSize: 14,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 16,
  },
  content: {
    flex: 1,
  },
  tradingContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
  },
  orderForm: {
    flex: 1,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  positionToggle: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  positionButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#1A2332',
  },
  longActive: {
    backgroundColor: '#00C853',
  },
  shortActive: {
    backgroundColor: '#FF5252',
  },
  positionText: {
    color: '#FFF',
    fontWeight: '600',
  },
  orderTypeContainer: {
    marginBottom: 12,
  },
  orderTypeButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 4,
  },
  orderTypeText: {
    color: '#FFF',
  },
  inputContainer: {
    marginBottom: 12,
  },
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
  quantityButton: {
    padding: 12,
  },
  quantityButtonText: {
    color: '#FFF',
    fontSize: 20,
  },
  quantityInput: {
    flex: 1,
    color: '#FFF',
    textAlign: 'center',
  },
  percentageRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  percentButton: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: '#1A2332',
    borderRadius: 4,
    alignItems: 'center',
  },
  percentText: {
    color: '#888',
    fontSize: 12,
  },
  tpslRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderWidth: 1,
    borderColor: '#666',
    borderRadius: 2,
  },
  tpslText: {
    color: '#888',
  },
  balanceInfo: {
    color: '#888',
    fontSize: 12,
    marginBottom: 4,
  },
  tradeButton: {
    paddingVertical: 16,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 12,
  },
  longButton: {
    backgroundColor: '#00C853',
  },
  shortButton: {
    backgroundColor: '#FF5252',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  tradeButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  priceLabel: {
    color: '#888',
    fontSize: 12,
    marginTop: 8,
  },
  orderBook: {
    flex: 1,
  },
  orderBookHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  orderBookTitle: {
    color: '#888',
    fontSize: 12,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  orderPrice: {
    fontSize: 14,
  },
  orderAmount: {
    color: '#888',
    fontSize: 14,
  },
  currentPriceRow: {
    paddingVertical: 8,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1A2332',
  },
  currentPrice: {
    color: '#00C853',
    fontSize: 20,
    fontWeight: 'bold',
  },
  currentPriceUsd: {
    color: '#888',
    fontSize: 12,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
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
  positionList: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    color: '#666',
    marginTop: 12,
  },
  positionItem: {
    backgroundColor: '#1A2332',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  positionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  positionSymbol: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  positionAction: {
    fontWeight: 'bold',
  },
  positionDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  positionDetail: {
    color: '#888',
  },
  closeButton: {
    backgroundColor: '#FF5252',
    paddingVertical: 8,
    borderRadius: 4,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
});
