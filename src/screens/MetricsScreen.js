import React from 'react';
import { ScrollView, View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useHealthContext } from '../context/HealthContext';

const screenWidth = Dimensions.get("window").width;

const chartConfig = {
  backgroundGradientFrom: "#1E1E1E",
  backgroundGradientTo: "#1E1E1E",
  color: (opacity = 1) => `rgba(0, 212, 255, ${opacity})`,
  strokeWidth: 2,
  barPercentage: 0.5,
  useShadowColorFromDataset: false,
  decimalPlaces: 0,
};

export default function MetricsScreen() {
  const { vitals } = useHealthContext();

  // Mock historical data for the charts (e.g. last 6 hours)
  const hrData = {
    labels: ["10am", "11am", "12pm", "1pm", "2pm", "Now"],
    datasets: [{ data: [68, 70, 85, 75, 72, vitals.heartRate] }]
  };

  const spo2Data = {
    labels: ["10am", "11am", "12pm", "1pm", "2pm", "Now"],
    datasets: [{ data: [98, 97, 98, 99, 98, vitals.spo2] }]
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>24 Hour Trends</Text>

      <View style={styles.chartCard}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="heart-pulse" size={20} color="#FF2D55" />
          <Text style={styles.chartTitle}>Heart Rate (BPM)</Text>
        </View>
        <LineChart
          data={hrData}
          width={screenWidth - 64}
          height={220}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(255, 45, 85, ${opacity})`,
          }}
          bezier
          style={styles.chartStyle}
        />
      </View>

      <View style={styles.chartCard}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="water-percent" size={20} color="#00D4FF" />
          <Text style={styles.chartTitle}>Blood Oxygen (SpO2 %)</Text>
        </View>
        <LineChart
          data={spo2Data}
          width={screenWidth - 64}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chartStyle}
        />
      </View>

      <View style={styles.detailsGrid}>
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>Sleep Score</Text>
          <Text style={styles.detailValue}>84</Text>
          <Text style={styles.detailSub}>Deep: 2h 10m / Light: 5h</Text>
        </View>
        
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>UV Exposure</Text>
          <Text style={styles.detailValue}>{vitals.uvIndex}</Text>
          <Text style={styles.detailSub}>Low Risk</Text>
        </View>

        <View style={[styles.detailCard, { width: '100%', marginTop: 10 }]}>
          <Text style={styles.detailTitle}>Hydration Estimate</Text>
          <Text style={styles.detailValue}>{vitals.hydration}%</Text>
          {vitals.hydration < 80 ? (
             <Text style={[styles.detailSub, { color: '#FF9500' }]}>Drink more water today</Text>
          ) : (
             <Text style={styles.detailSub}>Optimal hydration</Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 16 },
  header: { color: '#888', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  chartCard: { backgroundColor: '#1E1E1E', borderRadius: 12, padding: 16, marginBottom: 20 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  chartTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  chartStyle: { marginVertical: 8, borderRadius: 16, marginLeft: -16 },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingBottom: 40 },
  detailCard: { backgroundColor: '#1E1E1E', width: '48%', borderRadius: 12, padding: 16, marginBottom: 10 },
  detailTitle: { color: '#888', fontSize: 14, marginBottom: 8 },
  detailValue: { color: '#FFF', fontSize: 28, fontWeight: 'bold' },
  detailSub: { color: '#AAA', fontSize: 12, marginTop: 4 }
});
