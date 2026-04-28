import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function ProfileScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <MaterialCommunityIcons name="account" size={48} color="#1E1E1E" />
        </View>
        <Text style={styles.name}>Jane Doe</Text>
        <Text style={styles.bio}>Age 34 • Blood Group O+</Text>
      </View>

      <Text style={styles.sectionHeader}>Device Status</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <MaterialCommunityIcons name="watch" size={24} color="#00D4FF" />
          <Text style={styles.rowText}>Armband Connected</Text>
        </View>
        <View style={styles.row}>
          <MaterialCommunityIcons name="battery-80" size={24} color="#34C759" />
          <Text style={styles.rowText}>Battery: 92%</Text>
        </View>
      </View>

      <Text style={styles.sectionHeader}>Emergency Protocol</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <MaterialCommunityIcons name="phone-alert" size={24} color="#FF3B30" />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.contactName}>John Doe</Text>
            <Text style={styles.contactPhone}>+1 (555) 019-2831</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <MaterialCommunityIcons name="hospital-building" size={24} color="#00D4FF" />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.contactName}>City Hospital</Text>
            <Text style={styles.contactPhone}>Nearest: 1.2 miles away</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionHeader}>App Data</Text>
      <View style={styles.card}>
        <TouchableOpacity style={styles.rowAction}>
          <Text style={styles.rowText}>Export Medical Log</Text>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#888" />
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.rowAction}>
          <Text style={styles.rowText}>Notification Settings</Text>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#888" />
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.rowAction}>
          <Text style={styles.aboutText}>About Health Guardian AI V1.0</Text>
        </TouchableOpacity>
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 16 },
  profileHeader: { alignItems: 'center', marginVertical: 30 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#00D4FF', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  name: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  bio: { color: '#AAA', fontSize: 14, marginTop: 4 },
  sectionHeader: { color: '#888', fontSize: 14, fontWeight: 'bold', marginBottom: 12, textTransform: 'uppercase' },
  card: { backgroundColor: '#1E1E1E', borderRadius: 12, padding: 16, marginBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  rowText: { color: '#FFF', fontSize: 16, marginLeft: 12 },
  contactName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  contactPhone: { color: '#AAA', fontSize: 14, marginTop: 4 },
  divider: { height: 1, backgroundColor: '#2C2C2C', marginVertical: 12 },
  rowAction: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  aboutText: { color: '#00D4FF', fontSize: 16 }
});
