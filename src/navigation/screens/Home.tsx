import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Image
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { RootStackParamList } from '../../types';
import { fetchLiveMetalPrice } from '../../services/metal';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

const METAL_METADATA: Record<string, { img: string; subtitle: string }> = {
  gold: {
    subtitle: 'Gold (XAU)',
    img: 'https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=300&q=80'
  },
  silver: {
    subtitle: 'Silver (XAG)',
    img: 'https://images.unsplash.com/photo-1605792657660-596af9009e82?auto=format&fit=crop&w=300&q=80'
  },
  platinum: {
    subtitle: 'Platinum (XPT)',
    img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=300&q=80'
  },
  palladium: {
    subtitle: 'Palladium (XPD)',
    img: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=300&q=80'
  },
};

export default function Home() {
  const queryClient = useQueryClient();
  const metals: Array<RootStackParamList['Details']['metal']['id']> = ['gold', 'silver', 'platinum', 'palladium'];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.headerContainer}>
        <View style={styles.titleRow}>
          <Text style={styles.appTitle}>Simplify Money</Text>
          <TouchableOpacity
            onPress={() => queryClient.invalidateQueries({ queryKey: ['metals'] })}
            style={styles.refreshBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.refreshBtnText}>⟳ Refresh</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>Precious Metals Spot Market Terminal</Text>
      </View>

      <View style={styles.listContainer}>
        {metals.map((metalId) => (
          <MetalTile key={metalId} metalId={metalId} />
        ))}
      </View>
    </ScrollView>
  );
}

function MetalTile({ metalId }: { metalId: string }) {
  const navigation = useNavigation<NavigationProp>();
  const meta = METAL_METADATA[metalId];

  const { data, isLoading, isError } = useQuery({
    queryKey: ['metals', metalId],
    queryFn: () => fetchLiveMetalPrice(metalId),
    staleTime: 5 * 60 * 1000,
  });

  if (isError) {
    return (
      <View style={[styles.tile, styles.center]}>
        <Text style={styles.errorText}>⚠️ Market Stream Interrupted</Text>
        <Text style={styles.retryText}>Quota limit reached</Text>
      </View>
    );
  }

  if (isLoading || !data) {
    return (
      <View style={[styles.tile, styles.center]}>
        <ActivityIndicator size="small" color="#E2B43B" />
      </View>
    );
  }

  const priceDiff = data.price24k - data.previousClose;
  const isPositive = priceDiff >= 0;
  const percentChange = ((priceDiff / data.previousClose) * 100).toFixed(2);

  return (
    <TouchableOpacity
      style={styles.tile}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('Details', { metal: data })}
    >
      <View style={styles.tileLeft}>
        <View>
          <Text style={styles.metalName}>{meta.subtitle}</Text>
          <Text style={styles.spotPrice}>${data.price24k.toLocaleString()}</Text>
        </View>
        <Text style={styles.timeText}>Live Spot Price (24K / Oz)</Text>
      </View>

      <View style={styles.tileRight}>
        <Image source={{ uri: meta.img }} style={styles.tileImage} />
        <View style={[styles.trendBadge, { backgroundColor: isPositive ? '#10B981' : '#EF4444' }]}>
          <Text style={styles.trendText}>
            {isPositive ? '▲' : '▼'} {isPositive ? '+' : ''}{percentChange}%
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F17' },
  content: { padding: 20 },
  headerContainer: { marginBottom: 24, marginTop: 10 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  appTitle: { color: '#F8FAFC', fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  refreshBtn: { backgroundColor: '#131A26', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#1E293B' },
  refreshBtnText: { color: '#E2B43B', fontSize: 12, fontWeight: '700' },
  subtitle: { color: '#64748B', fontSize: 13, marginTop: 4, fontWeight: '500' },

  listContainer: { gap: 14 },
  tile: {
    backgroundColor: '#131A26',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    height: 110,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  tileLeft: { flex: 1, padding: 16, justifyContent: 'space-between' },
  tileRight: { width: 140, position: 'relative' },
  tileImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  center: { justifyContent: 'center', alignItems: 'center' },

  metalName: { color: '#64748B', fontSize: 14, fontWeight: '600' },
  spotPrice: { color: '#E2B43B', fontSize: 26, fontWeight: '900', letterSpacing: -0.5, marginTop: 2 },
  timeText: { color: '#475569', fontSize: 11, fontWeight: '500' },

  trendBadge: { position: 'absolute', bottom: 12, right: 12, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3, elevation: 3 },
  trendText: { color: '#0B0F17', fontSize: 11, fontWeight: '800' },
  errorText: { color: '#EF4444', fontSize: 13, fontWeight: '700' },
  retryText: { color: '#64748B', fontSize: 11, marginTop: 2 }
});