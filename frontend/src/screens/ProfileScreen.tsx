import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserLocation } from "../services/location";

export default function ProfileScreen() {
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [email, setEmail] = useState('');
  const [platform, setPlatform] = useState('');
  const [plan, setPlan] = useState('Standard');
  const [upi, setUpi] = useState('');
  const [locationText, setLocationText] = useState("Fetching location...");

  const zones = ['Zone-1', 'Zone-2', 'Zone-3'];

  useEffect(() => {
    fetchProfile();
    loadPolicy();
    fetchLocation(); // ✅ NOW CORRECT
  }, []);

  const fetchLocation = async () => {
  const loc = await getUserLocation();

  if (loc) {
    const city = loc.city || "Unknown";
    const region = loc.region || "";

    setLocationText(`📍 ${city}, ${region}`);
  } else {
    setLocationText("📍 Location not available");
  }
};

  const fetchProfile = async () => {
    try {
      const workerId = await AsyncStorage.getItem("worker_id");

      const res = await fetch(
        `http://192.168.0.108:8000/worker/get-worker-details?worker_id=${workerId}`
      );

      const data = await res.json();

      if (data.success) {
        const user = data.data;

        setName(user.name || '');
        setPlatform((user.platform || []).join(", "));
        setUpi(user.upi_id || '');
        setAadhaar(user.aadhaar_masked || '');
        setEmail(user.email || '');
      }

    } catch (err) {
      console.log("Profile fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadPolicy = async () => {
    const saved = await AsyncStorage.getItem("policy");
    if (saved) setPlan(saved);
  };

  const handlePlanChange = async (selectedPlan: string) => {
    setPlan(selectedPlan);
    await AsyncStorage.setItem("policy", selectedPlan.toLowerCase());
  };

  const handleSubmit = async () => {
    alert("Profile Updated ✅");
  };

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
        
        <Text style={styles.title}>Your Profile</Text>

        {/* ✅ REAL LOCATION */}
        <Text style={{ color: "#4FC3F7", marginBottom: 10 }}>
          {locationText}
        </Text>

        <Text style={styles.label}>FULL NAME</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <Text style={styles.label}>AADHAAR</Text>
        <TextInput style={styles.input} value={aadhaar} onChangeText={setAadhaar} />

        <Text style={styles.label}>EMAIL</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <Text style={styles.label}>PLATFORM</Text>
        <TextInput style={styles.input} value={platform} onChangeText={setPlatform} />

        <Text style={styles.label}>SERVICE AREA</Text>

<Text style={{
  color: "#4FC3F7",
  marginBottom: 10,
  fontWeight: "bold"
}}>
  {locationText}
</Text>

        <Text style={styles.label}>PLAN</Text>

        {['Basic', 'Standard', 'Premium'].map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.planCard, plan === p && styles.planActive]}
            onPress={() => handlePlanChange(p)}
          >
            <Text style={styles.planName}>{p}</Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.label}>UPI</Text>
        <TextInput style={styles.input} value={upi} onChangeText={setUpi} />

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Save Changes</Text>
        </TouchableOpacity>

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
    fontSize: 26,
    fontWeight: 'bold',
  },
  label: {
    color: '#aaa',
    marginTop: 15,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#1C2230',
    padding: 15,
    borderRadius: 12,
    color: '#fff',
  },
  zoneContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  zoneBtn: {
    borderWidth: 1,
    borderColor: '#333',
    padding: 10,
    borderRadius: 20,
    margin: 5,
  },
  zoneActive: {
    backgroundColor: '#1E7C7C',
  },
  planCard: {
    backgroundColor: '#1C2230',
    padding: 15,
    borderRadius: 15,
    marginTop: 10,
  },
  planActive: {
    borderColor: '#FF8C42',
    borderWidth: 2,
  },
  planName: {
    color: '#fff',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#1E7C7C',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 25,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});