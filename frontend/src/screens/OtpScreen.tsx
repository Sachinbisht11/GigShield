import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function OtpScreen({ route, navigation, setIsLoggedIn }: any) {
  const { phone } = route.params;
  const [otp, setOtp] = useState('');

  const handleVerifyOtp = async () => {
  try {
    const res = await fetch("http://192.168.0.108:8000/auth/verify-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phone,
        otp,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      // Save user
      await AsyncStorage.setItem("user", JSON.stringify(data.user));

      setIsLoggedIn(true);
    } else {
      alert(data.message || "Invalid OTP");
    }
  } catch (error) {
    console.log(error);
    alert("Server error");
  }
};

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify OTP</Text>
      <Text style={styles.subtitle}>Sent to {phone}</Text>

      <TextInput
        placeholder="Enter OTP"
        style={styles.input}
        keyboardType="number-pad"
        value={otp}
        onChangeText={setOtp}
      />

      <TouchableOpacity style={styles.button} onPress={handleVerifyOtp}>
        <Text style={styles.buttonText}>Verify</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#0B0F1A',
  },
  title: {
    fontSize: 26,
    color: '#fff',
    marginBottom: 10,
  },
  subtitle: {
    color: '#aaa',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#1C2230',
    color: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
});