import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function PoliciesScreen() {
  const [plan, setPlan] = useState<string>("standard");
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const workerId = await AsyncStorage.getItem("worker_id");
      const savedPlan = await AsyncStorage.getItem("policy");

      if (savedPlan) setPlan(savedPlan);

      // ✅ GET CLAIM HISTORY
      const claimsRes = await fetch(
        "http://192.168.0.108:8000/claims/get-all-claims",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            worker_id: workerId,
          }),
        }
      );

      const claimsData = await claimsRes.json();

      const historyFormatted = (claimsData.data || [])
        .filter((c: any) => c.status === "auto_approved")
        .map((c: any) => ({
          title: `${c.claim_type} claim`,
          amount: c.claim_amount,
        }));

      setHistory(historyFormatted);

    } catch (err) {
      console.log("Policy error:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 PLAN DETAILS (LOCAL)
  const getPlanDetails = () => {
    if (plan === "basic") {
      return { premium: 30, payout: 500, triggers: ["Rain", "Heat"] };
    }
    if (plan === "premium") {
      return { premium: 80, payout: 2000, triggers: ["Flood", "AQI", "Heat", "Rain", "Bandh"] };
    }
    return { premium: 50, payout: 1000, triggers: ["Rain", "Heat", "AQI"] };
  };

  const details = getPlanDetails();

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ color: "#fff", padding: 20 }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>

        <Text style={styles.title}>My Policy</Text>
        <Text style={styles.subId}>{plan.toUpperCase()} PLAN</Text>

        {/* POLICY CARD */}
        <View style={styles.card}>
          <Text style={styles.plan}>{plan.toUpperCase()}</Text>
          <Text style={styles.policyId}>Active Plan</Text>

          <View style={styles.row}>
            <View>
              <Text style={styles.label}>Weekly Premium</Text>
              <Text style={styles.value}>₹{details.premium}</Text>
            </View>

            <View>
              <Text style={styles.label}>Max Payout</Text>
              <Text style={styles.value}>₹{details.payout}</Text>
            </View>

            <View>
              <Text style={styles.label}>AI Enabled</Text>
              <Text style={styles.value}>✔</Text>
            </View>
          </View>
        </View>

        {/* TRIGGERS */}
        <Text style={styles.section}>Coverage Triggers</Text>

        {details.triggers.map((t, index) => (
          <View key={index} style={styles.triggerCard}>
            <Text style={styles.triggerTitle}>{t}</Text>
            <Text style={{ color: '#00E6A8' }}>✔</Text>
          </View>
        ))}

        {/* HISTORY */}
        <Text style={styles.section}>Payout History</Text>

        {history.length === 0 ? (
          <Text style={{ color: "#aaa" }}>No payouts yet</Text>
        ) : (
          history.map((item, index) => (
            <View key={index} style={styles.historyCard}>
              <View>
                <Text style={styles.historyTitle}>{item.title}</Text>
                <Text style={styles.historySub}>Auto-approved</Text>
              </View>

              <Text style={styles.amount}>+₹{item.amount?.toFixed(2)}</Text>
            </View>
          ))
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

  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },

  subId: {
    color: '#aaa',
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#1E7C7C',
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
  },

  plan: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },

  policyId: {
    color: '#CFFFEF',
    marginBottom: 15,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  label: {
    color: '#ccc',
    fontSize: 12,
  },

  value: {
    color: '#fff',
    fontWeight: 'bold',
  },

  section: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 10,
    marginTop: 10,
  },

  triggerCard: {
    backgroundColor: '#1C2230',
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  triggerTitle: {
    color: '#fff',
    fontWeight: 'bold',
  },

  historyCard: {
    backgroundColor: '#1C2230',
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  historyTitle: {
    color: '#fff',
  },

  historySub: {
    color: '#aaa',
    fontSize: 12,
  },

  amount: {
    color: '#00E6A8',
    fontWeight: 'bold',
  },
});