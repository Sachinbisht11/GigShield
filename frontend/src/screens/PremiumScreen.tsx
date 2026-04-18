import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserLocation } from "../services/location";

export default function PremiumScreen() {
  const [premium, setPremium] = useState<number | null>(null);
  const [riskScore, setRiskScore] = useState<number | null>(null);
  const [riskLevel, setRiskLevel] = useState<string | null>(null);
  const [fraudStatus, setFraudStatus] = useState<string | null>(null);
  const [payout, setPayout] = useState<number | null>(null);
  const [locationText, setLocationText] = useState("Fetching location...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPremium();
  }, []);

  const fetchPremium = async () => {
    try {
      setLoading(true);

      const workerId = await AsyncStorage.getItem("worker_id");
      const policy = await AsyncStorage.getItem("policy");

      const loc = await getUserLocation();

      if (loc) {
        setLocationText(`📍 ${loc.city}, ${loc.region}`);
      } else {
        setLocationText("📍 Location not available");
      }

      let basePrice = 30;
      if (policy === "standard") basePrice = 50;
      if (policy === "premium") basePrice = 80;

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
            base_price: basePrice,
          }),
        }
      );

      const mlData = await mlRes.json();

      if (mlData.success) {
        setPremium(mlData.data.premium);
        setRiskScore(mlData.data.risk_score);
        setRiskLevel(mlData.data.risk_level);
        setFraudStatus(mlData.data.fraud_status);
        setPayout(mlData.data.payout);
      }

    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loading}>Calculating...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: 20 }}>

        <Text style={styles.title}>AI Premium</Text>

        {/* ✅ LOCATION */}
        <Text style={styles.location}>{locationText}</Text>

        <View style={styles.card}>
          <Text style={styles.value}>₹{premium}</Text>
        </View>

        <Text style={styles.text}>Risk: {riskLevel}</Text>
        <Text style={styles.text}>Fraud: {fraudStatus}</Text>
        <Text style={styles.text}>Payout: ₹{payout}</Text>

        <TouchableOpacity style={styles.button} onPress={fetchPremium}>
          <Text style={styles.buttonText}>Recalculate</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0F1A" },
  loading: { color: "#fff", padding: 20 },
  title: { color: "#fff", fontSize: 24, marginBottom: 10 },
  location: { color: "#4FC3F7", marginBottom: 15 },
  card: { backgroundColor: "#1C2230", padding: 20, borderRadius: 15 },
  value: { color: "#fff", fontSize: 26, fontWeight: "bold" },
  text: { color: "#aaa", marginTop: 5 },
  button: {
    backgroundColor: "#4FC3F7",
    padding: 15,
    borderRadius: 15,
    marginTop: 20,
    alignItems: "center",
  },
  buttonText: { color: "#000" }
});