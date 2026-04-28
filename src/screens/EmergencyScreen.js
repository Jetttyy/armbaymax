import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated, Vibration, Alert, Dimensions } from 'react-native';
import { useHealthContext } from '../context/HealthContext';
import { geminiService } from '../services/geminiService';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import * as Speech from 'expo-speech';
import { Accelerometer } from 'expo-sensors';

export default function EmergencyScreen() {
  const { vitals, emergencyState, triggerEmergency, resetEmergency } = useHealthContext();
  const [analysis, setAnalysis] = useState('Analyzing vitals...');
  const [sosSent, setSosSent] = useState(false);
  const [sound, setSound] = useState(null);
  const [location, setLocation] = useState(null);
  const [hardwareFallArmed, setHardwareFallArmed] = useState(false);
  const bgAnim = useRef(new Animated.Value(0)).current;
  const breathAnim = useRef(new Animated.Value(1)).current;
  const [breathText, setBreathText] = useState('Inhale');

  // Accelerometer Hardware Listener
  useEffect(() => {
    let subscription;
    if (hardwareFallArmed && !emergencyState.active) {
      Accelerometer.setUpdateInterval(200);
      subscription = Accelerometer.addListener(accelerometerData => {
        const { x, y, z } = accelerometerData;
        const gForce = Math.sqrt(x * x + y * y + z * z);
        
        // A hard shake or drop will exceed ~2.5g
        if (gForce > 2.5) {
          triggerEmergency('fall');
          setHardwareFallArmed(false);
        }
      });
    }

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, [hardwareFallArmed, emergencyState.active, triggerEmergency]);

  // Alarm & Vibration handling
  useEffect(() => {
    async function playAlarm() {
      // Since we don't have local assets, we simulate the logic or attempt to load a remote beep
      // In a real hackathon you would bundle require('../assets/alarm.mp3')
      try {
        const { sound: audioSound } = await Audio.Sound.createAsync(
          { uri: 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_0625c1539c.mp3?filename=emergency-alarm-with-reverb-29431.mp3' },
          { shouldPlay: true, isLooping: true }
        );
        setSound(audioSound);
      } catch (e) {
        console.warn("Could not load alarm sound", e);
      }
    }

    if (emergencyState.active && emergencyState.countdown > 0 && !sosSent) {
      Vibration.vibrate([500, 500, 500], true);
      playAlarm();
      geminiService.analyzeEmergency(vitals, emergencyState.scenario).then(res => {
        setAnalysis(res);
        Speech.speak(`Warning. ${res} Contacting emergency services in 30 seconds.`, { rate: 0.9 });
      });

      // Fetch Location
      (async () => {
        try {
          let { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== 'granted') {
            setLocation({ latitude: 40.7128, longitude: -74.0060 }); // Mock NY
            return;
          }
          let loc = await Location.getCurrentPositionAsync({});
          setLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        } catch (error) {
          setLocation({ latitude: 40.7128, longitude: -74.0060 }); // Mock NY on fail
        }
      })();

      // Red flashing background
      Animated.loop(
        Animated.sequence([
          Animated.timing(bgAnim, { toValue: 1, duration: 500, useNativeDriver: false }),
          Animated.timing(bgAnim, { toValue: 0, duration: 500, useNativeDriver: false })
        ])
      ).start();

    } else {
      Vibration.cancel();
      if (sound) {
        sound.stopAsync();
        sound.unloadAsync();
        setSound(null);
      }
      Speech.stop();
      bgAnim.stopAnimation();
      bgAnim.setValue(0);
    }
    
    return () => {
      Vibration.cancel();
      if (sound) sound.unloadAsync();
    };
  }, [emergencyState.active, emergencyState.scenario]);

  // Handle countdown hitting 0
  useEffect(() => {
    if (emergencyState.active && emergencyState.countdown === 0 && !sosSent) {
      setSosSent(true);
      Vibration.cancel();
      if (sound) sound.stopAsync();
    }
  }, [emergencyState.countdown, emergencyState.active, sosSent, sound]);

  // Breathing animation (4-7-8)
  useEffect(() => {
    if (!emergencyState.active) {
      const inhale = Animated.timing(breathAnim, { toValue: 1.5, duration: 4000, useNativeDriver: true });
      const hold = Animated.delay(7000);
      const exhale = Animated.timing(breathAnim, { toValue: 1, duration: 8000, useNativeDriver: true });

      Animated.loop(
        Animated.sequence([
          Animated.run(() => setBreathText('Inhale (4s)')),
          inhale,
          Animated.run(() => setBreathText('Hold (7s)')),
          hold,
          Animated.run(() => setBreathText('Exhale (8s)')),
          exhale
        ])
      ).start();
    }
  }, [emergencyState.active, breathAnim]);

  const handleCancel = () => {
    Speech.stop();
    Speech.speak("Emergency SOS cancelled. Returning to normal.", { rate: 0.9 });
    resetEmergency();
    setSosSent(false);
    setHardwareFallArmed(false);
    setAnalysis('Analyzing vitals...');
  };

  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#121212', '#4A0000']
  });

  if (emergencyState.active) {
    return (
      <Animated.View style={[styles.container, { backgroundColor: bgColor, justifyContent: 'center' }]}>
        {!sosSent ? (
          <View style={styles.alertContent}>
            <MaterialCommunityIcons name="alert-decagram" size={80} color="#FF3B30" />
            <Text style={styles.alertTitle}>EMERGENCY DETECTED</Text>
            
            <View style={styles.vitalsBox}>
              <Text style={styles.vitalsText}>HR: {vitals.heartRate} BPM</Text>
              <Text style={styles.vitalsText}>SpO2: {vitals.spo2}%</Text>
            </View>

            <Text style={styles.analysisText}>{analysis}</Text>
            <Text style={styles.countdownTitle}>SOS in</Text>
            <Text style={styles.countdownNumber}>{emergencyState.countdown}</Text>

            <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
              <Text style={styles.cancelButtonText}>I'M OK - CANCEL SOS</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.sosContent}>
            <MaterialCommunityIcons name="check-circle" size={80} color="#34C759" />
            <Text style={styles.alertTitle}>SOS SENT</Text>
            
            {location && (
              <View style={styles.mapContainer}>
                <MapView
                  style={styles.map}
                  initialRegion={{
                    latitude: location.latitude,
                    longitude: location.longitude,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                  }}
                  userInterfaceStyle="dark"
                >
                  <Marker coordinate={location} title="SOS Location" />
                </MapView>
              </View>
            )}

            <Text style={styles.smsPreview}>
              "EMERGENCY ALERT from Health Guardian. {analysis} 
              Last location: {location ? `${location.latitude.toFixed(4)}° N, ${location.longitude.toFixed(4)}° W` : '40.7128° N, 74.0060° W'}. Live vitals: HR {vitals.heartRate}, SpO2 {vitals.spo2}%"
            </Text>
            <Text style={styles.notifiedText}>Notified: Emergency Contacts & City Hospital</Text>
            
            <TouchableOpacity style={styles.resetButton} onPress={handleCancel}>
              <Text style={styles.resetButtonText}>Dismiss & Recover</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    );
  }

  // Normal View with Simulation Triggers
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerTitle}>Demo Scenarios</Text>
      
      <TouchableOpacity style={[styles.triggerBtn, { borderColor: '#FF3B30' }]} onPress={() => triggerEmergency('cardiac')}>
        <MaterialCommunityIcons name="heart-broken" size={24} color="#FF3B30" />
        <Text style={styles.triggerBtnText}>Simulate Heart Attack Risk</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.triggerBtn, { borderColor: '#FF9500' }]} onPress={() => triggerEmergency('fall')}>
        <MaterialCommunityIcons name="human-male-down" size={24} color="#FF9500" />
        <Text style={styles.triggerBtnText}>Simulate Fall Detection</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.triggerBtn, { borderColor: '#00D4FF' }]} onPress={() => triggerEmergency('asthma')}>
        <MaterialCommunityIcons name="weather-dust" size={24} color="#00D4FF" />
        <Text style={styles.triggerBtnText}>Simulate Low Oxygen / Asthma</Text>
      </TouchableOpacity>

      <View style={styles.divider} />

      <Text style={styles.headerTitle}>Live Hardware Test</Text>
      <TouchableOpacity 
        style={[styles.triggerBtn, { borderColor: hardwareFallArmed ? '#34C759' : '#AF52DE' }]} 
        onPress={() => setHardwareFallArmed(!hardwareFallArmed)}
      >
        <MaterialCommunityIcons name={hardwareFallArmed ? "shield-check" : "cellphone-arrow-down"} size={24} color={hardwareFallArmed ? '#34C759' : '#AF52DE'} />
        <Text style={styles.triggerBtnText}>
          {hardwareFallArmed ? "Armed! Shake device to test..." : "Arm Hardware Fall Detection"}
        </Text>
      </TouchableOpacity>

      <View style={styles.divider} />

      <Text style={styles.headerTitle}>Recovery & Calm</Text>
      <View style={styles.breathCard}>
        <Text style={styles.breathTitle}>4-7-8 Breathing</Text>
        <Animated.View style={[styles.breathCircle, { transform: [{ scale: breathAnim }] }]}>
          <Text style={styles.breathInner}>{breathText}</Text>
        </Animated.View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 16 },
  headerTitle: { color: '#888', fontSize: 16, fontWeight: 'bold', marginBottom: 12, marginTop: 10 },
  triggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    borderWidth: 1,
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  triggerBtnText: { color: '#FFF', fontSize: 16, marginLeft: 12, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#2C2C2C', marginVertical: 20 },
  
  // Breath UI
  breathCard: { alignItems: 'center', backgroundColor: '#1E1E1E', padding: 20, borderRadius: 12, overflow: 'hidden', height: 250 },
  breathTitle: { color: '#00D4FF', fontSize: 16, fontWeight: 'bold', marginBottom: 30 },
  breathCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(0, 212, 255, 0.2)', borderWidth: 2, borderColor: '#00D4FF', justifyContent: 'center', alignItems: 'center' },
  breathInner: { color: '#FFF', fontWeight: 'bold' },

  // Alert UI
  alertContent: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  alertTitle: { color: '#FFF', fontSize: 28, fontWeight: 'bold', marginTop: 10, textAlign: 'center' },
  vitalsBox: { backgroundColor: 'rgba(255,59,48,0.2)', padding: 16, borderRadius: 8, marginVertical: 20 },
  vitalsText: { color: '#FFF', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  analysisText: { color: '#FFF', fontSize: 16, textAlign: 'center', paddingHorizontal: 20, marginBottom: 20 },
  countdownTitle: { color: '#888', fontSize: 16 },
  countdownNumber: { color: '#FF3B30', fontSize: 60, fontWeight: 'bold' },
  cancelButton: { backgroundColor: '#FFF', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 30, marginTop: 30 },
  cancelButtonText: { color: '#FF3B30', fontWeight: 'bold', fontSize: 16 },

  // Full SOS UI
  sosContent: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, width: '100%' },
  mapContainer: { width: '100%', height: 200, borderRadius: 12, overflow: 'hidden', marginVertical: 15, borderWidth: 2, borderColor: '#FF3B30' },
  map: { width: '100%', height: '100%' },
  smsPreview: { backgroundColor: '#1E1E1E', color: '#FFF', padding: 16, borderRadius: 8, marginVertical: 10, fontSize: 14, fontStyle: 'italic', borderWidth: 1, borderColor: '#34C759', width: '100%' },
  notifiedText: { color: '#34C759', fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  resetButton: { backgroundColor: '#00D4FF', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 30 },
  resetButtonText: { color: '#000', fontWeight: 'bold', fontSize: 16 }
});
