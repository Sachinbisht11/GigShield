import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getUserLocation, isMockLocation } from '../services/location';
import { sendLocalNotification } from '../services/notification';

export default function ClaimsScreen() {
  const [logs, setLogs] = useState<any[]>([]);
  const [completed, setCompleted] = useState(false);

  const simulateAlert = async () => {
  setLogs([]);
  setCompleted(false);

  try {
    // =========================
    // 📍 GET LOCATION
    // =========================
    const location = await getUserLocation();

    if (!location) {
      setLogs([{ title: 'Location Error ❌', desc: 'Permission denied' }]);
      return;
    }

    const isMock = isMockLocation(location);

    // =========================
    // 🔔 START NOTIFICATION
    // =========================
    await sendLocalNotification(
      'Flood Alert 🚨',
      'Analyzing your location...'
    );

    // =========================
    // 🌐 CALL BACKEND
    // =========================
    const res = await fetch(
    "http://192.168.0.108:8000/trigger/simulate?event=flood"
    );

    const data = await res.json();

    if (!res.ok) {
      alert("Backend error");
      return;
    }

    // =========================
    // 📊 SHOW LOGS (FROM BACKEND)
    // =========================
    const backendLogs = [
  { title: "IMD Alert 🌧️", desc: "Heavy rainfall detected" },
  { title: "Zone Matched 📍", desc: "User in affected area" },
  { title: "Claim Validated ✅", desc: "All checks passed" },
  { title: "Payout Initiated 💰", desc: "₹785 processing" },
];

    for (let i = 0; i < backendLogs.length; i++) {
      await new Promise((res) => setTimeout(res, 600));
      setLogs((prev) => [...prev, backendLogs[i]]);
    }

    setCompleted(true);

    // =========================
    // 🔔 FINAL NOTIFICATION
    // =========================
    await sendLocalNotification(
      'Payout Successful 💸',
      '₹785 has been credited to your account'
    );

  } catch (error) {
    console.log(error);
    alert("Server error");
  }
};

  return (
  <SafeAreaView style={styles.container}>
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      
      {/* Button */}
      <TouchableOpacity style={styles.button} onPress={simulateAlert}>
        <Text style={styles.buttonText}>🌧️ Simulate Flood Alert</Text>
      </TouchableOpacity>

      {/* Logs */}
      {logs.map((log, index) => (
        <View key={index} style={styles.logCard}>
          <View>
            <Text style={styles.logTitle}>{log.title}</Text>
            <Text style={styles.logDesc}>{log.desc}</Text>
          </View>
          <Text style={styles.tick}>✔</Text>
        </View>
      ))}

      {/* Final Result */}
      {completed && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>AMOUNT TRANSFERRED</Text>
          <Text style={styles.amount}>₹785</Text>
          <Text style={styles.subText}>→ raju.verma@okaxis</Text>

          <View style={styles.resultRow}>
            <Text style={styles.label}>Trigger</Text>
            <Text style={styles.value}>IMD Red Alert — Flood</Text>
          </View>

          <View style={styles.resultRow}>
            <Text style={styles.label}>Zone</Text>
            <Text style={styles.value}>Lajpat Nagar</Text>
          </View>

          <View style={styles.resultRow}>
            <Text style={styles.label}>Fraud Check</Text>
            <Text style={styles.success}>✔ Passed</Text>
          </View>

          <TouchableOpacity style={styles.doneBtn}>
            <Text style={{ color: '#fff' }}>Done</Text>
          </TouchableOpacity>
        </View>
      )}

    </ScrollView>
  </SafeAreaView>
);
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F1A',
  },

  button: {
    backgroundColor: '#E53935',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 20,
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  logCard: {
    backgroundColor: '#1C2230',
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  logTitle: {
    color: '#fff',
    fontWeight: 'bold',
  },

  logDesc: {
    color: '#aaa',
  },

  tick: {
    color: '#00E6A8',
    fontSize: 18,
  },

  resultCard: {
    backgroundColor: '#1E7C7C',
    padding: 20,
    borderRadius: 20,
    marginTop: 20,
  },

  resultTitle: {
    color: '#A0E7E5',
    textAlign: 'center',
  },

  amount: {
    color: '#fff',
    fontSize: 40,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  subText: {
    color: '#CFFFEF',
    textAlign: 'center',
    marginBottom: 20,
  },

  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  label: {
    color: '#ccc',
  },

  value: {
    color: '#fff',
  },

  success: {
    color: '#00E6A8',
  },

  doneBtn: {
    backgroundColor: '#0B0F1A',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
});