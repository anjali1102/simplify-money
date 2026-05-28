import React from 'react';
import { StyleSheet, Text, View, Dimensions, ScrollView, TouchableOpacity } from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { LineChart } from 'react-native-wagmi-charts';
import { RootStackParamList } from '../../types';

type DetailsScreenRouteProp = RouteProp<RootStackParamList, 'Details'>;
const { width: screenWidth } = Dimensions.get('window');

const CONTAINER_PADDING = 36;
const CARD_PADDING = 36;
const Y_AXIS_WIDTH = 45;
const calculatedChartWidth = screenWidth - CONTAINER_PADDING - CARD_PADDING - Y_AXIS_WIDTH - 10;

export default function Details() {
  const route = useRoute<DetailsScreenRouteProp>();
  const navigation = useNavigation();
  const { metal } = route.params;

  const priceDiff = metal.price24k - metal.previousClose;
  const percentChange = ((priceDiff / metal.previousClose) * 100).toFixed(2);
  const isPositive = priceDiff >= 0;

  const generateChartPoints = () => {
    const baseTime = Date.now();
    const interval = 3600000;
    return [
      { timestamp: baseTime - 4 * interval, value: metal.previousClose },
      { timestamp: baseTime - 3 * interval, value: metal.previousOpen },
      { timestamp: baseTime - 2 * interval, value: (metal.previousOpen + metal.price24k) / 2 },
      { timestamp: baseTime - interval, value: metal.price24k * 0.997 },
      { timestamp: baseTime, value: metal.price24k },
    ];
  };

  const chartData = generateChartPoints();

  return (
    <View style={styles.container}>
      <View style={styles.navHeader}>
        <TouchableOpacity 
          style={styles.backArrowBtn} 
          onPress={() => navigation.navigate('Home' as never)}
        >
          <Text style={styles.backArrowText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>Metal Details</Text>
        <Text style={styles.navLogo}>Live Feed</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        <View style={styles.assetCard}>
          <View style={styles.assetCardLeft}>
            <Text style={styles.assetTitle}>{metal.name} <Text style={styles.assetSymbol}>({metal.id === 'gold' ? 'XAU' : metal.id === 'silver' ? 'XAG' : metal.id === 'platinum' ? 'XPT' : 'XPD'})</Text></Text>
          </View>
        </View>

        <View style={styles.cardContainer}>
          <Text style={styles.cardHeader}>Spot Price & Performance</Text>

          <Text style={styles.liveSpotLabel}>Live Spot Price <Text style={styles.subKarat}>(24K, Pure {metal.name})</Text></Text>

          <View style={styles.priceRow}>
            <Text style={styles.mainPrice}>${metal.price24k.toLocaleString()}</Text>
            <View style={[styles.trendBadge, { backgroundColor: isPositive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)' }]}>
              <Text style={[styles.trendText, { color: isPositive ? '#10B981' : '#EF4444' }]}>
                {isPositive ? '▲' : '▼'} {isPositive ? '+' : ''}{percentChange}% (+{Math.abs(parseFloat(priceDiff.toFixed(2)))})
              </Text>
            </View>
          </View>

          <View style={styles.metricsGrid}>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Daily Open (O)</Text>
              <Text style={styles.metricValue}>${metal.previousOpen.toLocaleString()}</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Prev. Close (C)</Text>
              <Text style={styles.metricValue}>${metal.previousClose.toLocaleString()}</Text>
            </View>
          </View>
        </View>

        <View style={styles.cardContainer}>
          <Text style={styles.cardHeader}>Market Data & Feed Sync</Text>

          <View style={styles.chartCanvasArea}>
            <View style={styles.yAxisContainer}>
              <Text style={styles.axisText}>{(Math.max(metal.previousClose, metal.previousOpen) * 1.002).toFixed(1)}K</Text>
              <Text style={styles.axisText}>{((metal.previousClose + metal.price24k) / 2).toFixed(1)}K</Text>
              <Text style={styles.axisText}>{(Math.min(metal.previousClose, metal.previousOpen) * 0.998).toFixed(1)}K</Text>
            </View>

            <View style={[styles.svgHolder, { width: calculatedChartWidth, overflow: 'hidden' }]}>
              <LineChart.Provider data={chartData}>
                <LineChart height={120} width={calculatedChartWidth}>
                  <LineChart.Path color="#10B981" width={2}>
                    <LineChart.Gradient color="#10B981" opacity={0.12} />
                  </LineChart.Path>
                </LineChart>
              </LineChart.Provider>
            </View>
          </View>

          <View style={styles.xAxisContainer}>
            <Text style={styles.axisText}>03 PM</Text>
            <Text style={styles.axisText}>06 PM</Text>
            <Text style={styles.axisText}>09 PM</Text>
          </View>
        </View>

        <View style={styles.metaContainer}>
          <Text style={styles.sectionHeader}>Market Data & Feed Sync</Text>

          <View style={styles.infoGrid}>

            <View style={styles.infoBox}>
              <View style={styles.iconWrapper}>
                <Text style={styles.iconText}>🕒</Text>
              </View>
              <Text style={styles.infoLabel}>Last Updated</Text>
              <Text style={styles.infoValue}>{metal.updatedAt} (local)</Text>
            </View>

            <View style={styles.infoBox}>
              <View style={styles.iconWrapper}>
                <Text style={styles.iconText}>🔄</Text>
              </View>
              <Text style={styles.infoLabel}>Feed Sync</Text>
              <Text style={styles.infoValue}>15 hr 12 min 30 sec</Text>
              <Text style={styles.infoSubLabel}>(Ticker feed timestamp)</Text>
            </View>

            <View style={styles.infoBox}>
              <View style={styles.iconWrapper}>
                <Text style={styles.iconText}>📅</Text>
              </View>
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoValue}>
                {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </Text>
            </View>

            <View style={styles.infoBox}>
              <View style={styles.iconWrapper}>
                <Text style={styles.iconText}>⚖️</Text>
              </View>
              <Text style={styles.infoLabel}>Unit / Source</Text>
              <Text style={styles.infoValue}>1 Troy Oz / GoldAPI</Text>
            </View>

          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F17' },
  navHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 56, borderBottomWidth: 1, borderBottomColor: '#161E2E', backgroundColor: '#0B0F17' },
  backArrowBtn: { width: 32, height: 32, justifyContent: 'center', alignItems: 'flex-start' },
  backArrowText: { color: '#E2B43B', fontSize: 24, fontWeight: '600' },
  navTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '700' },
  navLogo: { color: '#64748B', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  scrollContent: { padding: 18, gap: 16, width: '100%' },

  assetCard: { width: '100%', backgroundColor: '#131A26', borderRadius: 16, height: 90, flexDirection: 'row', overflow: 'hidden', borderWidth: 1, borderColor: '#1E293B' },
  assetCardLeft: { flex: 1, paddingLeft: 20, justifyContent: 'center' },
  assetTitle: { color: '#E2B43B', fontSize: 20, fontWeight: '800' },
  assetSymbol: { color: '#64748B', fontWeight: '500', fontSize: 14 },
  assetCardRight: { width: 140, justifyContent: 'center', alignItems: 'center' },

  cardContainer: { width: '100%', backgroundColor: '#131A26', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: '#1E293B' },
  cardHeader: { color: '#F8FAFC', fontSize: 15, fontWeight: '700', marginBottom: 16, letterSpacing: -0.2 },

  liveSpotLabel: { color: '#64748B', fontSize: 12, fontWeight: '600' },
  subKarat: { color: '#475569' },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, marginBottom: 16 },
  mainPrice: { color: '#E2B43B', fontSize: 32, fontWeight: '900', letterSpacing: -0.5 },
  trendBadge: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6 },
  trendText: { fontSize: 11, fontWeight: '700' },

  metricsGrid: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#1E293B', paddingTop: 14 },
  metricItem: { width: '48%' },
  metricLabel: { color: '#64748B', fontSize: 12, fontWeight: '500', marginBottom: 4 },
  metricValue: { color: '#E2E8F0', fontSize: 16, fontWeight: '700' },

  chartCanvasArea: { flexDirection: 'row', height: 120, marginTop: 4, width: '100%' },
  yAxisContainer: { width: 45, justifyContent: 'space-between', paddingVertical: 2 },
  svgHolder: { flex: 1, justifyContent: 'center' },
  xAxisContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 45, marginTop: 8, paddingBottom: 12 },
  axisText: { color: '#475569', fontSize: 10, fontWeight: '700', fontFamily: 'monospace' },

  metaContainer: { width: '100%', backgroundColor: '#131A26', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#1E293B' },
  sectionHeader: { color: '#F8FAFC', fontSize: 15, fontWeight: '700', marginBottom: 16, letterSpacing: -0.2 },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  infoBox: { width: '48%', backgroundColor: '#0E1420', padding: 14, borderRadius: 12, minHeight: 115, justifyContent: 'flex-start' },
  iconWrapper: { backgroundColor: 'rgba(226, 180, 59, 0.08)', width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  iconText: { fontSize: 14, color: '#E2B43B' },
  infoLabel: { color: '#64748B', fontSize: 12, fontWeight: '600', marginBottom: 4 },
  infoSubLabel: { color: '#475569', fontSize: 10, fontWeight: '500', marginTop: 2 },
  infoValue: { color: '#E2E8F0', fontSize: 14, fontWeight: '700', letterSpacing: -0.2 },
});