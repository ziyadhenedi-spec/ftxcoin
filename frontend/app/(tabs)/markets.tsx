import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePriceStore } from '../../src/store/priceStore';
import { useRouter } from 'expo-router';

export default function MarketsScreen() {
  const router = useRouter();
  const { prices, fetchPrices, isLoading } = usePriceStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'change'>('change');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    fetchPrices();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPrices();
    setRefreshing(false);
  };

  const filteredPrices = prices
    .filter((p) =>
      p.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') comparison = a.symbol.localeCompare(b.symbol);
      else if (sortBy === 'price') comparison = a.price - b.price;
      else comparison = a.change_24h - b.change_24h;
      return sortOrder === 'desc' ? -comparison : comparison;
    });

  const handleSort = (newSortBy: 'name' | 'price' | 'change') => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Markets</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search coins..."
          placeholderTextColor="#666"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.tableHeader}>
        <TouchableOpacity style={styles.headerCell} onPress={() => handleSort('name')}>
          <Text style={styles.headerText}>Pair</Text>
          {sortBy === 'name' && (
            <Ionicons name={sortOrder === 'asc' ? 'caret-up' : 'caret-down'} size={12} color="#00C853" />
          )}
        </TouchableOpacity>
        <TouchableOpacity style={[styles.headerCell, styles.centerCell]} onPress={() => handleSort('price')}>
          <Text style={styles.headerText}>Price</Text>
          {sortBy === 'price' && (
            <Ionicons name={sortOrder === 'asc' ? 'caret-up' : 'caret-down'} size={12} color="#00C853" />
          )}
        </TouchableOpacity>
        <TouchableOpacity style={[styles.headerCell, styles.rightCell]} onPress={() => handleSort('change')}>
          <Text style={styles.headerText}>24h Change</Text>
          {sortBy === 'change' && (
            <Ionicons name={sortOrder === 'asc' ? 'caret-up' : 'caret-down'} size={12} color="#00C853" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00C853" />
        }
      >
        {filteredPrices.map((crypto) => (
          <TouchableOpacity
            key={crypto.symbol}
            style={styles.row}
            onPress={() => router.push('/(tabs)/futures')}
          >
            <View style={styles.pairCell}>
              <View style={styles.cryptoIcon}>
                <Text style={styles.cryptoIconText}>{crypto.symbol[0]}</Text>
              </View>
              <View>
                <Text style={styles.symbolText}>{crypto.symbol}/USDT</Text>
                <Text style={styles.nameText}>{crypto.name}</Text>
              </View>
            </View>
            <Text style={styles.priceText}>
              ${crypto.price < 1 ? crypto.price.toFixed(6) : crypto.price.toLocaleString()}
            </Text>
            <View
              style={[
                styles.changeBadge,
                { backgroundColor: crypto.change_24h >= 0 ? '#00C85320' : '#FF525220' },
              ]}
            >
              <Text
                style={[
                  styles.changeText,
                  { color: crypto.change_24h >= 0 ? '#00C853' : '#FF5252' },
                ]}
              >
                {crypto.change_24h >= 0 ? '+' : ''}{crypto.change_24h.toFixed(2)}%
              </Text>
            </View>
          </TouchableOpacity>
        ))}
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
    padding: 16,
  },
  title: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2332',
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  headerCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  centerCell: {
    justifyContent: 'center',
  },
  rightCell: {
    justifyContent: 'flex-end',
  },
  headerText: {
    color: '#666',
    fontSize: 14,
  },
  list: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2332',
  },
  pairCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cryptoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A3A4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cryptoIconText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  symbolText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  nameText: {
    color: '#666',
    fontSize: 12,
  },
  priceText: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
    textAlign: 'center',
  },
  changeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  changeText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
