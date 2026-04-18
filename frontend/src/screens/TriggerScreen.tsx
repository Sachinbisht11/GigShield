import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserLocation } from "../services/location";

export default function TriggerScreen() {
  const [logs, setLogs] = useState<any[]>([]);
  const [completed, setCompleted] = useState(false);
  const [amount, setAmount] = useState<number>(0);
  const [locationText, setLocationText] = useState("");

  const triggerEvent = async (eventType: string) => {
    try {
      setLogs([]);
      setCompleted(false);

      const workerId = await AsyncStorage.getItem("worker_id");

      // 🔥 GET LOCATION
      const loc = await getUserLocation();

      if (loc) {
        setLocationText(`${loc.city}, ${loc.region}`);
      } else {
        setLocationText("Unknown location");
      }

      // 🔥 STEP 1: START LOGS
      const steps = [
        { title: "📡 Detecting Event", desc: `${eventType} alert received` },
        { title: "📍 Checking Location", desc: "Verifying user area" },
        { title: "🧠 Running AI Checks", desc: "Fraud + risk analysis" },
        { title: "💰 Processing Claim", desc: "Calculating payout" },
      ];

      for (let i = 0; i < steps.length; i++) {
        await new Promise((res) => setTimeout(res, 600));
        setLogs((prev) => [...prev, steps[i]]);
      }

      // 🔥 CALL BACKEND
      const res = await fetch(
        `http://192.168.0.108:8000/trigger/simulate?event=${eventType}&worker_id=${workerId}`
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        alert("Trigger failed");
        return;
      }

      // 🔥 FAKE PAYOUT (OR USE ML LATER)
      const mlRes = await fetch(
  `http://192.168.0.108:8000/premium/calculate/mocked?worker_id=${workerId}`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      precip_mm: 20,
      temperature_celsius: 35,
      humidity: 70,
      aqi: 250,
      hours_worked: 8,
      distance_km: 120,
      orders_completed: 15,
      avg_speed: 25,
      claims_last_week: 1,
      weekly_earning: 5000,
      hours_inactive: 10,
      base_price: 50,
    }),
  }
);

const mlData = await mlRes.json();

const payout = Number((mlData?.data?.payout || 0).toFixed(2));

      setAmount(payout);
      setCompleted(true);

    } catch (err) {
      console.log(err);
      alert("Server error");
    }
  };

  const events = [
    { label: "🌊 Flood", type: "flood" },
    { label: "🌧️ Rainfall", type: "rainfall" },
    { label: "🔥 Heatwave", type: "heat" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>

        <Text style={styles.title}>Simulate Events</Text>

        {/* BUTTONS */}
        {events.map((event, index) => (
          <TouchableOpacity
            key={index}
            style={styles.button}
            onPress={() => triggerEvent(event.type)}
          >
            <Text style={styles.buttonText}>{event.label}</Text>
          </TouchableOpacity>
        ))}

        {/* LOGS */}
        {logs.map((log, index) => (
          <View key={index} style={styles.logCard}>
            <View>
              <Text style={styles.logTitle}>{log.title}</Text>
              <Text style={styles.logDesc}>{log.desc}</Text>
            </View>
            <Text style={styles.tick}>✔</Text>
          </View>
        ))}

        {/* FINAL RESULT */}
        {completed && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>PAYOUT SUCCESSFUL</Text>

            <Text style={styles.amount}>₹{amount?.toFixed(2)}</Text>

            <Text style={styles.subText}>→ Paid to your account</Text>

            <View style={styles.resultRow}>
              <Text style={styles.label}>Location</Text>
              <Text style={styles.value}>{locationText}</Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={styles.label}>Status</Text>
              <Text style={styles.success}>✔ Approved</Text>
            </View>

            <TouchableOpacity style={styles.doneBtn}>
              <Text style={{ color: "#fff" }}>Done</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0F1A" },

  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
  },

  button: {
    backgroundColor: "#E53935",
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  logCard: {
    backgroundColor: "#1C2230",
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  logTitle: {
    color: "#fff",
    fontWeight: "bold",
  },

  logDesc: {
    color: "#aaa",
  },

  tick: {
    color: "#00E6A8",
    fontSize: 18,
  },

  resultCard: {
    backgroundColor: "#1E7C7C",
    padding: 20,
    borderRadius: 20,
    marginTop: 20,
  },

  resultTitle: {
    color: "#A0E7E5",
    textAlign: "center",
  },

  amount: {
    color: "#fff",
    fontSize: 40,
    fontWeight: "bold",
    textAlign: "center",
  },

  subText: {
    color: "#CFFFEF",
    textAlign: "center",
    marginBottom: 20,
  },

  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  label: {
    color: "#ccc",
  },

  value: {
    color: "#fff",
  },

  success: {
    color: "#00E6A8",
  },

  doneBtn: {
    backgroundColor: "#0B0F1A",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
});