import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function RemindersScreen() {
  const [periodTracking, setPeriodTracking] = useState(false);
  const [pregnancyMode, setPregnancyMode] = useState(false);

  // Mock list of meds
  const meds = [
    { id: 1, name: 'Vitamin D3', dose: '1000 IU', time: '08:00 AM', taken: true },
    { id: 2, name: 'Atorvastatin', dose: '20 mg', time: '08:00 AM', taken: true },
    { id: 3, name: 'Losartan', dose: '50 mg', time: '08:00 PM', taken: false },
  ];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Daily Medications</Text>
      
      {meds.map((med) => (
        <View key={med.id} style={styles.medCard}>
          <View style={styles.medInfo}>
            <MaterialCommunityIcons name="pill" size={24} color={med.taken ? "#34C759" : "#00D4FF"} />
            <View style={styles.medTextContainer}>
              <Text style={styles.medName}>{med.name} - {med.dose}</Text>
              <Text style={styles.medTime}>{med.time}</Text>
            </View>
          </View>
          <TouchableOpacity style={[styles.takeBtn, med.taken && styles.takenBtn]}>
            <Text style={styles.takeBtnText}>{med.taken ? 'Taken' : 'Mark Taken'}</Text>
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity style={styles.addBtn}>
        <MaterialCommunityIcons name="plus" size={24} color="#000" />
        <Text style={styles.addBtnText}>Add Medication</Text>
      </TouchableOpacity>

      <Text style={[styles.header, { marginTop: 30 }]}>Women's Health Tracking</Text>
      <View style={styles.toggleCard}>
        <View style={styles.toggleTextContainer}>
          <Text style={styles.toggleTitle}>Period Tracking</Text>
          <Text style={styles.toggleSub}>Predict cycle and symptoms</Text>
        </View>
        <Switch value={periodTracking} onValueChange={setPeriodTracking} trackColor={{ true: '#FF2D55' }} />
      </View>

      {periodTracking && (
        <View style={styles.trackingInfo}>
          <Text style={styles.infoText}>Day 14 of Cycle - Ovulation phase expected soon.</Text>
        </View>
      )}

      <View style={styles.toggleCard}>
        <View style={styles.toggleTextContainer}>
          <Text style={styles.toggleTitle}>Pregnancy Mode</Text>
          <Text style={styles.toggleSub}>Trimester tips & vitals adjustment</Text>
        </View>
        <Switch value={pregnancyMode} onValueChange={setPregnancyMode} trackColor={{ true: '#AF52DE' }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 16 },
  header: { color: '#888', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  medCard: { backgroundColor: '#1E1E1E', borderRadius: 12, padding: 16, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  medInfo: { flexDirection: 'row', alignItems: 'center' },
  medTextContainer: { marginLeft: 12 },
  medName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  medTime: { color: '#AAA', fontSize: 14, marginTop: 4 },
  takeBtn: { backgroundColor: '#00D4FF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  takenBtn: { backgroundColor: '#34C759', opacity: 0.8 },
  takeBtnText: { color: '#000', fontWeight: 'bold' },
  addBtn: { backgroundColor: '#00D4FF', padding: 16, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  addBtnText: { color: '#000', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  toggleCard: { backgroundColor: '#1E1E1E', borderRadius: 12, padding: 16, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toggleTextContainer: { flex: 1 },
  toggleTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  toggleSub: { color: '#AAA', fontSize: 12, marginTop: 4 },
  trackingInfo: { backgroundColor: 'rgba(255, 45, 85, 0.1)', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#FF2D55' },
  infoText: { color: '#FF2D55', fontWeight: 'bold' }
});
