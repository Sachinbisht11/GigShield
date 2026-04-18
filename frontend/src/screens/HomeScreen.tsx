import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Header from '../components/Header';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserLocation } from "../services/location";

export default function HomeScreen({ setIsLoggedIn }: any) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [claims, setClaims] = useState<any[]>([]);
  const [locationText, setLocationText] = useState("Fetching location...");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const workerId = await AsyncStorage.getItem("worker_id");

      // 🔥 GET LOCATION
      const loc = await getUserLocation();

      if (loc) {
        setLocationText(`📍 ${loc.city}, ${loc.region}`);
      } else {
        setLocationText("📍 Location not available");
      }

      const profileRes = await fetch(
        `http://192.168.0.108:8000/worker/get-worker-details?worker_id=${workerId}`
      );
      const profileData = await profileRes.json();

      const claimsRes = await fetch(
        "http://192.168.0.108:8000/claims/get-all-claims",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ worker_id: workerId }),
        }
      );
      const claimsData = await claimsRes.json();

      setProfile(profileData.data);
      setClaims((claimsData.data || []).reverse());

    } catch (error) {
      console.log("Fetch error:", error);
      alert("Backend not reachable");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header setIsLoggedIn={setIsLoggedIn} />
        <Text style={{ color: "#fff", padding: 20 }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header setIsLoggedIn={setIsLoggedIn} />

      <ScrollView contentContainerStyle={styles.content}>

        <Text style={styles.username}>{profile?.name}</Text>

        {/* ✅ REAL LOCATION */}
        <Text style={styles.location}>{locationText}</Text>

        <Text style={styles.sectionTitle}>Your Claims</Text>

        {claims.length === 0 ? (
          <Text style={{ color: "#aaa" }}>No claims yet</Text>
        ) : (
          claims.map((claim, index) => (
            <View key={index} style={styles.claimCard}>
              <Text style={styles.value}>₹{claim.claim_amount?.toFixed(2)}</Text>

              <Text style={{
                color:
                  claim.status === "auto_approved"
                    ? "#00E6A8"
                    : claim.status === "manual_review"
                    ? "#FFD700"
                    : claim.status === "monitoring"
                    ? "#FFA500"
                    : "#ff4d4d",
                fontWeight: "bold",
              }}>
                {claim.status.toUpperCase()}
              </Text>

              <Text style={styles.smallLabel}>
                Type: {claim.claim_type}
              </Text>
            </View>
          ))
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F1A' },
  content: { padding: 20 },
  username: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  location: { color: '#4FC3F7', marginBottom: 20 },
  sectionTitle: { color: '#fff', fontSize: 18, marginBottom: 10 },
  claimCard: {
    backgroundColor: '#1C2230',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  value: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  smallLabel: { color: '#aaa', fontSize: 12 }
});