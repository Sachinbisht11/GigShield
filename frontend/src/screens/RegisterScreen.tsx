import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";

export default function RegisterScreen({ navigation }: any) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    try {
      const res = await fetch("http://192.168.0.108:8000/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          worker: {
            name: name,
            mobile: mobile,
            email: email,
            age: 25,
            state: "Delhi",
            city: "Delhi",
            zone: "Zone-1",
            platform: ["Zomato"],
            weekly_earnings: 5000,
            upi_id: "test@upi",
            aadhaar_masked: "XXXX-XXXX-1234",
            kyc_verified: false
          },
          password: password,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        alert("Registered successfully!");
        navigation.navigate("Login");
      } else {
        console.log(data);
        alert(JSON.stringify(data, null, 2));
      }
    } catch (err) {
      console.log(err);
      alert("Server error");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register</Text>

      <TextInput placeholder="Name" style={styles.input} onChangeText={setName} />
      <TextInput placeholder="Mobile" style={styles.input} onChangeText={setMobile} />
      <TextInput placeholder="Email" style={styles.input} onChangeText={setEmail} />
      <TextInput placeholder="Password" style={styles.input} secureTextEntry onChangeText={setPassword} />

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#0B0F1A" },
  title: { color: "#fff", fontSize: 24, marginBottom: 20 },
  input: {
    backgroundColor: "#1C2230",
    color: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { color: "#fff" },
});