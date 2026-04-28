import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, Easing } from 'react-native';
import { useHealthContext } from '../context/HealthContext';
import { geminiService } from '../services/geminiService';
import Svg, { Polyline } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function HomeScreen() {
  const { vitals, ecgData, emergencyState } = useHealthContext();
  const [insight, setInsight] = useState('Loading daily insight...');
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation depending on HR
  useEffect(() => {
    const duration = 60000 / vitals.heartRate; // ms per beat
    
    const pulse = Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 1.15,
        duration: duration * 0.2,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: duration * 0.8,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ]);

    Animated.loop(pulse).start();
  }, [vitals.heartRate, pulseAnim]);

  // Fetch Insight
  useEffect(() => {
    // Only fetch occasionally or on load to save tokens, for demo we just fetch once
    geminiService.getHealthInsight(vitals).then(res => {
      setInsight(res);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Status computation
  const getStatusColor = () => {
    if (emergencyState.active) return '#FF3B30';
    if (vitals.heartRate > 100 || vitals.spo2 < 95) return '#FFCC00';
    return '#34C759';
  };
  const getStatusText = () => {
    if (emergencyState.active) return 'Emergency Detected';
    if (vitals.heartRate > 100 || vitals.spo2 < 95) return 'Monitoring Vitals';
    return 'All Normal';
  };

  // Convert ECG data to SVG Polyline string
  // ecgData is array of 50 values ranging around -1.5 to 2.0
  // we want to map this to 0-300px width and 0-50px height
  const points = ecgData.map((val, idx) => {
    const x = (idx / 50) * 300;
    const y = 25 - (val * 10);
    return `${x},${y}`;
  }).join(' ');

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Top Status Pill */}
      <View style={styles.pillContainer}>
        <View style={[styles.pill, { backgroundColor: getStatusColor() }]}>
          <Text style={styles.pillText}>{getStatusText()}</Text>
        </View>
      </View>

      {/* Main Pulse Display */}
      <View style={styles.pulseContainer}>
        <Animated.View style={[styles.pulseCircle, { transform: [{ scale: pulseAnim }], borderColor: getStatusColor() }]}>
          <MaterialCommunityIcons name="heart-pulse" size={40} color={getStatusColor()} />
          <Text style={styles.hrText}>{vitals.heartRate}</Text>
          <Text style={styles.hrLabel}>BPM</Text>
        </Animated.View>
      </View>

      {/* 2x2 Grid */}
      <View style={styles.grid}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="water-percent" size={24} color="#00D4FF" />
            <Text style={styles.cardTitle}>SpO2</Text>
          </View>
          <Text style={styles.cardValue}>{vitals.spo2}%</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="thermometer" size={24} color="#FF9500" />
            <Text style={styles.cardTitle}>Temp</Text>
          </View>
          <Text style={styles.cardValue}>{vitals.temperature}°C</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="brain" size={24} color="#AF52DE" />
            <Text style={styles.cardTitle}>Stress</Text>
          </View>
          <Text style={styles.cardValue}>{vitals.stressLevel}</Text>
        </View>
        
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="walk" size={24} color="#34C759" />
            <Text style={styles.cardTitle}>Steps</Text>
          </View>
          <Text style={styles.cardValue}>{vitals.steps}</Text>
        </View>
      </View>

      {/* AI Insight */}
      <View style={styles.insightCard}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="robot-outline" size={24} color="#00D4FF" />
          <Text style={styles.cardTitle}>Today's Insight (Gemini AI)</Text>
        </View>
        <Text style={styles.insightText}>{insight}</Text>
      </View>

      {/* ECG Strip */}
      <View style={styles.ecgCard}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="waveform" size={24} color="#FF2D55" />
          <Text style={styles.cardTitle}>Live ECG Strip</Text>
        </View>
        <Svg height="50" width="300" style={styles.svgContainer}>
          <Polyline
            points={points}
            fill="none"
            stroke={getStatusColor()}
            strokeWidth="2"
          />
        </Svg>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 16,
  },
  pillContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pillText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  pulseContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  pulseCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hrText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFF',
  },
  hrLabel: {
    fontSize: 14,
    color: '#888',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: '#1E1E1E',
    width: '48%',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    color: '#888',
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  cardValue: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  insightCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#00D4FF',
  },
  insightText: {
    color: '#DDD',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  ecgCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  svgContainer: {
    marginTop: 10,
  }
});
